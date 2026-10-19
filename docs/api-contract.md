# API Contract v1.0 — Platform Penerbitan Sastra & Puisi

## 1. Overview

API ini menggunakan pendekatan **Resource-Based API**.

Endpoint disusun berdasarkan resource yang dikelola, sedangkan hak akses ditentukan melalui:
1. **Authentication**
2. **Role-Based Access Control (RBAC)**
3. **Ownership Authorization**

API tidak menggunakan prefix berdasarkan actor seperti `/public/*`, `/user/*`, atau `/admin/*` karena actor yang berbeda dapat berinteraksi dengan resource yang sama, tetapi memiliki permission dan scope akses yang berbeda.

---

## 2. Base Configuration

### Base URL
```text
https://api.namapenerbit.com/api/v1
```

### Authentication
Authentication menggunakan **Better Auth** dengan mekanisme Session Token / Cookie atau Bearer Token. Endpoint yang membutuhkan authentication akan menggunakan current authenticated user dari session atau token.

---

## 3. Roles

Sistem memiliki role berikut:

| Role     | Description                      |
| -------- | -------------------------------- |
| `PUBLIC` | Guest atau user yang belum login |
| `USER`   | Penulis                          |
| `ADMIN`  | Editor / Administrator           |

> `PUBLIC` bukan role yang harus disimpan di database. Istilah ini digunakan untuk menandai endpoint yang dapat diakses tanpa authentication.

---

# 4. Authorization Model

## 4.1 Public Access
Endpoint public dapat diakses tanpa authentication. Contoh:
```http
GET /catalog
GET /catalog/:slug
GET /publisher-profile
GET /upload-guides
```
Authorization layer harus melakukan bypass authentication guard untuk endpoint tersebut.

## 4.2 RBAC
RBAC menentukan role mana yang dapat melakukan action tertentu. Contoh: `POST /submissions` hanya dapat diakses oleh `USER`.

## 4.3 Ownership Authorization
Untuk resource yang dimiliki oleh user, sistem harus melakukan validasi ownership.
```text
USER dapat mengakses Submission jika: submission.userId === currentUser.id
```
Dengan demikian, USER tidak dapat mengakses submission milik user lain hanya dengan mengganti parameter `:id`. ADMIN memiliki akses terhadap seluruh submission sesuai permission yang dimiliki.

---

# 5. Authentication API

## 5.1 Request Magic Link
**Endpoint:** `POST /auth/magic-link`
**Access:** `PUBLIC`

### Deskripsi
Meminta magic link untuk login tanpa password. Jika email belum terdaftar, sistem dapat secara otomatis membuat akun baru dengan role default `USER`.

### Request Body
```json
{
  "email": "penulis@example.com"
}
```

### Response — `200 OK`
```json
{
  "message": "Magic link sent to email"
}
```

## 5.2 Get Current User
**Endpoint:** `GET /auth/me`
**Access:** Authenticated User (`USER`, `ADMIN`)

### Response — `200 OK`
```json
{
  "id": "uuid",
  "email": "penulis@example.com",
  "name": "Nama Penulis",
  "role": "USER",
  "emailVerified": true
}
```

---

# 6. Publisher Profile API

## 6.1 Get Publisher Profile
**Endpoint:** `GET /publisher-profile`
**Access:** `PUBLIC`

### Deskripsi
Mengambil informasi profil penerbit (bersifat singleton).

### Response — `200 OK`
```json
{
  "name": "Nama Penerbit",
  "about": "Tentang penerbit...",
  "vision": "Visi penerbit...",
  "mission": "Misi penerbit...",
  "contactEmail": "info@penerbit.com"
}
```

---

# 7. Upload Guides API

## 7.1 Get Upload Guides
**Endpoint:** `GET /upload-guides`
**Access:** `PUBLIC`

### Query Parameters
| Parameter | Type | Required | Description |
| --------- | -------------------------- | -------- | -------------------- |
| `type`    | `SASTRA \| PUISI \| GENERAL` | No       | Filter jenis panduan |

### Contoh Request
```http
GET /upload-guides?type=SASTRA
```

---

# 8. Catalog API

Resource catalog digunakan untuk menampilkan karya yang telah diterbitkan. Public hanya dapat melihat katalog yang memiliki `isPublished = true`.

## 8.1 Get Published Catalog
**Endpoint:** `GET /catalog`
**Access:** `PUBLIC`

### Query Parameters
| Parameter | Type | Required | Description |
| --------- | ----------------- | -------- | ----------------------- |
| `type`    | `SASTRA \| PUISI` | No       | Filter tipe karya       |
| `page`    | `number`          | No       | Nomor halaman           |
| `limit`   | `number`          | No       | Jumlah data per halaman |

### Contoh Request
```http
GET /catalog?type=PUISI&page=1&limit=10
```

### Response — `200 OK`
```json
{
  "data": [
    {
      "id": "uuid",
      "slug": "kumpulan-puisi-senja",
      "title": "Kumpulan Puisi Senja",
      "type": "PUISI",
      "coverImageUrl": "https://storage.example.com/cover.jpg",
      "authorName": "Nama Penulis",
      "detail": {
        "theme": "Romansa",
        "stanzaCount": 40
      }
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 10
  }
}
```

## 8.2 Get Catalog Detail
**Endpoint:** `GET /catalog/:slug`
**Access:** `PUBLIC`

### Response — `200 OK`
```json
{
  "id": "uuid",
  "slug": "kumpulan-puisi-senja",
  "title": "Kumpulan Puisi Senja",
  "description": "Deskripsi lengkap karya...",
  "type": "PUISI",
  "coverImageUrl": "https://storage.example.com/cover.jpg",
  "authorName": "Nama Penulis",
  "detail": {
    "theme": "Romansa",
    "stanzaCount": 40,
    "wordCount": 800
  }
}
```

## 8.3 Update Catalog Entry
**Endpoint:** `PATCH /catalog/:id`
**Access:** `ADMIN`

### Deskripsi
Digunakan untuk memperbarui metadata katalog (misal mengganti cover atau slug) setelah karya otomatis terbit. 
*(Catatan: Katalog dibuat secara otomatis oleh sistem saat submission di-`APPROVED`, sehingga tidak ada endpoint `POST /catalog` manual).*

### Request Body
```json
{
  "slug": "kumpulan-puisi-senja-baru",
  "coverImageUrl": "https://storage.example.com/cover-baru.jpg"
}
```

---

# 9. Submission API

Resource `Submission` digunakan oleh USER dan ADMIN. Perbedaan akses ditentukan oleh RBAC dan ownership policy.

## 9.1 Get Submissions
**Endpoint:** `GET /submissions`
**Access:** `USER`, `ADMIN`

### Authorization Behavior
- **USER**: Hanya mendapatkan submission miliknya sendiri (`WHERE submission.userId = currentUser.id`).
- **ADMIN**: Dapat melihat seluruh submission.

### Query Parameters
| Parameter | Type              | Required | Description   |
| --------- | ----------------- | -------- | ------------- |
| `status`  | Submission Status | No       | Filter status |
| `type`    | `SASTRA \| PUISI` | No       | Filter tipe   |
| `page`    | `number`          | No       | Nomor halaman |
| `limit`   | `number`          | No       | Jumlah data   |

## 9.2 Get Submission Detail
**Endpoint:** `GET /submissions/:id`
**Access:** `USER`, `ADMIN`

### Authorization Rules
- **USER**: Hanya dapat mengakses submission jika `submission.userId === currentUser.id`.
- **ADMIN**: Dapat mengakses seluruh submission.

## 9.3 Create Submission
**Endpoint:** `POST /submissions`
**Access:** `USER`

### Deskripsi
Membuat submission atau naskah baru. Status submission ditentukan berdasarkan nilai `isDraft`: `true` = `DRAFT`, `false` = `AWAITING_REVIEW`.

### Request Body — Sastra (Novel/Cerpen)
```json
{
  "title": "Judul Naskah",
  "description": "Sinopsis singkat",
  "type": "SASTRA",
  "isDraft": false,
  "fileUrl": "https://storage.example.com/naskah.pdf",
  "fileName": "naskah-final.pdf",
  "authorBio": {
    "penName": "Nama Pena",
    "bio": "Penulis dan editor lepas",
    "phone": "08123456789"
  },
  "sastraDetail": {
    "genre": "Novel",
    "pageCount": 150,
    "language": "ID"
  }
}
```

### Request Body — Puisi
```json
{
  "title": "Judul Kumpulan Puisi",
  "description": "Deskripsi singkat puisi",
  "type": "PUISI",
  "isDraft": false,
  "fileUrl": "https://storage.example.com/puisi.pdf",
  "fileName": "puisi-final.pdf",
  "authorBio": {
    "penName": "Nama Pena",
    "bio": "Penulis puisi kelahiran 1990",
    "phone": "08123456789"
  },
  "puisiDetail": {
    "theme": "Romansa",
    "stanzaCount": 40,
    "wordCount": 800
  }
}
```

## 9.4 Update Draft Submission
**Endpoint:** `PATCH /submissions/:id`
**Access:** `USER`

### Authorization & Business Rules
- USER harus menjadi pemilik submission.
- Submission hanya dapat diedit apabila status `DRAFT`.

## 9.5 Resubmit Submission
**Endpoint:** `POST /submissions/:id/resubmit`
**Access:** `USER`

### Authorization & Business Rules
- USER harus menjadi pemilik submission.
- Endpoint hanya dapat digunakan apabila status `ACTION_REQUIRED`.
- Setelah berhasil, status berubah menjadi `RESUBMITTED` dan sistem membuat notifikasi untuk editor.

### Request Body
```json
{
  "fileUrl": "https://storage.example.com/naskah-revisi-v2.pdf",
  "fileName": "naskah-revisi-v2.pdf",
  "note": "Sudah saya perbaiki sesuai saran editor."
}
```

## 9.6 Update Submission Status
**Endpoint:** `PATCH /submissions/:id/status`
**Access:** `ADMIN`

### Deskripsi
Digunakan oleh editor untuk mengubah status submission dalam workflow editorial.

### Request Body
```json
{
  "status": "APPROVED",
  "note": "Naskah sangat bagus, layak terbit."
}
```

### Business Rules
1. Memperbarui status submission.
2. Mencatat perubahan pada `SubmissionStatusHistory`.
3. Membuat notifikasi untuk penulis.
4. **Auto-Publish**: Apabila status diubah menjadi `APPROVED`, backend **wajib** membuat record baru di tabel `CatalogEntry` (`isPublished = true`, generate `slug` dari judul) sehingga karya langsung tayang di public catalog.
5. Field `note` wajib diisi apabila status berubah menjadi `ACTION_REQUIRED` atau `REJECTED`.

---

# 10. Submission Status Workflow

```text
DRAFT
  │
  │ Submit
  ▼
AWAITING_REVIEW
  │
  │ Editor starts review
  ▼
IN_REVIEW
  │
  ├──────────────────────► ACTION_REQUIRED
  │                              │
  │                              │ User resubmits
  │                              ▼
  │                         RESUBMITTED
  │                              │
  │                              ▼
  │                         IN_REVIEW
  │
  ├──────────────────────► APPROVED (Auto-Publish to Catalog)
  │
  └──────────────────────► REJECTED
```

## Status Definitions
| Status            | Description                              |
| ----------------- | ---------------------------------------- |
| `DRAFT`           | Naskah masih disimpan sebagai draft      |
| `AWAITING_REVIEW` | Naskah telah dikirim dan menunggu editor |
| `IN_REVIEW`       | Naskah sedang direview                   |
| `ACTION_REQUIRED` | Penulis harus melakukan revisi           |
| `RESUBMITTED`     | Penulis telah mengirim revisi            |
| `APPROVED`        | Naskah disetujui & otomatis terbit       |
| `REJECTED`        | Naskah ditolak                           |

---

# 11. File Upload API

## 11.1 Upload File
**Endpoint:** `POST /files/upload`
**Access:** `USER`, `ADMIN`

### Content-Type
`multipart/form-data`

### Deskripsi
Endpoint digunakan untuk mengunggah file ke Object Storage (Dockerized S3-compatible). Menerima file PDF, Microsoft Word, Gambar, dll.

### Response — `200 OK`
```json
{
  "url": "https://storage.example.com/bucket/path/filename.pdf",
  "fileName": "filename.pdf"
}
```

---

# 12. Notifications API

## 12.1 Get My Notifications
**Endpoint:** `GET /notifications`
**Access:** `USER`, `ADMIN`
Backend harus melakukan filtering berdasarkan `notification.userId === currentUser.id`.

## 12.2 Mark Notification as Read
**Endpoint:** `PATCH /notifications/:id/read`
**Access:** `USER`, `ADMIN`
User hanya dapat mengubah notifikasi miliknya sendiri.

---

# 13. Endpoint Summary

| Method  | Endpoint                    | Access      | Description                           |
| ------- | --------------------------- | ----------- | ------------------------------------- |
| `POST`  | `/auth/magic-link`          | PUBLIC      | Request magic link                    |
| `GET`   | `/auth/me`                  | USER, ADMIN | Get current user                      |
| `GET`   | `/publisher-profile`        | PUBLIC      | Get publisher profile                 |
| `GET`   | `/upload-guides`            | PUBLIC      | Get upload guides                     |
| `GET`   | `/catalog`                  | PUBLIC      | Get published catalog                 |
| `GET`   | `/catalog/:slug`            | PUBLIC      | Get catalog detail                    |
| `PATCH` | `/catalog/:id`              | ADMIN       | Update catalog metadata (cover/slug)  |
| `GET`   | `/submissions`              | USER, ADMIN | Get submissions based on access scope |
| `GET`   | `/submissions/:id`          | USER, ADMIN | Get submission detail                 |
| `POST`  | `/submissions`              | USER        | Create submission                     |
| `PATCH` | `/submissions/:id`          | USER        | Update own draft                      |
| `POST`  | `/submissions/:id/resubmit` | USER        | Resubmit revised submission           |
| `PATCH` | `/submissions/:id/status`   | ADMIN       | Update status (triggers auto-publish) |
| `POST`  | `/files/upload`             | USER, ADMIN | Upload file                           |
| `GET`   | `/notifications`            | USER, ADMIN | Get own notifications                 |
| `PATCH` | `/notifications/:id/read`   | USER, ADMIN | Mark notification as read             |

---

# 14. RBAC & Ownership Matrix

| Resource / Action         | PUBLIC |   USER   |  ADMIN   |
| ------------------------- | :----: | :------: | :------: |
| View Publisher Profile    |   ✅   |    ✅    |    ✅    |
| View Upload Guides        |   ✅   |    ✅    |    ✅    |
| View Published Catalog    |   ✅   |    ✅    |    ✅    |
| Update Catalog Entry      |   ❌   |    ❌    |    ✅    |
| View Own Submissions      |   ❌   |    ✅    |    ❌    |
| View All Submissions      |   ❌   |    ❌    |    ✅    |
| View Submission Detail    |   ❌   | Own Only |   All    |
| Create Submission         |   ❌   |    ✅    |    ❌    |
| Update Draft              |   ❌   | Own Only |    ❌    |
| Resubmit Submission       |   ❌   | Own Only |    ❌    |
| Update Submission Status  |   ❌   |    ❌    |    ✅    |
| Upload File               |   ❌   |    ✅    |    ✅    |
| View Notifications        |   ❌   | Own Only | Own Only |
| Mark Notification as Read |   ❌   | Own Only | Own Only |
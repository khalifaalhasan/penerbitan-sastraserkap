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
http://localhost:4000/api/v1
```

### Authentication

Authentication menggunakan **Better Auth** dengan mekanisme email dan password. Session dikelola oleh Better Auth melalui Session Token / Cookie. Registrasi tidak terbuka untuk publik — hanya admin yang dapat membuat user baru melalui Admin Plugin Better Auth.

### Mutating Requests (CSRF)

Semua request `POST`, `PUT`, `PATCH`, dan `DELETE` ke `/api/v1/*` wajib mengirim
`Origin` (atau `Referer`) yang terdaftar di `TRUSTED_ORIGINS`. Request tanpa
origin tepercaya ditolak `403`. Pengecualian: request dengan header
`Authorization: Bearer <token>` (tidak otomatis dikirim browser) dan route
`/api/auth/*` yang memakai origin check bawaan Better Auth.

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

## 4. Authorization Model

### 4.1 Public Access

Endpoint public dapat diakses tanpa authentication. Contoh:

```http
GET /catalog
GET /catalog/:slug
GET /publisher-profile
GET /upload-guides
```

Authorization layer harus melakukan bypass authentication guard untuk endpoint tersebut.

### 4.2 RBAC

RBAC menentukan role mana yang dapat melakukan action tertentu. Contoh: `POST /submissions` hanya dapat diakses oleh `USER`.

### 4.3 Ownership Authorization

Untuk resource yang dimiliki oleh user, sistem harus melakukan validasi ownership.

```text
USER dapat mengakses Submission jika: submission.userId === currentUser.id
```

Dengan demikian, USER tidak dapat mengakses submission milik user lain hanya dengan mengganti parameter `:id`. ADMIN memiliki akses terhadap seluruh submission sesuai permission yang dimiliki.

---

## 5. Authentication API

Authentication menggunakan endpoint bawaan Better Auth. Endpoint berikut disediakan secara built-in oleh Better Auth, bukan dibuat manual.

### 5.1 Sign In (Email & Password)

- **Endpoint:** `POST /api/auth/sign-in/email`
- **Access:** `PUBLIC`

#### Deskripsi

Login menggunakan email dan password. Endpoint ini disediakan secara built-in oleh Better Auth.

#### Request Body

```json
{
  "email": "penulis@example.com",
  "password": "password123"
}
```

#### Response — `200 OK`

```json
{
  "user": {
    "id": "uuid",
    "email": "penulis@example.com",
    "name": "Nama Penulis",
    "role": "USER",
    "emailVerified": true
  },
  "session": {
    "id": "session-id",
    "token": "session-token"
  }
}
```

### 5.2 Sign Out

- **Endpoint:** `POST /api/auth/sign-out`
- **Access:** Authenticated User (`USER`, `ADMIN`)

#### Deskripsi

Logout dan menghapus session aktif.

### 5.3 Create User (Admin Only)

- **Endpoint:** `POST /api/auth/admin/create-user`
- **Access:** `ADMIN`

#### Deskripsi

Membuat user baru. Registrasi publik ditutup (`disableSignUp: true`), sehingga hanya admin yang dapat membuat akun baru melalui Admin Plugin Better Auth.

#### Request Body

```json
{
  "email": "penulis-baru@example.com",
  "password": "password123",
  "name": "Nama Penulis Baru",
  "role": "USER"
}
```

User yang dibuat admin langsung memiliki `emailVerified: true` karena akun
dibuat oleh admin, bukan lewat registrasi publik.

### 5.4 Admin Permission Boundary

Role `ADMIN` pada aplikasi ini hanya memiliki permission:

- `user:create`
- `user:list`
- `user:get`
- `user:set-role`

Endpoint destruktif seperti `remove-user`, `ban-user`, `impersonate-user`, dan
`set-password` tidak tersedia untuk role `ADMIN` dan akan mengembalikan `403`.
Tujuannya mencegah penghapusan user yang memicu cascade ke submission, audit,
katalog, dan notifikasi.

### 5.5 Get Current User

- **Endpoint:** `GET /api/auth/get-session`
- **Access:** Authenticated User (`USER`, `ADMIN`)

#### Response — `200 OK`

```json
{
  "user": {
    "id": "uuid",
    "email": "penulis@example.com",
    "name": "Nama Penulis",
    "role": "USER",
    "emailVerified": true
  },
  "session": {
    "id": "session-id",
    "token": "session-token"
  }
}
```

---

## 6. Publisher Profile API

### 6.1 Get Publisher Profile

- **Endpoint:** `GET /publisher-profile`
- **Access:** `PUBLIC`

#### Deskripsi

Mengambil informasi profil penerbit (bersifat singleton).

#### Response — `200 OK`

```json
{
  "name": "Nama Penerbit",
  "about": "Tentang penerbit...",
  "vision": "Visi penerbit...",
  "mission": "Misi penerbit...",
  "contactEmail": "info@penerbit.com"
}
```

### 6.2 Update Publisher Profile

- **Endpoint:** `PATCH /publisher-profile`
- **Access:** `ADMIN`

#### Deskripsi

Memperbarui profil penerbit (singleton). Jika profil belum ada, `name`, `about`, dan `contactEmail` wajib diisi untuk membuat profil baru.

#### Request Body

```json
{
  "name": "Nama Penerbit",
  "about": "Tentang penerbit...",
  "vision": "Visi penerbit...",
  "mission": "Misi penerbit...",
  "contactEmail": "info@penerbit.com",
  "contactPhone": "08123456789",
  "address": "Alamat penerbit",
  "logoUrl": "https://storage.example.com/logo.png"
}
```

---

## 7. Upload Guides API

### 7.1 Get Upload Guides

- **Endpoint:** `GET /upload-guides`
- **Access:** `PUBLIC`

#### Query Parameters

| Parameter | Type                         | Required | Description          |
| --------- | ---------------------------- | -------- | -------------------- |
| `type`    | `SASTRA \| PUISI \| GENERAL` | No       | Filter jenis panduan |

#### Contoh Request

```http
GET /upload-guides?type=SASTRA
```

#### Response — `200 OK`

```json
{
  "data": [
    {
      "id": "uuid",
      "type": "SASTRA",
      "content": "# Panduan Naskah Sastra\n...",
      "updatedById": "uuid",
      "createdAt": "2026-10-25T00:00:00.000Z",
      "updatedAt": "2026-10-25T00:00:00.000Z"
    }
  ]
}
```

### 7.2 Create Upload Guide

- **Endpoint:** `POST /upload-guides`
- **Access:** `ADMIN`

#### Request Body

```json
{
  "type": "GENERAL",
  "content": "# Panduan Umum\n..."
}
```

### 7.3 Update Upload Guide

- **Endpoint:** `PATCH /upload-guides/:id`
- **Access:** `ADMIN`

#### Request Body

```json
{
  "content": "# Panduan Umum (revisi)\n..."
}
```

### 7.4 Delete Upload Guide

- **Endpoint:** `DELETE /upload-guides/:id`
- **Access:** `ADMIN`

---

## 8. Catalog API

Resource catalog digunakan untuk menampilkan karya yang telah diterbitkan. Public hanya dapat melihat katalog yang memiliki `isPublished = true`.

### 8.1 Get Published Catalog

- **Endpoint:** `GET /catalog`
- **Access:** `PUBLIC`

#### Query Parameters

| Parameter | Type              | Required | Description             |
| --------- | ----------------- | -------- | ----------------------- |
| `type`    | `SASTRA \| PUISI` | No       | Filter tipe karya       |
| `q`       | `string`          | No       | Pencarian judul karya   |
| `page`    | `number`          | No       | Nomor halaman           |
| `limit`   | `number`          | No       | Jumlah data per halaman |

#### Contoh Request

```http
GET /catalog?type=PUISI&page=1&limit=10
```

#### Response — `200 OK`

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
    "limit": 10,
    "totalPages": 1
  }
}
```

### 8.2 Get Catalog Detail

- **Endpoint:** `GET /catalog/:slug`
- **Access:** `PUBLIC`

#### Response — `200 OK`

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

### 8.3 Update Catalog Entry

- **Endpoint:** `PATCH /catalog/:id`
- **Access:** `ADMIN`

#### Deskripsi

Digunakan untuk memperbarui metadata katalog (misal mengganti cover atau slug) setelah karya otomatis terbit.

*(Catatan: Katalog dibuat secara otomatis oleh sistem saat submission di-`APPROVED`, sehingga tidak ada endpoint `POST /catalog` manual).*

#### Request Body

```json
{
  "slug": "kumpulan-puisi-senja-baru",
  "coverImageUrl": "https://storage.example.com/cover-baru.jpg"
}
```

---

## 9. Submission API

Resource `Submission` digunakan oleh USER dan ADMIN. Perbedaan akses ditentukan oleh RBAC dan ownership policy.

### 9.1 Get Submissions

- **Endpoint:** `GET /submissions`
- **Access:** `USER`, `ADMIN`

#### Authorization Behavior

- **USER**: Hanya mendapatkan submission miliknya sendiri (`WHERE submission.userId = currentUser.id`).
- **ADMIN**: Dapat melihat seluruh submission.

#### Query Parameters

| Parameter | Type              | Required | Description   |
| --------- | ----------------- | -------- | ------------- |
| `status`  | Submission Status | No       | Filter status                       |
| `type`    | `SASTRA \| PUISI` | No       | Filter tipe                         |
| `q`       | `string`          | No       | Pencarian judul submission          |
| `userId`  | `uuid`            | No       | Filter author (hanya berlaku ADMIN)  |
| `page`    | `number`          | No       | Nomor halaman                       |
| `limit`   | `number`          | No       | Jumlah data                         |

### 9.2 Get Submission Detail

- **Endpoint:** `GET /submissions/:id`
- **Access:** `USER`, `ADMIN`

#### Authorization Rules

- **USER**: Hanya dapat mengakses submission jika `submission.userId === currentUser.id`.
- **ADMIN**: Dapat mengakses seluruh submission.

### 9.3 Create Submission

- **Endpoint:** `POST /submissions`
- **Access:** `USER`

#### Deskripsi

Membuat submission atau naskah baru. Status submission ditentukan berdasarkan nilai `isDraft`: `true` = `DRAFT`, `false` = `AWAITING_REVIEW`.

`authorBio` (`penName`, `bio`, `phone`) disimpan sebagai snapshot pada submission saat dibuat, sehingga riwayat naskah tidak berubah jika profil penulis diperbarui di kemudian hari.

#### Request Body — Sastra (Novel/Cerpen)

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

#### Request Body — Puisi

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

### 9.4 Update Draft Submission

- **Endpoint:** `PATCH /submissions/:id`
- **Access:** `USER`

#### Authorization & Business Rules

- USER harus menjadi pemilik submission.
- Submission hanya dapat diedit apabila status `DRAFT`.
- Tipe submission tidak dapat diubah setelah dibuat.
- Jika draft diubah bersamaan hingga statusnya bukan `DRAFT` lagi, request
  berikutnya mendapat `409 Conflict`; client harus refresh data.

### 9.5 Resubmit Submission

- **Endpoint:** `POST /submissions/:id/resubmit`
- **Access:** `USER`

#### Authorization & Business Rules

- USER harus menjadi pemilik submission.
- Endpoint hanya dapat digunakan apabila status `ACTION_REQUIRED`.
- Setelah berhasil, status berubah menjadi `RESUBMITTED` dan sistem membuat notifikasi untuk editor.

#### Request Body

```json
{
  "fileUrl": "https://storage.example.com/naskah-revisi-v2.pdf",
  "fileName": "naskah-revisi-v2.pdf",
  "note": "Sudah saya perbaiki sesuai saran editor."
}
```

### 9.6 Update Submission Status

- **Endpoint:** `PATCH /submissions/:id/status`
- **Access:** `ADMIN`

#### Deskripsi

Digunakan oleh editor untuk mengubah status submission dalam workflow editorial.

#### Request Body

```json
{
  "status": "APPROVED",
  "note": "Naskah sangat bagus, layak terbit."
}
```

#### Business Rules

1. Memperbarui status submission.
2. Mencatat perubahan pada `SubmissionStatusHistory`.
3. Membuat notifikasi untuk penulis.
4. **Auto-Publish**: Apabila status diubah menjadi `APPROVED`, backend **wajib** membuat record baru di tabel `CatalogEntry` (`isPublished = true`, generate `slug` dari judul) sehingga karya langsung tayang di public catalog.
5. Field `note` wajib diisi (tidak boleh hanya whitespace) apabila status berubah menjadi `ACTION_REQUIRED` atau `REJECTED`.
6. Transisi yang diizinkan: `AWAITING_REVIEW -> IN_REVIEW`, `RESUBMITTED -> IN_REVIEW`, `RESUBMITTED -> REJECTED`, dan `IN_REVIEW -> APPROVED | ACTION_REQUIRED | REJECTED`.
7. `currentReviewerId` diisi admin yang memulai review saat status menjadi `IN_REVIEW`, dan dikosongkan saat status keluar dari `IN_REVIEW`.
8. Perubahan status memakai guard optimistik. Jika status sudah berubah sejak dibaca, request mendapat `409 Conflict`.

---

## 10. Submission Status Workflow

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> AWAITING_REVIEW: submit
    AWAITING_REVIEW --> IN_REVIEW: admin starts review
    IN_REVIEW --> ACTION_REQUIRED: request revision
    ACTION_REQUIRED --> RESUBMITTED: user resubmits
    RESUBMITTED --> IN_REVIEW: admin starts review
    RESUBMITTED --> REJECTED: reject directly
    IN_REVIEW --> APPROVED: approve (auto-publish)
    IN_REVIEW --> REJECTED: reject
    APPROVED --> [*]
    REJECTED --> [*]
```

### 10.1 Status Definitions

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

## 11. File Upload API

### 11.1 Upload File

- **Endpoint:** `POST /files/upload`
- **Access:** `USER`, `ADMIN`

#### Content-Type

`multipart/form-data`

#### Deskripsi

Endpoint digunakan untuk mengunggah file ke Object Storage (Dockerized
S3-compatible). Menerima PDF, DOC, DOCX, JPEG, PNG, dan WEBP maksimal 20 MB.
Selain MIME dan ukuran, backend memeriksa magic bytes sehingga file yang
ekstensinya dipalsukan ditolak `400`.

#### Response — `200 OK`

```json
{
  "url": "https://storage.example.com/bucket/path/filename.pdf",
  "fileName": "filename.pdf",
  "key": "submissions/user-id/uuid.pdf"
}
```

---

## 12. Notifications API

### 12.1 Get My Notifications

- **Endpoint:** `GET /notifications`
- **Access:** `USER`, `ADMIN`

Backend harus melakukan filtering berdasarkan `notification.userId === currentUser.id`.

#### Query Parameters

| Parameter | Type      | Required | Description                  |
| --------- | --------- | -------- | ---------------------------- |
| `isRead`  | `boolean` | No       | Filter status baca           |
| `page`    | `number`  | No       | Nomor halaman                |
| `limit`   | `number`  | No       | Jumlah data per halaman      |

### 12.2 Mark Notification as Read

- **Endpoint:** `PATCH /notifications/:id/read`
- **Access:** `USER`, `ADMIN`

User hanya dapat mengubah notifikasi miliknya sendiri.

---

## 13. Endpoint Summary

| Method  | Endpoint                      | Access      | Description                           |
| ------- | ----------------------------- | ----------- | ------------------------------------- |
| `POST`  | `/api/auth/sign-in/email`     | PUBLIC      | Login dengan email & password         |
| `POST`  | `/api/auth/sign-out`          | USER, ADMIN | Logout                                |
| `POST`  | `/api/auth/admin/create-user` | ADMIN       | Membuat user baru (admin only)        |
| `GET`   | `/api/auth/get-session`       | USER, ADMIN | Get current session & user            |
| `GET`   | `/publisher-profile`          | PUBLIC      | Get publisher profile                 |
| `PATCH` | `/publisher-profile`          | ADMIN       | Update publisher profile              |
| `GET`   | `/upload-guides`              | PUBLIC      | Get upload guides                     |
| `POST`  | `/upload-guides`              | ADMIN       | Create upload guide                   |
| `PATCH` | `/upload-guides/:id`          | ADMIN       | Update upload guide                   |
| `DELETE`| `/upload-guides/:id`          | ADMIN       | Delete upload guide                   |
| `GET`   | `/catalog`                    | PUBLIC      | Get published catalog                 |
| `GET`   | `/catalog/:slug`              | PUBLIC      | Get catalog detail                    |
| `PATCH` | `/catalog/:id`                | ADMIN       | Update catalog metadata (cover/slug)  |
| `GET`   | `/submissions`                | USER, ADMIN | Get submissions based on access scope |
| `GET`   | `/submissions/:id`            | USER, ADMIN | Get submission detail                 |
| `POST`  | `/submissions`                | USER        | Create submission                     |
| `PATCH` | `/submissions/:id`            | USER        | Update own draft                      |
| `POST`  | `/submissions/:id/resubmit`   | USER        | Resubmit revised submission           |
| `PATCH` | `/submissions/:id/status`     | ADMIN       | Update status (triggers auto-publish) |
| `POST`  | `/files/upload`               | USER, ADMIN | Upload file                           |
| `GET`   | `/notifications`              | USER, ADMIN | Get own notifications                 |
| `PATCH` | `/notifications/:id/read`     | USER, ADMIN | Mark notification as read             |
| `GET`   | `/health`                     | PUBLIC      | Health check database/redis/storage   |

> Auth endpoints berada di `/api/auth/*` (bukan di bawah `/api/v1`). Semua endpoint resource menggunakan base `/api/v1`.

### 13.1 Error Format

Semua error menggunakan format berikut:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "note is required when changing status to ACTION_REQUIRED or REJECTED",
  "path": "/api/v1/submissions/:id/status",
  "timestamp": "2026-10-25T00:00:00.000Z",
  "requestId": "request-id"
}
```

### 13.2 File Upload Rules

- Maksimal 20 MB per file (`413 Payload Too Large` jika melebihi).
- Tipe yang diterima: PDF, DOC, DOCX, JPEG, PNG, WEBP.
- MIME harus cocok dengan magic bytes file; jika tidak, `400 Bad Request`.
- File diunggah ke object storage S3-compatible (MinIO pada development).
- Response upload: `{ "url": "...", "fileName": "...", "key": "..." }`.

### 13.3 Concurrency

Request yang kalah race condition pada update draft, resubmit, atau perubahan
status mengembalikan `409 Conflict` dengan pesan yang meminta client refresh.
Tidak ada perubahan parsial: penulisan dilakukan dalam transaksi database.

---

## 14. RBAC & Ownership Matrix

| Resource / Action         | PUBLIC |   USER   |  ADMIN   |
| ------------------------- | :----: | :------: | :------: |
| View Publisher Profile    |   ✅    |    ✅     |    ✅     |
| Update Publisher Profile  |   ❌    |    ❌     |    ✅     |
| View Upload Guides        |   ✅    |    ✅     |    ✅     |
| Manage Upload Guides      |   ❌    |    ❌     |    ✅     |
| View Published Catalog    |   ✅    |    ✅     |    ✅     |
| Update Catalog Entry      |   ❌    |    ❌     |    ✅     |
| View Own Submissions      |   ❌    |    ✅     |    ❌     |
| View All Submissions      |   ❌    |    ❌     |    ✅     |
| View Submission Detail    |   ❌    | Own Only |   All    |
| Create Submission         |   ❌    |    ✅     |    ❌     |
| Update Draft              |   ❌    | Own Only |    ❌     |
| Resubmit Submission       |   ❌    | Own Only |    ❌     |
| Update Submission Status  |   ❌    |    ❌     |    ✅     |
| Upload File               |   ❌    |    ✅     |    ✅     |
| View Notifications        |   ❌    | Own Only | Own Only |
| Mark Notification as Read |   ❌    | Own Only | Own Only |

## 15. Legacy Content API (Phase 2)

Semua endpoint konten legacy memakai prefix `/api/v1/content`. Endpoint publik
tidak memerlukan autentikasi. Endpoint admin memerlukan sesi Better Auth dengan
role `ADMIN`.

### 15.1 Public

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/content/karya?rubrik=&q=&page=&limit=` | Karya `PUBLISHED`; edisi harus `PUBLISHED` atau tanpa edisi |
| GET | `/content/karya/:slug` | Detail karya |
| GET | `/content/edisi?page=&limit=` | Daftar edisi terbit + karya terbit |
| GET | `/content/edisi/:slug?page=` | Detail edisi + karya (limit 12) |
| GET | `/content/penutur` | Direktori penutur + jumlah karya |
| GET | `/content/penutur/:slug` | Profil penutur + karya + ilustrasi |
| GET | `/content/buku?q=&page=&limit=` | Katalog buku |
| GET | `/content/buku/:slug` | Detail buku |
| GET | `/content/search?q=` | Pencarian campuran penutur + karya |
| GET | `/content/galeri?limit=` | Ilustrasi terbaru |

### 15.2 Admin

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/content/admin/dashboard` | Statistik + 20 karya terbaru |
| GET/POST | `/content/admin/karya` | List/create karya |
| GET/PATCH/DELETE | `/content/admin/karya/:id` | Detail/update/delete karya |
| GET/POST | `/content/admin/penutur` | List/create penutur |
| PATCH/DELETE | `/content/admin/penutur/:id` | Update/delete penutur |
| GET/POST | `/content/admin/edisi` | List/create edisi |
| PATCH/DELETE | `/content/admin/edisi/:id` | Update/delete edisi |
| GET/POST | `/content/admin/buku` | List/create buku |
| GET/PATCH/DELETE | `/content/admin/buku/:id` | Detail/update/delete buku |
| GET/POST | `/content/admin/ilustrasi` | List/create ilustrasi |
| PATCH/DELETE | `/content/admin/ilustrasi/:id` | Update/delete ilustrasi |

Status legacy: `DRAFT`, `PUBLISHED`. Rubrik: `SYAIR`, `TUTURAN_PANJANG`,
`TUTUR_PANDANG`, `DARI_REDAKSI`.

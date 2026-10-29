# Database Schema (ERD) — Platform Penerbitan Sastra & Puisi

**Versi:** 1.0
**Tanggal:** 19 Oktober 2026
**Status:** Draft untuk review

---

## 1. Entities

### 1.1 `User` (di-extend dari tabel Better Auth)

| Field         | Tipe                  | Constraint     |
| ------------- | --------------------- | -------------- |
| id            | uuid                  | PK             |
| email         | string                | unique         |
| name          | string                |                |
| role          | enum(`ADMIN`, `USER`) | default `USER` |
| emailVerified | boolean               | default false  |
| createdAt     | timestamp             |                |
| updatedAt     | timestamp             |                |

> Better Auth generate tabel tambahan sendiri (`session`, `account`, `verification`) untuk menangani magic link & session. Tabel `User` ini adalah tabel inti yang di-extend field custom (`role`), bukan pengganti skema Better Auth.

---

### 1.2 `Submission`

| Field             | Tipe                                                                                                    | Constraint                                           |
| ----------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| id                | uuid                                                                                                    | PK                                                   |
| userId            | uuid                                                                                                    | FK -> `User.id` (author)                             |
| type              | enum(`SASTRA`, `PUISI`)                                                                                 |                                                      |
| title             | string                                                                                                  |                                                      |
| description       | text                                                                                                    |                                                      |
| status            | enum(`DRAFT`, `AWAITING_REVIEW`, `IN_REVIEW`, `ACTION_REQUIRED`, `RESUBMITTED`, `APPROVED`, `REJECTED`) | default `DRAFT`                                      |
| currentReviewerId | uuid, nullable                                                                                          | FK -> `User.id` (admin yang pegang saat `IN_REVIEW`) |
| penName           | string, nullable                                                                                        | snapshot nama pena dari form submit                  |
| authorBio         | text, nullable                                                                                          | snapshot bio penulis dari form submit                |
| authorPhone       | string, nullable                                                                                        | snapshot kontak penulis dari form submit             |
| submittedAt       | timestamp, nullable                                                                                     | diisi saat pertama kali submit                       |
| createdAt         | timestamp                                                                                               |                                                      |
| updatedAt         | timestamp                                                                                               |                                                      |

> Detail spesifik tipe (Sastra/Puisi) dipisah ke `SastraDetail` / `PuisiDetail` supaya query & analitik per tipe lebih rapi.
>
> Field `penName`, `authorBio`, dan `authorPhone` adalah snapshot data `authorBio` yang dikirim pada API create submission. Data disimpan per naskah agar perubahan profil penulis tidak mengubah naskah lama.
>
> Tidak ada field `currentFileId` di `Submission`. File aktif selalu diambil dari `SubmissionFile` dengan `version` terbesar.

---

### 1.3 `SastraDetail`

| Field        | Tipe             | Constraint                                  |
| ------------ | ---------------- | ------------------------------------------- |
| id           | uuid             | PK                                          |
| submissionId | uuid             | FK -> `Submission.id`, unique (1-1)         |
| genre        | string           | (contoh: Novel, Cerpen, Roman, Antologi)    |
| pageCount    | int              |                                             |
| language     | string, nullable |                                             |
| isbn         | string, nullable | biasanya diisi belakangan, setelah approved |
| createdAt    | timestamp        |                                             |
| updatedAt    | timestamp        |                                             |

---

### 1.4 `PuisiDetail`

| Field        | Tipe          | Constraint                                   |
| ------------ | ------------- | -------------------------------------------- |
| id           | uuid          | PK                                           |
| submissionId | uuid          | FK -> `Submission.id`, unique (1-1)          |
| theme        | string        | (contoh: Cinta, Alam, Religi, Protes Sosial) |
| stanzaCount  | int, nullable | jumlah bait                                  |
| wordCount    | int, nullable | jumlah kata                                  |
| createdAt    | timestamp     |                                              |
| updatedAt    | timestamp     |                                              |

---

### 1.5 `SubmissionFile`

| Field        | Tipe      | Constraint                        |
| ------------ | --------- | --------------------------------- |
| id           | uuid      | PK                                |
| submissionId | uuid      | FK -> `Submission.id`             |
| fileUrl      | string    | path di object storage (S3/MinIO) |
| fileName     | string    |                                   |
| version      | int       | naik tiap resubmit                |
| uploadedById | uuid      | FK -> `User.id`                   |
| uploadedAt   | timestamp |                                   |

> Versi file naik setiap kali submission di-resubmit. File aktif ditentukan dari `version` terbesar, sehingga tidak diperlukan kolom `currentFileId` di `Submission`.

---

### 1.6 `SubmissionStatusHistory`

| Field        | Tipe           | Constraint                                                  |
| ------------ | -------------- | ----------------------------------------------------------- |
| id           | uuid           | PK                                                          |
| submissionId | uuid           | FK -> `Submission.id`                                       |
| fromStatus   | enum, nullable | null kalau entry pertama                                    |
| toStatus     | enum           |                                                             |
| actorId      | uuid           | FK -> `User.id`                                             |
| note         | text, nullable | wajib diisi kalau `toStatus` = `ACTION_REQUIRED`/`REJECTED` |
| createdAt    | timestamp      |                                                             |

---

### 1.7 `CatalogEntry`

| Field         | Tipe             | Constraint                                                       |
| ------------- | ---------------- | ---------------------------------------------------------------- |
| id            | uuid             | PK                                                               |
| submissionId  | uuid             | FK -> `Submission.id`, unique (1-1), hanya submission `APPROVED` |
| slug          | string           | unique, untuk URL publik                                         |
| coverImageUrl | string, nullable |                                                                  |
| isPublished   | boolean          | default `true` (otomatis terbit saat di-approve)                 |
| publishedAt   | timestamp        | diisi otomatis saat status berubah ke `APPROVED`                 |
| createdAt     | timestamp        |                                                                  |
| updatedAt     | timestamp        |                                                                  |

> **Catatan Perubahan:** Sesuai PRD terbaru, tidak ada proses "publish manual" terpisah. Begitu Admin menekan `APPROVE`, backend otomatis membuat record `CatalogEntry` dan menyetel `isPublished = true`.

---

### 1.8 `PublisherProfile` (singleton)

| Field        | Tipe             | Constraint        |
| ------------ | ---------------- | ----------------- |
| id           | uuid             | PK (selalu 1 row) |
| name         | string           |                   |
| about        | text             |                   |
| vision       | text, nullable   |                   |
| mission      | text, nullable   |                   |
| contactEmail | string           |                   |
| contactPhone | string, nullable |                   |
| address      | text, nullable   |                   |
| logoUrl      | string, nullable |                   |
| updatedAt    | timestamp        |                   |

---

### 1.9 `UploadGuide` (CMS-lite)

| Field       | Tipe                               | Constraint      |
| ----------- | ---------------------------------- | --------------- |
| id          | uuid                               | PK              |
| type        | enum(`SASTRA`, `PUISI`, `GENERAL`) |                 |
| content     | text (markdown)                    |                 |
| updatedById | uuid                               | FK -> `User.id` |
| updatedAt   | timestamp                          |                 |

---

### 1.10 `Notification`

| Field               | Tipe                                                    | Constraint                 |
| ------------------- | ------------------------------------------------------- | -------------------------- |
| id                  | uuid                                                    | PK                         |
| userId              | uuid                                                    | FK -> `User.id` (penerima) |
| type                | enum(`STATUS_CHANGE`, `NEW_SUBMISSION`, `RESUBMISSION`) |                            |
| title               | string                                                  |                            |
| message             | text                                                    |                            |
| relatedSubmissionId | uuid, nullable                                          | FK -> `Submission.id`      |
| isRead              | boolean                                                 | default false              |
| createdAt           | timestamp                                               |                            |

---

## 2. Relationships

| Relasi                                    | Kardinalitas | Keterangan                                                  |
| ----------------------------------------- | ------------ | ----------------------------------------------------------- |
| `User` -> `Submission`                    | 1 : N        | sebagai author (`Submission.userId`)                        |
| `User` -> `Submission`                    | 1 : N        | sebagai reviewer (`Submission.currentReviewerId`, nullable) |
| `Submission` -> `SastraDetail`            | 1 : 0..1     | hanya jika `type = SASTRA`                                  |
| `Submission` -> `PuisiDetail`             | 1 : 0..1     | hanya jika `type = PUISI`                                   |
| `Submission` -> `SubmissionFile`          | 1 : N        |                                                             |
| `Submission` -> `SubmissionStatusHistory` | 1 : N        |                                                             |
| `Submission` -> `CatalogEntry`            | 1 : 0..1     | hanya submission `APPROVED`                                 |
| `User` -> `SubmissionFile`                | 1 : N        | sebagai uploader                                            |
| `User` -> `SubmissionStatusHistory`       | 1 : N        | sebagai actor                                               |
| `User` -> `UploadGuide`                   | 1 : N        | sebagai updater                                             |
| `User` -> `Notification`                  | 1 : N        | sebagai penerima                                            |

---

## 3. ERD Diagram (Mermaid)

```mermaid
erDiagram
    USER ||--o{ SUBMISSION : "authors"
    USER ||--o{ SUBMISSION : "reviews (currentReviewerId)"
    USER ||--o{ SUBMISSION_FILE : "uploads"
    USER ||--o{ SUBMISSION_STATUS_HISTORY : "acts"
    USER ||--o{ UPLOAD_GUIDE : "updates"
    USER ||--o{ NOTIFICATION : "receives"

    SUBMISSION ||--o| SASTRA_DETAIL : "has (if SASTRA)"
    SUBMISSION ||--o| PUISI_DETAIL : "has (if PUISI)"
    SUBMISSION ||--o{ SUBMISSION_FILE : "has versions"
    SUBMISSION ||--o{ SUBMISSION_STATUS_HISTORY : "has history"
    SUBMISSION ||--o| CATALOG_ENTRY : "becomes (auto-publish)"
    SUBMISSION ||--o{ NOTIFICATION : "triggers"

    USER {
        uuid id PK
        string email
        string name
        enum role
        boolean emailVerified
    }
    SUBMISSION {
        uuid id PK
        uuid userId FK
        uuid currentReviewerId FK
        enum type
        string title
        enum status
        string penName
        text authorBio
        string authorPhone
    }
    SASTRA_DETAIL {
        uuid id PK
        uuid submissionId FK
        string genre
        int pageCount
        string isbn
    }
    PUISI_DETAIL {
        uuid id PK
        uuid submissionId FK
        string theme
        int stanzaCount
        int wordCount
    }
    SUBMISSION_FILE {
        uuid id PK
        uuid submissionId FK
        string fileUrl
        int version
    }
    SUBMISSION_STATUS_HISTORY {
        uuid id PK
        uuid submissionId FK
        uuid actorId FK
        enum fromStatus
        enum toStatus
        text note
    }
    CATALOG_ENTRY {
        uuid id PK
        uuid submissionId FK
        string slug
        boolean isPublished
    }
    NOTIFICATION {
        uuid id PK
        uuid userId FK
        uuid relatedSubmissionId FK
        enum type
        boolean isRead
    }
```

---

## 4. Catatan Desain

- **Kenapa `SastraDetail`/`PuisiDetail` dipisah:** Menghindari kolom nullable campur aduk di `Submission`. Puisi butuh field `stanzaCount` (jumlah bait), sementara Sastra butuh `pageCount` (jumlah halaman) dan `isbn`. Pemisahan ini bikin skema database lebih bersih dan gampang kalau nanti mau nambah tipe baru.
- **`currentReviewerId` hanya terisi saat `IN_REVIEW`:** Nilainya diisi admin yang memulai review dan dikosongkan saat status keluar dari `IN_REVIEW` (approve/revisi/reject). Query "naskah mana yang lagi di-review Admin X" tetap cepat tanpa menyimpan reviewer yang sudah basi.
- **Auto-Publish di `CatalogEntry`:** Sesuai kesepakatan, nggak ada intervensi manual buat publish. Begitu status jadi `APPROVED`, *service* backend langsung nge-generate `slug` dari judul, nyimpen *cover image* (kalau ada), dan nge-set `isPublished = true`.

## Legacy Editorial Content

Model berikut mempertahankan konten dari database lama `sastra_serkap`:

- `Penutur` — `id`, `nama`, `slug`, `bioSingkat`, `fotoUrl`, `createdAt`.
- `Edisi` — `id`, `nomorEdisi`, `temaJudul`, `slug`, `status`, `tanggalTerbit`.
- `Karya` — `id`, `judul`, `slug`, `isiKarya`, `ilustrasiUrl`, `rubrik`,
  `status`, `tanggalTerbit`, `penuturId`, `edisiId`.
- `Ilustrasi` — `id`, `url`, `altText`, `ilustratorId`.
- `Buku` — katalog buku cetak dengan harga, sinopsis, sampul, dan tautan
  marketplace.
- Relasi many-to-many `_IlustrasiToKarya` menghubungkan `Ilustrasi` dan `Karya`.

Semua ID legacy bertipe `String` agar kompatibel dengan data lama. Migrasi
dijalankan dengan `pnpm migrate:legacy` setelah `LEGACY_DATABASE_URL` diisi.

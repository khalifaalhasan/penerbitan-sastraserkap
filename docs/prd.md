# Product Requirements Document (PRD)

## Platform Penerbitan Karya Sastra — [Serkap]

**Versi:** 1.0 (Draft)
**Tanggal:** 19 Oktober 2026
**Status:** Draft untuk review

---

## 1. Latar Belakang & Problem Statement

Penerbit membutuhkan platform digital yang menjadi satu pintu untuk mengelola karya sastra dan puisi.

Saat ini, proses pengiriman naskah masih dilakukan secara manual melalui Gmail. Karena volume edisi dan karya yang masuk sangat banyak, Gmail menjadi tidak efektif. Data tidak terpusat, notifikasi bercampur dengan spam, dan status naskah sulit dilacak baik oleh penulis maupun pihak penerbit.

Platform ini hadir untuk menggantikan proses manual tersebut dengan sistem sentralisasi data, otomatisasi notifikasi (via email dan in-app), serta alur review yang terstruktur. **Sistem baru harus bisa diintegrasikan dengan sistem yang sudah ada.**

---

## 2. Tujuan (Goals)

| #   | Tujuan                                                   | Ukuran Keberhasilan                                         |
| --- | -------------------------------------------------------- | ----------------------------------------------------------- |
| G1  | Menyediakan katalog karya sastra & puisi yang aksesibel | Halaman katalog live, dapat difilter/dicari                 |
| G2  | Mempermudah penulis mengajukan naskah secara mandiri     | User bisa submit tanpa bantuan admin                        |
| G3  | Memberi visibilitas status naskah end-to-end             | User & admin melihat status yang sama secara real-time      |
| G4  | Sentralisasi data & otomatisasi pengiriman               | Menggantikan alur Gmail; notifikasi terkirim otomatis       |
| G5  | Autentikasi yang aman & rendah friksi                    | Login passwordless via email (magic link/OTP)               |

### Non-Goals (di luar cakupan v1)

- Pembayaran/monetisasi (royalti penulis) — fase 2.
- Kolaborasi multi-penulis dalam satu naskah — v1 asumsi 1 naskah = 1 pengaju.
- Version control naskah tingkat paragraf — v1 hanya attachment file.
- Aplikasi mobile native — v1 web responsive saja.

---

## 3. Peran Pengguna (User Roles)

| Role               | Deskripsi                         | Akses Utama                                                                                         |
| ------------------ | --------------------------------- | --------------------------------------------------------------------------------------------------- |
| **Public (guest)** | Pengunjung tanpa akun             | Lihat katalog sastra & puisi, profil penerbit, panduan upload                                       |
| **User (Penulis)** | Akun terdaftar, mengajukan naskah | Dashboard user: submit, tracking status, resubmit revisi, riwayat                                   |
| **Admin (Editor)** | Pengelola editorial               | Dashboard admin: review naskah, ubah status, lihat aktivitas user, kelola katalog & profil penerbit |

**Asumsi tambahan:**
- Satu akun hanya punya satu role (admin ATAU user).
- Registrasi user baru default role `user`. Role `admin` hanya bisa dibuat oleh admin lain.

---

## 4. Proses Bisnis Utama: Alur Submission Naskah

### 4.1 Diagram Status (State Machine)

```text
[DRAFT] ---submit---> [AWAITING_REVIEW] ---admin ambil---> [IN_REVIEW]
                                                                |
                                        -----------------------+-----------------------
                                        |                       |                      |
                                     approve                 minta revisi           tolak langsung
                                        |                       |                      |
                                        v                       v                      v
                                  [APPROVED]           [ACTION_REQUIRED]          [REJECTED]
                                        |                       |
                                  (Auto-Publish)          user resubmit
                                        |                       |
                                        v                       v
                                  [KATALOG PUBLIK]        [RESUBMITTED] ---admin review lagi---> [IN_REVIEW]
```

*(Catatan: Karya yang `APPROVED` akan **langsung tayang** di katalog publik secara otomatis. Tidak ada proses persetujuan pihak ketiga seperti Puspernas).*

### 4.2 Definisi Status

| Status            | Arti                                                                                                    | Aktor yang trigger   |
| ----------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| `DRAFT`           | Naskah masih disimpan user, belum diajukan                                                              | User                 |
| `AWAITING_REVIEW` | Sudah disubmit, menunggu diambil admin                                                                  | User (submit)        |
| `IN_REVIEW`       | Sedang dinilai admin                                                                                    | Admin (mulai review) |
| `ACTION_REQUIRED` | Admin minta revisi, bola di tangan user                                                                 | Admin                |
| `RESUBMITTED`     | User sudah upload ulang versi revisi                                                                    | User                 |
| `APPROVED`        | Naskah diterima, dan **langsung otomatis terbit** ke katalog publik                                     | Admin                |
| `REJECTED`        | Naskah ditolak (bisa dari `IN_REVIEW` atau `RESUBMITTED`)                                               | Admin                |

**Aturan bisnis:**
- Setiap naskah punya riwayat status (audit log) — siapa mengubah, kapan, dan catatan.
- Feedback wajib diisi admin saat status berubah ke `ACTION_REQUIRED` atau `REJECTED`.
- Setiap perubahan status **wajib** memicu notifikasi (in-app & email).

---

## 5. Modul & Fitur

### 5.1 Autentikasi
- Register & Login **passwordless** via email (magic link) — diimplementasikan menggunakan **Better Auth**.
- Role ditentukan saat akun dibuat (`admin` / `user`).

### 5.2 Public Front
- **Landing page**
- **Katalog Karya Sastra & Puisi** — list + detail, filter, search.
- **Profil Penerbit**
- **Panduan Upload**

### 5.3 Dashboard User
- Ringkasan status naskah.
- Form pengajuan naskah baru (judul, tipe [Sastra/Puisi], deskripsi, file upload, metadata).
- Simpan sebagai draft / submit langsung.
- Histori status, feedback admin, tombol resubmit.
- Notifikasi (in-app).

### 5.4 Dashboard Admin
- Aktivitas user (log semua submission).
- Daftar naskah masuk dengan filter.
- Detail naskah + aksi: mulai review, approve, minta revisi, tolak.
- Kelola katalog publik (karya otomatis masuk sini jika di-approve).
- Notifikasi (in-app).

---

## 6. Fokus Pengerjaan (Backend vs Frontend)

### 6.1 Fokus Backend (Primary)
Karena saat ini pengembangan difokuskan pada sisi backend, PRD ini menekankan kontrak API, alur data, dan infrastruktur.
- **Docker & Arsitektur Microservices**: Server utama (NestJS) memanggil service terpisah untuk Database dan File/Media Upload (storage). Semua berjalan di dalam container Docker.
- **ORM**: Interaksi database (PostgreSQL) menggunakan ORM (Prisma) untuk memastikan relasi antar entitas (User, Submission, File, Log) rapi.
- **Auth**: Integrasi Better Auth di level API.
- **Queue**: Antrean (queue) untuk mengirim email secara asynchronous agar tidak memblokir request utama.

### 6.2 Fokus Frontend (Secondary)
*Bagian frontend sesuaikan dengan tech stack depan.* (Asumsi sementara: Next.js App Router). PRD ini hanya mendefinisikan kebutuhan UI secara garis besar (seperti daftar fitur di atas) agar tim backend tahu data apa yang harus disiapkan.

---

## 7. Functional Requirements (Backend Focus)

- **FR1**: Sistem mendukung login/register passwordless via Better Auth.
- **FR2**: Sistem membatasi akses dashboard admin via RBAC (Role-Based Access Control) di level API.
- **FR3**: User bisa submit naskah (file diupload ke service storage Docker, URL disimpan di DB).
- **FR4**: Sistem mencatat audit trail (perubahan status beserta aktor & waktu).
- **FR5**: Sistem mengirim notifikasi (email via queue) pada setiap perubahan status.
- **FR6**: Admin bisa mengubah status naskah sesuai state machine.
- **FR7**: Publik bisa melihat katalog tanpa login.
- **FR8**: Naskah dengan status `APPROVED` otomatis memiliki flag `is_published = true` di database dan langsung tampil di katalog publik.
- **FR9**: User hanya bisa melihat & mengelola naskah miliknya sendiri.

## 8. Non-Functional Requirements

- **Security**: RBAC di API. Rate limiting pada endpoint auth untuk cegah abuse magic link.
- **Performance**: Katalog publik di-cache/ISR karena traffic-nya publik.
- **Auditability**: Perubahan status tidak boleh overwrite, harus insert log baru.
- **Observability**: Logging dan tracing pada request penting untuk backend.

---

## 9. Tech Stack & Arsitektur

- **Monorepo**: Turborepo + pnpm
- **Frontend**: *Menyesuaikan (Tech Stack Depan)*
- **Backend**: NestJS (REST API)
- **Auth**: Better Auth
- **Database**: PostgreSQL + Prisma (ORM)
- **File Storage**: S3-compatible object storage (di-wrap dalam Docker service)
- **Notifikasi**: BullMQ + Redis (untuk email async)
- **Infra**: Docker + Portainer

---

## 10. Entitas Utama (Preview untuk ERD)

- `User` (id, email, role, name, ...)
- `Submission` (id, userId, type[SASTRA/PUISI], title, status, currentFileId, is_published)
- `SubmissionStatusHistory` (id, submissionId, fromStatus, toStatus, actorId, note, createdAt)
- `SubmissionFile` (id, submissionId, url, version, uploadedAt)
- `Notification` (id, userId, type, message, isRead, createdAt)
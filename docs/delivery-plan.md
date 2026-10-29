# Serkap MVP Delivery Plan

Dokumen ini adalah backlog dan keputusan handoff untuk MVP Penerbitan Serkap.
Implementasi Phase 1 dan Phase 2 selesai: backend `apps/api` dan frontend `frontend/` memakai satu Better Auth, satu database, dan satu API. Konten editorial legacy ikut dimigrasikan ke database baru.

## 1. Scope dan batasan

### In scope

- Better Auth email/password, sesi cookie, RBAC ADMIN/USER.
- Admin-only user creation.
- Submission draft, submit, review, revisi, resubmit, approve/reject.
- Audit trail setiap perubahan status.
- Auto-publish `CatalogEntry` saat status `APPROVED`.
- Notifikasi in-app dan email async via BullMQ/Redis.
- Katalog publik, profil penerbit, panduan upload.
- File upload ke S3-compatible/MinIO.
- Docker Compose, health check, seed, Postman, dokumentasi.

### Out of scope

- Perubahan pada `apps/web` dan `apps/web-extension` (boilerplate terpisah).
- Payment, multi-author, versioning per paragraf, mobile native.
- Email verification flow dan forgot/reset password (dicatat sebagai backlog).
- Virus scanning dan private manuscript storage (dicatat sebagai risiko).

## 2. Peran dan output

| Peran | Output pada iterasi ini |
| --- | --- |
| Orchestrator/PM | Backlog, prioritas P0/P1, definition of done, handoff |
| Product/BA | Acceptance criteria per endpoint, edge case state machine |
| UX/UI | UI lama dipertahankan dan dihubungkan ke API baru |
| Architect/Tech Lead | Modular monolith, Prisma schema, keputusan ADR |
| Frontend | Next.js `frontend/`: Better Auth, submission, katalog, notifikasi, admin review, legacy CMS |
| Backend | API, auth, validasi, state machine, audit, notifikasi |
| QA | Test matrix, unit test, smoke test, Postman |
| DevOps | Docker Compose, `scripts/stack.mjs`, runbook, health check |
| Security | Origin/CSRF guard, permission minimization, temuan dan mitigasi |
| Documentation | README, API contract, ERD, runbook, security review |

## 3. Backlog MVP

Prioritas: P0 = wajib untuk MVP, P1 = hardening/operasional.

| ID | Item | Prioritas | Status | Acceptance criteria |
| --- | --- | --- | --- | --- |
| AUTH-01 | Login/logout/session Better Auth | P0 | Done | Cookie session valid; role terbaca; sign-out menghapus sesi |
| AUTH-02 | Disable public signup | P0 | Done | `POST /api/auth/sign-up/email` ditolak |
| AUTH-03 | Admin create user | P0 | Done | Hanya ADMIN; user baru bisa login; role default USER |
| AUTH-04 | Email admin-created user terverifikasi | P1 | Done | Respons create-user dan DB menunjukkan `emailVerified=true` |
| AUTH-05 | Minimal admin permission | P1 | Done | Endpoint destruktif (delete/ban/impersonate) tidak tersedia untuk ADMIN aplikasi |
| SEC-01 | CSRF/origin guard resource mutation | P0 | Done | Request unsafe tanpa Origin/Referer trusted ditolak 403 |
| SEC-02 | Secret fail-fast | P1 | Done | API gagal start jika `BETTER_AUTH_SECRET` tidak ada/lemah |
| SEC-03 | Validasi signature file upload | P1 | Done | MIME/ekstensi dipalsukan ditolak 400 |
| SUB-01 | Create draft/submit | P0 | Done | Snapshot author; file v1; history; notifikasi admin |
| SUB-02 | Update draft | P0 | Done | Hanya owner dan DRAFT; tipe immutable; file version naik |
| SUB-03 | Admin transition state machine | P0 | Done | Transisi valid; note wajib untuk revisi/reject; audit tercatat |
| SUB-04 | Resubmit | P0 | Done | Hanya owner dan ACTION_REQUIRED; status RESUBMITTED; file version naik |
| SUB-05 | Reviewer lifecycle | P1 | Done | `currentReviewer` diisi saat IN_REVIEW dan dikosongkan saat keluar IN_REVIEW |
| SUB-06 | Concurrency protection | P1 | Done | Dua admin tidak bisa transisi status yang sama bersamaan; konflik 409 |
| CAT-01 | Auto-publish catalog | P0 | Done | APPROVED membuat/mengaktifkan CatalogEntry dengan slug unik |
| CAT-02 | Public catalog | P0 | Done | Hanya `isPublished=true`; filter type/q; pagination |
| CAT-03 | Admin update catalog | P0 | Done | Slug/cover saja; slug duplikat 409 |
| NOT-01 | In-app notification | P0 | Done | Admin/user menerima notifikasi sesuai event |
| NOT-02 | Email queue | P0 | Done | BullMQ + SMTP; retry; `MAIL_QUEUE_ENABLED=false` untuk dev tanpa Redis |
| CMS-01 | Publisher profile | P0 | Done | Public GET; ADMIN PATCH singleton |
| CMS-02 | Upload guides | P0 | Done | Public GET; ADMIN CRUD |
| FILE-01 | Upload 20MB | P0 | Done | Whitelist tipe; batas ukuran; URL/key dikembalikan |
| OPS-01 | Docker Compose | P0 | Done | Postgres, Redis, MinIO, Mailpit, API; healthcheck; seed |
| OPS-02 | One-command stack | P1 | Done | `pnpm stack:up` menyiapkan env dan menunggu health |
| OPS-03 | Doctor/health/logs | P1 | Done | Script mendeteksi Docker/port/env dan menampilkan status |
| QA-01 | Unit test state machine | P0 | Done | Semua transisi valid/invalid dan note requirement |
| QA-02 | Unit test file validation | P1 | Done | Signature valid/invalid |
| QA-03 | Smoke test end-to-end | P0 | Done | `scripts/smoke.mjs` 44 check lulus (alur user + admin + katalog + notifikasi) |
| QA-04 | Postman collection | P0 | Done | 35 request berurutan; Origin otomatis; delay rate limit; cek admin remove-user 403 |
| DOC-01 | README/runbook/security | P1 | Done | Instruksi dapat dijalankan ulang |
| CMS-03 | Legacy content API | P0 | Done | Karya/Edisi/Penutur/Buku/Ilustrasi public + admin API |
| FE-01 | Integrasi frontend | P0 | Done | Next.js memakai Better Auth + API; NextAuth/Prisma/Supabase dihapus |
| DATA-01 | Migrasi data legacy | P1 | Done | Script `migrate:legacy` menyalin data `sastra_serkap` |
| FUTURE-01 | Reset password/email verification | P1 | Backlog | Perlu provider email dan token flow |
| FUTURE-02 | Private manuscript storage | P1 | Backlog | Presigned URL/download terautentikasi |
| FUTURE-03 | Auth audit log | P1 | Backlog | Audit admin action dan login |
| FUTURE-04 | Rate limit Redis | P1 | Backlog | Konsisten multi-instance |

## 4. Acceptance criteria utama

### Submission

1. User hanya bisa melihat dan mengubah submission miliknya.
2. Admin bisa melihat semua submission dan memfilter `userId`.
3. Draft boleh tanpa file; submit wajib file + detail sesuai tipe.
4. Setiap perubahan status membuat baris baru di `SubmissionStatusHistory`.
5. `ACTION_REQUIRED` dan `REJECTED` wajib memiliki note non-whitespace.
6. Transisi di luar state machine ditolak 400.
7. `APPROVED` selalu menghasilkan catalog entry yang bisa diakses publik.
8. Notifikasi dibuat dalam transaksi yang sama dengan perubahan status.

### Security

1. Resource mutation memerlukan Origin/Referer trusted atau Bearer token.
2. Public signup mati; user creation hanya ADMIN.
3. Admin tidak dapat menghapus user atau impersonate melalui API aplikasi.
4. File upload memeriksa MIME, ukuran, dan signature magic bytes.
5. Error tidak membocorkan stack trace atau detail database.

## 5. Keputusan arsitektur (ADR ringkas)

- **ADR-001 Modular monolith**: `apps/api` NestJS, bukan microservices. Alasan:
  ukuran MVP, transaksi status + audit + notifikasi lebih sederhana.
- **ADR-002 Auth**: Better Auth mengelola user/session/account; otorisasi domain
  (ownership) tetap di NestJS.
- **ADR-003 Snapshot author**: `penName`, `authorBio`, `authorPhone` disalin ke
  Submission agar riwayat tidak berubah saat profil user berubah.
- **ADR-004 File version**: file aktif = `max(version)`; tidak ada `currentFileId`.
- **ADR-005 State machine**: transisi eksplisit di
  `submission-state-machine.ts`; note requirement dicek terpisah.
- **ADR-006 Catalog**: approval melakukan upsert `CatalogEntry`; slug unik.
- **ADR-007 CSRF**: Origin/Referer allowlist untuk semua unsafe method di
  `/api/v1`; Bearer token dikecualikan karena tidak otomatis dikirim browser.
- **ADR-008 Admin permission**: ADMIN hanya boleh create/list/get/set-role user.
  Aksi destruktif dinonaktifkan untuk mencegah penghapusan submission via cascade.
- **ADR-009 Email**: BullMQ queue `email`; kegagalan enqueue tidak menggagalkan
  transaksi bisnis.
- **ADR-010 Deployment**: Docker Compose untuk dev/Portainer; data di named volume.

## 6. Handoff Frontend

- Web: `http://localhost:3000`; API: `http://localhost:4000`.
- Auth: `POST /api/auth/sign-in/email`, cookie-based; kirim `Origin` yang ada di
  `TRUSTED_ORIGINS` untuk semua request mutasi.
- Resource: `/api/v1/*`; error shape konsisten.
- File upload: multipart field `file`; simpan `url`, `fileName`, `key`.
- Pagination: `meta.total`, `meta.page`, `meta.limit`, `meta.totalPages`.
- Status label dan state machine mengikuti `docs/api-contract.md`.
- Frontend sebaiknya memakai `credentials: "include"` dan tidak menyimpan token
  di localStorage.

## 7. Definition of Done

- Typecheck, lint, unit test, dan build lulus.
- Smoke test alur utama lulus.
- `docker compose config` valid (jika Docker tersedia).
- Dokumentasi env, runbook, security review, dan Postman diperbarui.
- Frontend `frontend/` terintegrasi; `apps/web` dan `apps/web-extension` tidak diubah.

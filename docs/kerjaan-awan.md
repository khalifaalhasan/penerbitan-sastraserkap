# Kerjaan Awan

> Catatan: sejak 18 Desember 2026 `apps/frontend` dilebur ke `apps/web`. Rute
> `/admin/*` dan `/akun/*` di dokumen ini dialihkan ke `/dashboard/*`.

Dokumen ini mencatat semua perubahan yang dikerjakan dari kondisi awal repo
sampai kondisi terakhir yang sudah diverifikasi. Urutannya disusun per tahap:
backend, database, frontend, DevOps, dokumentasi, dan pengujian.

Status terakhir: 28 Oktober 2026. Stack Docker berjalan dengan health `ok`.

## 1. Ringkasan perubahan

| Area | Perubahan utama | Status |
| --- | --- | --- |
| Backend | Menambahkan `apps/api` berbasis NestJS 11 + Prisma 7 | Selesai |
| Autentikasi | Better Auth email/password, session cookie, RBAC ADMIN/USER | Selesai |
| Submission | Draft, submit, review, revisi, resubmit, approve/reject, audit | Selesai |
| Katalog | Auto-publish saat `APPROVED`, katalog publik, edit slug/cover | Selesai |
| Notifikasi | In-app notification dan email async via BullMQ/Redis | Selesai |
| File | Upload 20 MB ke S3/MinIO dengan validasi MIME + magic bytes | Selesai |
| CMS | Profil penerbit dan panduan upload | Selesai |
| Konten legacy | API Karya, Edisi, Penutur, Buku, Ilustrasi | Selesai |
| Frontend | NextAuth/Prisma/Supabase diganti Better Auth + API backend | Selesai |
| Halaman baru | Akun penulis, naskah, notifikasi, katalog, review admin | Selesai |
| Database | Schema baru, migration, seed, migrasi data legacy | Selesai |
| DevOps | Docker Compose, Dockerfile, stack script, health check | Selesai |
| WSL2 | Script instalasi WSL2 + Docker Engine tanpa Docker Desktop | Selesai |
| QA | Unit test, smoke test 44 check, Postman collection | Selesai |
| Dokumentasi | PRD, ERD, kontrak API, runbook, security review | Selesai |

## 2. Kondisi awal dan batasan

Kondisi awal repo:

- Root masih berupa boilerplate Turborepo berisi Next.js, WXT, TailwindCSS,
  shadcn, ESLint, dan Prettier.
- Backend MVP belum ada.
- `frontend/` adalah aplikasi Next.js terpisah yang memakai NextAuth, Prisma,
  bcrypt, dan Supabase langsung ke database lama `sastra_serkap`.
- Dokumen produk awal sudah ada di `docs/`.

Batasan yang dipegang:

- `apps/web` dan `apps/web-extension` tidak diubah.
- `frontend/` diubah karena disetujui untuk integrasi Phase 1 dan Phase 2.
- Tidak ada commit yang dibuat tanpa instruksi.
- Tampilan dan gaya visual frontend lama dipertahankan.
- Dokumentasi ditulis dalam bahasa Indonesia.

Catatan: `apps/web/README.md` sudah memiliki perubahan sebelum pekerjaan ini dan
tidak termasuk perubahan yang dilakukan di sini.

## 3. Fondasi backend

Workspace baru `apps/api` dibuat sebagai modular monolith NestJS.

Yang ditambahkan:

- `apps/api/package.json`, `nest-cli.json`, `tsconfig.json`,
  `tsconfig.build.json`, `jest.config.js`, `eslint.config.mjs`, dan
  `prettier.config.mjs`.
- Dependency utama: NestJS 11, Prisma 7, `@prisma/adapter-pg`, Better Auth,
  `@thallesp/nestjs-better-auth`, BullMQ, `@nestjs/bullmq`, AWS SDK S3,
  nodemailer, class-validator, class-transformer, Swagger, throttler,
  nestjs-pino, helmet, zod, slugify, dan ioredis.
- Dependency pengujian: Jest, ts-jest, supertest.
- `apps/api/prisma/schema.prisma`, `prisma.config.ts`, dan folder migration.
- `apps/api/src/generated/prisma` sebagai output Prisma Client.
- `apps/api/Dockerfile` multi-stage.
- `apps/api/.env.example`.
- `apps/api/README.md`.

Konfigurasi aplikasi:

- `ConfigModule` global dengan validasi environment memakai zod.
- Logger `nestjs-pino` dengan request ID dan redaksi cookie/authorization.
- `ThrottlerModule` global 120 request per menit.
- `ValidationPipe` global dengan `whitelist`, `forbidNonWhitelisted`, dan
  `transform`.
- `helmet` dengan CSP dimatikan untuk kebutuhan Swagger.
- CORS memakai `TRUSTED_ORIGINS` dan `credentials: true`.
- Swagger tersedia di `/api/docs`.
- API mendengarkan `0.0.0.0` pada port `4000`.
- `TRUST_PROXY` didukung untuk deployment di belakang reverse proxy.

## 4. Autentikasi dan otorisasi

Autentikasi memakai Better Auth, bukan endpoint login buatan sendiri.

Fitur yang dipakai:

- Email/password dengan password minimal 8 karakter.
- Public signup dimatikan (`disableSignUp`).
- Session cookie dengan masa berlaku 7 hari dan `updateAge` 1 hari.
- Prisma adapter dan ID UUID.
- Admin Plugin untuk membuat user, list user, get user, dan set role.
- Custom access control dengan role uppercase `ADMIN` dan `USER`.
- `defaultRole` adalah `USER`; `adminRoles` adalah `ADMIN`.
- Trusted origins dibatasi ke origin frontend.
- Rate limit Better Auth 60 detik / 120 request.
- Secret wajib ada, minimal 16 karakter, dan tidak boleh berupa placeholder.
  API gagal start jika secret tidak valid.
- Hook `databaseHooks.user.create.before` menetapkan `emailVerified=true` untuk
  user yang dibuat admin.

Pembatasan permission admin:

- Role `ADMIN` aplikasi hanya boleh `user:create`, `user:list`, `user:get`, dan
  `user:set-role`.
- Endpoint destruktif seperti remove-user, ban-user, impersonate, dan
  set-password tidak tersedia untuk role ini.
- Pembatasan ini mencegah admin tidak sengaja menghapus submission, audit, dan
  katalog lewat cascade.

File terkait:

- `apps/api/src/auth/auth.ts`
- `apps/api/src/auth/permissions.ts`
- `apps/api/src/seed.ts`

Seed membuat akun berikut secara idempoten:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@serkap.local` | `Admin123!` |
| User | `penulis@serkap.local` | `Penulis123!` |

## 5. Submission dan state machine

Modul submission mencakup:

- `GET /api/v1/submissions` dengan scope role, filter status/type/q/userId, dan
  pagination.
- `GET /api/v1/submissions/:id` dengan pengecekan ownership.
- `POST /api/v1/submissions` untuk USER. Bisa menyimpan draft atau langsung
  submit.
- `PATCH /api/v1/submissions/:id` untuk owner dan hanya saat `DRAFT`. Tipe
  naskah tidak bisa diubah.
- `POST /api/v1/submissions/:id/resubmit` untuk owner dan hanya saat
  `ACTION_REQUIRED`.
- `PATCH /api/v1/submissions/:id/status` untuk ADMIN.

State machine:

| Dari | Ke | Keterangan |
| --- | --- | --- |
| `DRAFT` | `AWAITING_REVIEW` | Submit dari draft |
| `AWAITING_REVIEW` | `IN_REVIEW` | Admin mulai review |
| `IN_REVIEW` | `APPROVED` | Disetujui dan otomatis masuk katalog |
| `IN_REVIEW` | `ACTION_REQUIRED` | Revisi; note wajib |
| `IN_REVIEW` | `REJECTED` | Ditolak; note wajib |
| `ACTION_REQUIRED` | `RESUBMITTED` | Penulis mengirim revisi |
| `RESUBMITTED` | `IN_REVIEW` | Admin review ulang |
| `RESUBMITTED` | `REJECTED` | Ditolak; note wajib |

Aturan bisnis yang diterapkan:

- Snapshot `penName`, `authorBio`, dan `authorPhone` disimpan di submission.
- Setiap perubahan status dicatat di `SubmissionStatusHistory`.
- Note wajib untuk `ACTION_REQUIRED` dan `REJECTED`.
- `currentReviewerId` diisi saat `IN_REVIEW` dan dikosongkan saat keluar dari
  `IN_REVIEW`.
- File naskah memakai versi. Versi baru dibuat saat submit pertama, update
  draft dengan file baru, dan resubmit.
- Transisi status dan update draft memakai optimistic concurrency. Jika data
  sudah berubah, API mengembalikan `409 Conflict`.
- Approval membuat atau mengaktifkan `CatalogEntry` dengan slug unik dan
  `publishedAt`.
- Admin mendapat notifikasi saat ada submission baru atau resubmit.
- User mendapat notifikasi saat status berubah.

File terkait:

- `apps/api/src/modules/submissions/submissions.service.ts`
- `apps/api/src/modules/submissions/submissions.controller.ts`
- `apps/api/src/modules/submissions/submission-state-machine.ts`
- `apps/api/src/modules/submissions/submission.mapper.ts`
- `apps/api/src/modules/submissions/dto/`

## 6. Katalog publik

Fitur katalog:

- `GET /api/v1/catalog` hanya menampilkan entri yang sudah published.
- Filter `type`, pencarian `q`, dan pagination.
- `GET /api/v1/catalog/:slug` untuk detail katalog.
- `PATCH /api/v1/catalog/:id` untuk ADMIN, hanya slug dan cover.
- Approval submission otomatis membuat katalog.
- Slug katalog unik; konflik slug mengembalikan `409`.

File terkait:

- `apps/api/src/modules/catalog/catalog.service.ts`
- `apps/api/src/modules/catalog/catalog.controller.ts`
- `apps/api/src/modules/catalog/catalog.mapper.ts`

## 7. Notifikasi dan email

Notifikasi in-app:

- `GET /api/v1/notifications` untuk notifikasi milik user yang login.
- Filter `isRead` dan pagination.
- `PATCH /api/v1/notifications/:id/read` untuk menandai sudah dibaca.
- Notifikasi admin dibuat saat submission baru atau resubmit.
- Notifikasi user dibuat saat status berubah.

Email:

- Queue BullMQ bernama `email`.
- Processor mengirim email lewat SMTP.
- Retry 3 kali dengan exponential backoff.
- `MAIL_QUEUE_ENABLED=false` membuat email dilewati, tetapi notifikasi in-app
  tetap dibuat.
- Mailpit dipakai untuk menangkap email saat development.
- Email notifikasi berhasil masuk Mailpit pada pengujian stack Docker.

File terkait:

- `apps/api/src/modules/notifications/`
- `apps/api/src/modules/mail/`

## 8. Upload file

Endpoint:

- `POST /api/v1/files/upload`
- Akses: USER dan ADMIN.
- Field multipart: `file`.
- Maksimal 20 MB.
- Tipe yang diizinkan: PDF, DOC, DOCX, JPEG, PNG, WEBP.
- Validasi MIME dan magic bytes.
- Nama objek memakai UUID, bukan nama asli dari user.
- Respons berisi `url`, `fileName`, dan `key`.
- Error ukuran file dipetakan menjadi `413`.
- Error upload lain dipetakan menjadi `400`.

Penyimpanan:

- S3-compatible, default MinIO.
- Bucket dibuat otomatis oleh `minio-init`.
- Bucket saat ini public untuk kebutuhan MVP lokal.
- URL file memakai `S3_PUBLIC_URL`.

File terkait:

- `apps/api/src/modules/files/files.controller.ts`
- `apps/api/src/modules/files/file-validation.ts`
- `apps/api/src/modules/files/s3.service.ts`

## 9. Profil penerbit dan panduan upload

Profil penerbit:

- `GET /api/v1/publisher-profile` public.
- `PATCH /api/v1/publisher-profile` khusus ADMIN.
- Data disimpan sebagai singleton dengan ID `singleton`.

Panduan upload:

- `GET /api/v1/upload-guides` public.
- Filter `type`.
- `POST`, `PATCH`, dan `DELETE` khusus ADMIN.
- Tipe panduan: `GENERAL`, `SASTRA`, `PUISI`.

## 10. Konten editorial legacy

Model konten lama ditambahkan ke Prisma agar frontend lama bisa memakai satu
database dan satu API.

Model baru:

- `Penutur`
- `Edisi`
- `Karya`
- `Ilustrasi`
- `Buku`

Enum baru:

- `Status`: `DRAFT`, `PUBLISHED`
- `Rubrik`: `SYAIR`, `TUTURAN_PANJANG`, `TUTUR_PANDANG`, `DARI_REDAKSI`

Endpoint publik `/api/v1/content`:

- `GET /karya`
- `GET /karya/:slug`
- `GET /edisi`
- `GET /edisi/:slug`
- `GET /penutur`
- `GET /penutur/:slug`
- `GET /buku`
- `GET /buku/:slug`
- `GET /search`
- `GET /galeri`

Endpoint admin `/api/v1/content/admin`:

- Dashboard statistik.
- CRUD karya.
- CRUD penutur.
- CRUD edisi.
- CRUD buku.
- CRUD ilustrasi.

Perilaku penting:

- Karya publik hanya yang `PUBLISHED` dan edisinya tidak draft.
- Create/update otomatis membuat slug unik.
- Penutur bisa di-resolve dari `penuturId` atau nama `penulis`.
- `PUBLISHED` otomatis mengisi `tanggalTerbit` jika kosong.
- Delete yang masih direferensikan mengembalikan `400`.
- Data yang tidak ditemukan mengembalikan `404`.
- Konflik unik mengembalikan `409`.

File terkait:

- `apps/api/src/modules/content/`
- `apps/api/src/modules/content/dto/`
- `apps/api/prisma/schema.prisma`

Catatan migrasi: ID konten legacy disimpan sebagai `String` agar ID lama bisa
dipertahankan. Endpoint admin memakai `ParseUUIDPipe`, sehingga data lama dengan
ID non-UUID perlu dinormalisasi jika suatu saat database lama berisi data nyata.

## 11. Database dan migrasi

Perubahan schema:

- Model Better Auth: `User`, `Session`, `Account`, `Verification`.
- Model domain: `Submission`, `SastraDetail`, `PuisiDetail`, `SubmissionFile`,
  `SubmissionStatusHistory`, `CatalogEntry`, `PublisherProfile`,
  `UploadGuide`, `Notification`.
- Model konten legacy: `Penutur`, `Edisi`, `Karya`, `Ilustrasi`, `Buku`.
- Enum: `Role`, `SubmissionType`, `SubmissionStatus`, `GuideType`,
  `NotificationType`, `Status`, `Rubrik`.
- Foreign key domain memakai UUID.
- ID Better Auth dan domain diperbaiki menjadi `@db.Uuid`.
- Relasi memakai cascade di beberapa tempat sesuai kebutuhan MVP.
- Index ditambahkan untuk status, rubrik, edisi, dan pencarian submission.
- `SubmissionFile` unik per `(submissionId, version)`.
- `CatalogEntry` unik per `submissionId` dan `slug`.
- `PublisherProfile` memakai singleton `singleton`.

Migration:

- `apps/api/prisma/migrations/20261025000000_init/migration.sql`
- Migration sudah dibuat dan berhasil diterapkan.
- `prisma migrate deploy` dipakai di container API saat start.

Seed:

- Membuat admin dan user demo dengan password Better Auth.
- Membuat profil penerbit.
- Membuat panduan `GENERAL`, `SASTRA`, dan `PUISI`.
- Idempoten; aman dijalankan ulang.

Migrasi data lama:

- Script: `apps/api/scripts/migrate-legacy.ts`.
- Command: `corepack pnpm migrate:legacy`.
- Environment: `LEGACY_DATABASE_URL` dan `DATABASE_URL`.
- Menyalin `Penutur`, `Edisi`, `Ilustrasi`, `Karya`, `Buku`, lalu relasi
  `_IlustrasiToKarya`.
- ID dan kolom lama dipertahankan.
- Saat diuji, database lama kosong sehingga jumlah baris yang tersalin 0.

## 12. Frontend

### 12.1 Autentikasi

Perubahan besar:

- NextAuth dihapus.
- `src/auth.ts`, `src/auth.config.ts`, dan route NextAuth dihapus.
- Login sekarang memakai email dan password Better Auth.
- Session dicek ke backend melalui `/api/auth/get-session`.
- `proxy.ts` melindungi `/admin`, `/akun`, `/notifikasi`, dan `/login`.
- `/admin` hanya untuk role `ADMIN`.
- User biasa diarahkan ke `/akun`.
- Logout memakai endpoint Better Auth lalu kembali ke `/login`.
- Layout admin mengecek session di server.

File baru:

- `frontend/src/lib/api.ts`
- `frontend/src/lib/client-api.ts`
- `frontend/src/lib/auth-client.ts`
- `frontend/src/lib/session.ts`
- `frontend/src/components/auth/LogoutButton.tsx`

### 12.2 Lapisan API frontend

- Server action memakai `apiFetch` yang meneruskan cookie dan header `Origin`.
- Client component memakai `clientApi` dengan `credentials: include`.
- Upload file memakai `uploadFile` dan `clientUpload` ke
  `/api/v1/files/upload`.
- URL backend diatur lewat `NEXT_PUBLIC_API_URL`, `API_URL`, dan
  `FRONTEND_ORIGIN`.
- Gambar lokal diizinkan di `next.config.ts`.

### 12.3 Actions yang dimigrasikan

Server action lama yang sebelumnya memakai Prisma sekarang memanggil API:

- `actions/public.ts`
- `actions/dashboard.ts`
- `actions/kurasi.ts`
- `actions/karya.ts`
- `actions/buku.ts`
- `actions/edisi.ts`
- `actions/galeri.ts`
- `actions/penutur.ts`
- `actions/pengaturan.ts`

Perubahan perilaku:

- Upload cover, foto penutur, dan ilustrasi tidak lagi memakai Supabase.
- Auth user name di dashboard diambil dari session Better Auth.
- Response backend dipetakan agar bentuk data lama tetap kompatibel dengan
  halaman yang sudah ada.
- Semua mutasi admin tetap divalidasi ulang oleh backend, bukan hanya UI.

### 12.4 Halaman baru

Halaman penulis:

- `/akun`
- `/akun/naskah`
- `/akun/naskah/baru`
- `/akun/naskah/[id]`
- `/notifikasi`

Halaman publik:

- `/katalog`
- `/katalog/[slug]`

Halaman admin:

- `/admin/naskah`
- `/admin/naskah/[id]`
- `/admin/katalog`
- `/admin/notifikasi`
- `/admin/surel` sebagai alias ke notifikasi

Komponen baru:

- `components/akun/SubmissionActions.tsx`
- `components/admin/ReviewActions.tsx`
- `components/admin/CatalogEditor.tsx`

### 12.5 Halaman lama yang diperbarui

- `Navbar` mendapat tautan Katalog dan Akun.
- `AdminNav` mendapat Naskah Masuk, Katalog Terbit, dan Kotak Surel.
- `profil-penerbit` sekarang mengambil data dari API dengan fallback statis.
- `kirim-tulisan` mendapat tombol Kirim Naskah Online ke `/akun/naskah/baru`.
- `sitemap.ts` tidak lagi memakai Prisma; data diambil dari API konten.
- `api/ilustrasi` sekarang mengambil galeri dari backend.
- Form buku, penutur, galeri, edisi, kurasi, dan editor tulisan tetap memakai
  tampilan lama tetapi datanya dari API baru.

### 12.6 Dependency yang dibersihkan

Dihapus dari `frontend/package.json`:

- `next-auth`
- `@prisma/client`
- `prisma`
- `@prisma/adapter-pg`
- `pg`
- `bcryptjs`
- `@supabase/supabase-js`
- tipe dan tooling Prisma/pg/bcrypt yang tidak dipakai

Dihapus dari repo frontend:

- `frontend/prisma/`
- `frontend/prisma.config.ts`
- `frontend/src/lib/db.ts`
- `frontend/src/generated/`
- Route NextAuth

`postinstall: prisma generate` juga dihapus.

## 13. DevOps dan tooling

### 13.1 Docker Compose

Service:

- `postgres` 17 Alpine dengan health check.
- `redis` 7 Alpine dengan AOF dan health check.
- `minio` untuk object storage.
- `minio-init` untuk membuat bucket dan policy public.
- `mailpit` untuk SMTP dan UI email.
- `api` dengan health check dan `init: true`.
- `web` Next.js dengan health dependency ke API.

Perubahan penting:

- `restart: unless-stopped` untuk service jangka panjang.
- Volume bernama untuk Postgres, Redis, dan MinIO.
- API menunggu Postgres/Redis sehat, MinIO siap, dan `minio-init` selesai.
- Web menunggu API sehat.
- Port: Web `3000`, API `4000`, Postgres `5432`, Redis `6379`,
  MinIO `9000/9001`, Mailpit `1025/8025`.
- Image MinIO diganti ke `bitnamilegacy/minio:latest` karena image resmi tidak
  bisa di-pull lagi.
- Data MinIO disimpan di `/bitnami/minio/data`.
- `minio-init` memakai `mc` yang tersedia di image tersebut.

### 13.2 Dockerfile

API:

- Multi-stage `node:24-alpine`.
- pnpm install dengan lockfile.
- Prisma generate saat build.
- `prisma migrate deploy` saat container start.
- Seed hanya jika `RUN_SEED=true`.
- Start dari `dist/main.js`.

Web:

- Multi-stage `node:24-alpine`.
- Dependency stage memakai `npm install --no-audit --no-fund` karena lockfile
  yang dibuat di Windows tidak lengkap untuk Linux.
- Build Next.js standalone.
- Start dengan `next start` pada port 3000.

### 13.3 Script stack

`scripts/stack.mjs` menyediakan:

- `stack:up`: siapkan env, generate secret, build, start, tunggu health.
- `stack:down`: hentikan container.
- `stack:reset`: hapus container dan volume lalu start ulang.
- `stack:logs`: tail log service.
- `stack:health`: cek `/health`.
- `stack:doctor`: cek Node, pnpm, Docker, Compose, env, dan port.
- `stack:seed`: jalankan seed di container.
- `stack:postman`: jalankan Newman dengan delay 4 detik.

Script juga:

- Menyalin `.env.example` jika `.env` belum ada.
- Menambahkan key yang hilang tanpa menimpa nilai yang ada.
- Mengganti `BETTER_AUTH_SECRET` placeholder dengan secret acak.
- Menampilkan URL dan kredensial setelah stack siap.

### 13.4 Smoke test

`scripts/smoke.mjs` menjalankan 44 pengecekan end-to-end:

- Endpoint publik.
- Origin guard.
- Login admin dan user.
- Session dan role.
- Create user oleh admin.
- `emailVerified=true`.
- Endpoint admin destruktif ditolak.
- Admin tidak bisa membuat submission.
- Draft, update draft, submit.
- Notifikasi admin.
- Siklus reviewer.
- Revisi dan resubmit.
- Approval dan katalog publik.
- RBAC user.
- Mark notification read.
- Health.

Default target: `http://127.0.0.1:4000`.

Override:

```bash
SMOKE_BASE=http://127.0.0.1:3010 corepack pnpm smoke
```

Smoke test membuat data uji di database.

### 13.5 Instalasi WSL2 dan Docker Engine

Script yang ditambahkan:

- `scripts/setup-wsl.ps1`
- `scripts/setup-wsl-docker.sh`

Fungsi:

- Install Ubuntu di WSL2 lewat PowerShell Administrator.
- Mengaktifkan systemd di `/etc/wsl.conf`.
- Install Docker Engine, CLI, containerd, buildx, dan Compose plugin dari repo
  resmi Docker.
- Install Node 24 dan corepack.
- Menjalankan verifikasi `hello-world`, Compose, Node, dan pnpm.
- Menambahkan user ke grup `docker`.

Pendekatan ini tidak memerlukan Docker Desktop.

### 13.6 Root project

Perubahan root:

- `package.json` mendapat script `dev:api`, `stack:*`, `smoke`, `db:*`,
  `migrate:legacy`, dan `frontend:*`.
- `newman` ditambahkan sebagai devDependency.
- `engines.node` menjadi `>=20.19`.
- `turbo.json` menambahkan environment backend.
- `.gitignore` menambahkan `.env`, `.env.*`, `apps/api/src/generated/`,
  `.data/`, `.tools/`, dan `*.tsbuildinfo`.
- `.dockerignore` ditambahkan.
- `README.md` root ditulis ulang dari boilerplate menjadi dokumentasi Serkap.

## 14. Dokumentasi

Dokumen yang ditambahkan:

- `docs/betterauth.md`
- `docs/delivery-plan.md`
- `docs/runbook.md`
- `docs/security-review.md`

Dokumen yang diperbarui:

- `docs/prd.md`
- `docs/erd.md`
- `docs/api-contract.md`
- `apps/api/README.md`
- `README.md`

Isi penting dokumentasi:

- Kontrak endpoint, error format, RBAC, dan ownership.
- State machine dan aturan note.
- Persyaratan Origin/CSRF.
- Pembatasan permission admin.
- Perilaku emailVerified.
- Validasi magic bytes upload.
- Lifecycle reviewer.
- Konflik `409`.
- Endpoint konten legacy.
- Runbook operasional dan troubleshooting.
- Temuan keamanan dan backlog produksi.

## 15. Postman

Koleksi: `postman/Serkap-API.postman_collection.json`.

Perubahan:

- Base URL default `http://localhost:4000`.
- Origin default `http://localhost:3000`.
- Pre-request script menambahkan `Origin` ke semua request.
- Total 35 request.
- Ada pengecekan `emailVerified=true`.
- Ada pengecekan remove-user harus `403`.
- Fixture upload: `postman/fixtures/naskah.pdf`.
- Delay 4 detik diperlukan karena rate limit sign-in Better Auth.

Command:

```bash
corepack pnpm stack:postman
```

## 16. Pengerasan keamanan

Yang diterapkan:

- Guard Origin/Referer global untuk semua unsafe method di `/api/v1`.
- Request dengan Bearer token dikecualikan dari guard Origin.
- Route `/api/auth` tetap memakai pemeriksaan Better Auth.
- Fail-fast untuk `BETTER_AUTH_SECRET` yang kosong atau placeholder.
- Permission admin diminimalkan.
- `emailVerified=true` untuk user yang dibuat admin.
- Validasi magic bytes pada upload.
- Mapping error Multer ke `413` atau `400`.
- Optimistic concurrency untuk update draft, resubmit, dan status.
- Reviewer dikosongkan saat keluar dari `IN_REVIEW`.
- `currentReviewerId` tidak tertinggal.
- CORS credentials hanya untuk trusted origins.
- Helmet aktif.
- Log request ID dan redaksi data sensitif.
- Rate limit global dan rate limit Better Auth.

Risiko yang masih dicatat:

- Bucket MinIO saat ini public; manuscript belum memakai presigned URL.
- Belum ada virus/malware scanning.
- Belum ada forgot/reset password.
- Belum ada audit login dan aksi admin.
- Rate limit Better Auth masih memory-based, belum Redis.
- HTTPS, cookie `Secure`, dan reverse proxy produksi belum dikonfigurasi.
- ID legacy non-UUID perlu normalisasi jika database lama berisi data nyata.

## 17. Verifikasi yang sudah dilakukan

Backend:

- `check-types`: lulus.
- `lint`: lulus.
- `test`: 3 suite, 14 test lulus.
- `build`: lulus.
- Migration dan seed berhasil pada PostgreSQL lokal.
- Smoke test end-to-end: 44 check lulus.

Frontend:

- `npm install`: berhasil.
- `npm run build`: berhasil.
- Build menghasilkan halaman publik, akun, katalog, notifikasi, admin, sitemap,
  dan login.
- Runtime halaman utama, rubrik, penutur, katalog, dan login merespons `200`.
- `/admin` mengarahkan ke login saat belum punya session.

Docker:

- Compose config valid.
- Stack berhasil build dan start.
- Enam service berjalan: API, Web, Postgres, Redis, MinIO, Mailpit.
- `/health` mengembalikan `status: ok` dengan database, Redis, dan storage `up`.
- Web dan login merespons `200`.
- Swagger merespons `200`.
- Email berhasil masuk Mailpit.
- Upload PDF ke MinIO berhasil dan file bisa diakses.

Catatan pengujian:

- Smoke test menambahkan data uji ke database.
- Data uji bisa dibersihkan dengan `corepack pnpm stack:reset`, tetapi perintah
  itu juga menghapus volume database, Redis, dan MinIO.

## 18. Cara menjalankan

Dari WSL Ubuntu:

```bash
cd /mnt/d/WEBSITE/penerbitan-sarkap/penerbitan-sastraserkap
corepack pnpm stack:up
```

Tunggu sampai muncul:

```text
Serkap backend siap.
Health: ok
```

URL:

| Layanan | URL |
| --- | --- |
| Web | `http://localhost:3000` |
| API | `http://localhost:4000` |
| Health | `http://localhost:4000/health` |
| Swagger | `http://localhost:4000/api/docs` |
| Mailpit | `http://localhost:8025` |
| MinIO Console | `http://localhost:9001` |

Perintah harian:

```bash
corepack pnpm stack:health
corepack pnpm stack:logs
corepack pnpm stack:down
corepack pnpm stack:reset
corepack pnpm stack:seed
corepack pnpm stack:postman
corepack pnpm stack:doctor
corepack pnpm smoke
```

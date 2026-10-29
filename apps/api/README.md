# Serkap API

Backend NestJS untuk platform penerbitan sastra & puisi. Semua endpoint resource berada di `/api/v1`, sedangkan autentikasi Better Auth berada di `/api/auth`.

## Stack

- NestJS 11 (REST)
- Better Auth + Admin Plugin
- PostgreSQL + Prisma 7
- Redis + BullMQ (email queue)
- MinIO / S3-compatible storage
- Nodemailer + Mailpit (development)
- Swagger di `/api/docs`

## Menjalankan secara lokal

Prasyarat: Node.js 20+, pnpm (via Corepack), Docker.

```bash
corepack enable
corepack pnpm install
corepack pnpm stack:up
```

Untuk mode hot reload, pakai layanan Docker lalu jalankan API lokal:

```bash
corepack pnpm db:up
corepack pnpm db:migrate
corepack pnpm seed
corepack pnpm dev:api
```

API berjalan di `http://localhost:4000`.

- Health check: `http://localhost:4000/health`
- Swagger: `http://localhost:4000/api/docs`
- Mailpit UI: `http://localhost:8025`
- MinIO console: `http://localhost:9001`

Untuk development, `.env.example` sudah berisi kredensial default yang cocok dengan `docker-compose.yml`.

## Menjalankan full Docker

```bash
cp apps/api/.env.example apps/api/.env
docker compose up -d --build
```

Container API otomatis menjalankan migrasi dan seed karena `RUN_SEED=true` pada `docker-compose.yml`.

## Seed & akun awal

```bash
corepack pnpm --filter api seed
```

Seed membuat:

- Admin: `admin@serkap.local` / `Admin123!`
- Demo user: `penulis@serkap.local` / `Penulis123!` (jika `SEED_DEMO_USER_*` diisi)
- Publisher profile singleton
- Contoh upload guide untuk `GENERAL`, `SASTRA`, `PUISI`

Ubah kredensial melalui variabel `ADMIN_*` dan `SEED_DEMO_USER_*` di `.env`. Seed bersifat idempotent dan akan memperbarui password akun yang sudah ada.

Registrasi publik ditutup (`disableSignUp: true`). User baru hanya bisa dibuat admin melalui endpoint Better Auth `POST /api/auth/admin/create-user`.

## Testing dengan Postman

1. Import `postman/Serkap-API.postman_collection.json`.
2. Pastikan collection variable `baseUrl` = `http://localhost:4000`.
3. Jalankan seed terlebih dahulu.
4. Jalankan Collection Runner dari atas ke bawah. Collection menggunakan cookie session Better Auth, jadi urutan request penting.
5. Collection menambahkan `Origin: {{webOrigin}}` otomatis; origin harus ada di `TRUSTED_ORIGINS`.
6. Untuk request upload file, pilih manual `postman/fixtures/naskah.pdf` jika path relatif tidak ter-resolve.
7. Sign-in dibatasi rate limit Better Auth; saat memakai Newman gunakan `--delay-request 4000`.

Alur yang diuji: login admin → create user (email verified) → cek remove-user 403 → CMS → upload file → login user → draft → submit → review → revisi → resubmit → approve → katalog publik → notifikasi.

Smoke test otomatis (tanpa Postman, mutasi data seed):

```bash
corepack pnpm smoke
# jika API tidak di port 3000:
SMOKE_BASE=http://127.0.0.1:3010 corepack pnpm smoke
```

## Perintah penting

```bash
corepack pnpm --filter api prisma:generate
corepack pnpm --filter api prisma:migrate
corepack pnpm --filter api prisma:deploy
corepack pnpm --filter api seed
corepack pnpm --filter api check-types
corepack pnpm --filter api lint
corepack pnpm --filter api test
corepack pnpm --filter api build
```

## Catatan desain

- Role menggunakan nilai `ADMIN` dan `USER` agar konsisten dengan dokumen. Custom access control Better Auth dikonfigurasi untuk mendukung nilai uppercase.
- `authorBio` disimpan sebagai snapshot pada `Submission` (`penName`, `authorBio`, `authorPhone`).
- File aktif adalah `SubmissionFile` dengan `version` terbesar; tidak ada field `currentFileId`.
- Auto-publish terjadi saat status berubah ke `APPROVED`: backend membuat `CatalogEntry` dengan slug unik dan `isPublished = true`.
- Setiap perubahan status menulis `SubmissionStatusHistory` dan membuat notifikasi in-app + job email.
- Mutasi `/api/v1/*` memerlukan Origin/Referer trusted atau Bearer token.
- ADMIN hanya boleh create/list/get/set-role user; endpoint destruktif ditolak.
- Perubahan status dan draft memakai guard optimistik; konflik mengembalikan 409.
- Email dikirim asynchronous melalui BullMQ. Di development, email masuk ke Mailpit.
- Jika ingin menjalankan API tanpa Redis, set `MAIL_QUEUE_ENABLED=false`. Notifikasi in-app tetap dibuat, hanya job email yang dilewati. Pada Docker Compose nilainya selalu `true`.

# Serkap Platform

Backend platform penerbitan sastra & puisi. Implementasi utama berada di
`apps/api` (NestJS modular monolith), dengan PostgreSQL, Redis, MinIO, dan
Mailpit sebagai layanan Docker.

Satu frontend di `apps/web` (Next.js): situs publik di `/`, dashboard admin dan
penulis di `/dashboard`, serta CMS konten situs di `/dashboard/konten` (khusus
`ADMIN`). Semua data dan transaksi lewat API di `apps/api`.

## Fitur MVP

- Better Auth email/password, session cookie, role `ADMIN`/`USER`.
- Public signup dimatikan; user hanya dibuat oleh admin.
- Submission draft, submit, review, revisi, resubmit, approve/reject.
- Audit history untuk setiap perubahan status.
- Auto-publish katalog saat submission `APPROVED`.
- Notifikasi in-app + email async (BullMQ/Redis + SMTP).
- Katalog publik, profil penerbit, panduan upload.
- Upload file ke S3-compatible/MinIO (maks. 20 MB).
- Origin/CSRF guard, rate limit, validasi file, dan error format konsisten.

## Prasyarat

- Node.js >= 20.19
- corepack + pnpm 9
- Docker Engine + Compose v2 (Docker Desktop opsional)

Cek:

```bash
node -v
corepack pnpm -v
docker version
docker compose version
```

### Tanpa Docker Desktop (WSL2 + Docker Engine)

1. Buka **PowerShell sebagai Administrator**, lalu jalankan:

```powershell
.\scripts\setup-wsl.ps1
```

2. Reboot, buka Ubuntu dari Start Menu, lalu buat user Linux.
3. Dari Ubuntu WSL:

```bash
cd /mnt/d/WEBSITE/penerbitan-sarkap/penerbitan-sastraserkap
bash scripts/setup-wsl-docker.sh
```

Jika script meminta restart WSL, jalankan `wsl --shutdown` dari PowerShell,
buka Ubuntu lagi, lalu ulangi script. Setelah selesai, tutup dan buka ulang
terminal Ubuntu agar grup `docker` aktif.

Docker Desktop tetap didukung jika sudah terpasang: aktifkan backend WSL2 dan
integrasi distro Ubuntu.

## Quick start

```bash
corepack pnpm install
corepack pnpm stack:up
```

`stack:up` akan:

1. Membuat `apps/api/.env` dari `.env.example` bila belum ada.
2. Mengisi key yang hilang dan mengganti secret placeholder dengan nilai acak.
3. Build + start Postgres, Redis, MinIO, Mailpit, API, dan Web Next.js.
4. Menjalankan migrasi dan seed.
5. Menunggu `/health` sampai `status=ok`.

Cek status kapan saja:

```bash
corepack pnpm stack:health
corepack pnpm stack:doctor
```

## URL

| Layanan | URL |
| --- | --- |
| Web | http://localhost:3000 |
| API | http://localhost:4000 |
| Health | http://localhost:4000/health |
| Swagger | http://localhost:4000/api/docs |
| Mailpit | http://localhost:8025 |
| MinIO Console | http://localhost:9001 |

Akun seed:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@serkap.local` | `Admin123!` |
| User | `penulis@serkap.local` | `Penulis123!` |

Kredensial MinIO default: `serkap` / `serkap-secret`.

## Perintah

```bash
corepack pnpm stack:up        # build + start + tunggu health
corepack pnpm stack:down      # stop container, volume tetap
corepack pnpm stack:reset     # hapus container + volume, start ulang
corepack pnpm stack:logs      # tail log API
corepack pnpm stack:logs api  # tail log service lain
corepack pnpm stack:health    # cek /health
corepack pnpm stack:doctor    # cek Docker, env, port
corepack pnpm stack:seed      # seed idempoten di container API
corepack pnpm stack:postman   # Newman, delay 4 detik
corepack pnpm smoke           # smoke test end-to-end (mutasi data seed)
corepack pnpm migrate:legacy  # migrasi konten dari DB sastra_serkap
```

Smoke test memakai `http://127.0.0.1:4000` secara default. Jika API berjalan di
port lain:

```bash
SMOKE_BASE=http://127.0.0.1:3010 corepack pnpm smoke
```

Frontend lokal (port 3001):

```bash
corepack pnpm dev:web
```

Mode development backend dengan hot reload:

```bash
corepack pnpm db:up
corepack pnpm db:migrate
corepack pnpm seed
corepack pnpm dev:api
```

Pastikan `apps/api/.env` memakai host `localhost`, bukan nama service Docker.
Untuk menjalankan tanpa Redis, set `MAIL_QUEUE_ENABLED=false` (notifikasi in-app
tetap berjalan, email dilewati).

## Postman

Koleksi: `postman/Serkap-API.postman_collection.json`.

```bash
corepack pnpm stack:postman
```

Atau impor ke Postman dan jalankan folder secara berurutan. Semua request mutasi
memerlukan `Origin` yang ada di `TRUSTED_ORIGINS` (default
`http://localhost:3000`); koleksi menambahkannya otomatis. Sign-in dibatasi
Better Auth, jadi beri jeda saat menjalankan koleksi berurutan.

## Struktur

```text
apps/api                 NestJS API, Prisma schema, migration, seed
frontend                 Next.js UI (Better Auth + API client)
apps/api/src/auth        Better Auth + RBAC
apps/api/src/modules     submissions, catalog, files, notifications, mail, CMS
apps/api/prisma          schema + migration
docs                     PRD, ERD, API contract, runbook, security review
postman                  koleksi end-to-end
scripts/stack.mjs        orkestrasi Docker/env/health/Postman
docker-compose.yml       Postgres, Redis, MinIO, Mailpit, API
```

## Dokumentasi

- `docs/prd.md` — produk, role, state machine, FR/NFR
- `docs/api-contract.md` — kontrak endpoint, error, RBAC
- `docs/erd.md` — model data
- `docs/betterauth.md` — konfigurasi Better Auth
- `docs/delivery-plan.md` — backlog, acceptance criteria, ADR
- `docs/security-review.md` — checklist OWASP dan temuan
- `docs/runbook.md` — operasi, backup, rollback, troubleshooting

## Troubleshooting

| Gejala | Solusi |
| --- | --- |
| `ECONNREFUSED :4000` | `corepack pnpm stack:logs`, tunggu health |
| `port 3000 already allocated` | Docker web memakai 3000; hentikan frontend dev server lokal sebelum `stack:up` |
| `port 5432 already allocated` | Hentikan service PostgreSQL lokal, atau ubah port Compose dan `DATABASE_URL` |
| `Docker belum tersedia` | Install Docker Desktop/WSL2, buka terminal baru |
| `BETTER_AUTH_SECRET ... placeholder` | Jalankan `stack:up` atau isi secret acak |
| 403 `Origin is not allowed` | Tambahkan origin FE ke `TRUSTED_ORIGINS`, restart API |
| 429 saat Postman | Rate limit auth; pakai delay 4 detik |
| Upload 500 | Cek MinIO dan `minio-init` |
| Email tidak masuk | Cek Mailpit, Redis, `MAIL_QUEUE_ENABLED` |
| Prisma Studio error | Bug Prisma 7 di Windows; pakai DBeaver/pgAdmin/psql |

## Batasan iterasi ini

- Frontend sudah terintegrasi; legacy content (`Karya`, `Edisi`, `Penutur`, `Buku`, `Ilustrasi`) kini dilayani API yang sama.
- Bucket manuscript saat ini public agar URL file bisa langsung dipakai.
  Untuk produksi, gunakan private bucket + presigned URL.
- Reset password, email verification flow, auth audit log, dan rate-limit
  berbasis Redis masih backlog (lihat `docs/delivery-plan.md`).

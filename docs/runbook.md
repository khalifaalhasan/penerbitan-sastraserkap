# Serkap Platform Runbook

## 1. Prasyarat

- Node.js >= 20.19 dan corepack/pnpm.
- Docker Desktop dengan backend WSL2 (Windows) atau Docker Engine + Compose v2.
- Port bebas: 3000 (web), 4000 (API), 5432, 6379, 9000, 9001, 1025, 8025.

Cek cepat:

```bash
node -v
corepack pnpm -v
docker version
docker compose version
```

## 2. Start satu perintah

```bash
corepack pnpm install
corepack pnpm stack:up
```

`stack:up` akan:

1. Menyalin `apps/api/.env.example` menjadi `apps/api/.env` bila belum ada.
2. Mengisi key yang hilang tanpa menimpa nilai yang sudah ada.
3. Mengganti `BETTER_AUTH_SECRET` placeholder dengan secret acak.
4. Menjalankan `docker compose --env-file apps/api/.env up -d --build`.
5. Menunggu `/health` sampai status `ok`.
6. Menampilkan URL dan kredensial seed.

Jika Docker belum terpasang, script akan berhenti dengan instruksi instalasi.

## 3. URL dan kredensial

| Layanan | URL |
| --- | --- |
| Web | http://localhost:3000 |
| API | http://localhost:4000 |
| Health | http://localhost:4000/health |
| Swagger | http://localhost:4000/api/docs |
| Mailpit | http://localhost:8025 |
| MinIO Console | http://localhost:9001 |
| PostgreSQL | localhost:5432 |
| Redis | localhost:6379 |

Kredensial default (dapat diubah di `apps/api/.env`):

- Admin: `admin@serkap.local` / `Admin123!`
- Demo user: `penulis@serkap.local` / `Penulis123!`
- MinIO: `serkap` / `serkap-secret`

## 4. Perintah harian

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

- `stack:reset` menghapus container **dan volume** (database, Redis, MinIO).
- `stack:seed` menjalankan seed idempoten di container API yang sedang hidup.
- `stack:postman` menjalankan Newman dengan delay 4 detik untuk rate limit auth.
- `smoke` menjalankan alur end-to-end dan **membuat data uji** di database.
  Default API `http://127.0.0.1:4000`; override dengan
  `SMOKE_BASE=http://127.0.0.1:3010 corepack pnpm smoke`.

Web berjalan di port 3000 dan API di 4000, sehingga tidak saling bentrok. Hentikan dev server frontend lokal sebelum `stack:up` karena Docker akan memakai port 3000.

## 5. Mode hybrid (tanpa build API)

Gunakan jika ingin hot reload NestJS:

```bash
corepack pnpm db:up
corepack pnpm db:migrate
corepack pnpm seed
corepack pnpm dev:api
```

Pastikan `apps/api/.env` memakai host `localhost`, bukan nama service Docker.
Untuk tanpa Redis: set `MAIL_QUEUE_ENABLED=false`.

## 6. Health dan troubleshooting

```bash
curl http://localhost:4000/health
```

Respons `status=degraded` berarti salah satu dari database, Redis, atau storage
tidak siap. Cek service:

```bash
docker compose --env-file apps/api/.env ps
docker compose --env-file apps/api/.env logs -f api
docker compose --env-file apps/api/.env logs -f postgres
```

Masalah umum:

| Gejala | Penyebab | Solusi |
| --- | --- | --- |
| `ECONNREFUSED :4000` | API belum hidup | `pnpm stack:logs`, tunggu health |
| `port 3000 already allocated` | Dev server frontend lokal berjalan | Hentikan dev server sebelum `stack:up` |
| `port 5432 already allocated` | PostgreSQL lokal berjalan | Hentikan service lokal, atau ubah port Compose + `DATABASE_URL` |
| 403 `Origin is not allowed` | Origin tidak ada di `TRUSTED_ORIGINS` | Tambahkan origin FE, restart API |
| 429 saat Postman | Rate limit sign-in | Gunakan `--delay-request 4000` |
| Upload 500 | MinIO belum siap | Cek `minio-init`, bucket `serkap` |
| Email tidak masuk | Redis/SMTP down | Cek Mailpit dan `MAIL_QUEUE_ENABLED` |
| Prisma Studio error | Bug Prisma 7 di Windows | Pakai DBeaver/pgAdmin/psql |
| Seed gagal | DB belum migrate | `pnpm db:migrate` lalu ulangi |
| Konten lama belum muncul | DB legacy belum dimigrasi | `LEGACY_DATABASE_URL=... pnpm migrate:legacy` |

## 7. Backup dan restore

Backup database:

```bash
docker compose --env-file apps/api/.env exec -T postgres \
  pg_dump -U serkap serkap > backup-serkap.sql
```

Restore:

```bash
docker compose --env-file apps/api/.env exec -T postgres \
  psql -U serkap serkap < backup-serkap.sql
```

Backup MinIO menggunakan `mc mirror` ke storage eksternal; volume Docker bukan
pengganti backup.

## 8. Rollback

1. Hentikan API: `docker compose --env-file apps/api/.env stop api`.
2. Deploy image/tag sebelumnya.
3. Jika migrasi tidak kompatibel, restore backup database.
4. Jalankan `prisma migrate deploy`, lalu start API.
5. Verifikasi `/health` dan alur login.

## 9. Produksi

- Set `NODE_ENV=production`, `RUN_SEED=false`, dan secret kuat.
- Gunakan HTTPS di reverse proxy; jangan expose Postgres/Redis/MinIO ke publik.
- Batasi `TRUSTED_ORIGINS` ke domain FE produksi.
- Aktifkan backup otomatis dan monitoring health/queue.
- Review `docs/security-review.md` sebelum go-live.

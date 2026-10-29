# Security Review - Serkap API

Review ini mencakup autentikasi, otorisasi, input validation, upload, secret,
dan deployment. Status: MVP hardening, bukan audit produksi penuh.

## 1. Checklist OWASP

| Area | Kontrol | Status |
| --- | --- | --- |
| Broken access control | RBAC + ownership scope di setiap endpoint submission/notification | Lulus |
| Broken access control | Admin permission diminimalkan | Lulus |
| CSRF | Origin/Referer allowlist pada unsafe method `/api/v1` | Lulus |
| Auth | Better Auth session cookie, public signup off | Lulus |
| Auth | Password minimal 8 karakter, rate limit Better Auth | Lulus |
| Injection | Prisma parameterized query; DTO whitelist + forbid unknown | Lulus |
| Input validation | `class-validator` untuk body/query; UUID pipe untuk ID | Lulus |
| File upload | MIME allowlist, ukuran 20 MB, magic-byte signature | Lulus |
| File upload | Nama file di storage memakai UUID, bukan input user | Lulus |
| Secrets | Fail-fast jika secret tidak ada/lemah; secret tidak di-log | Lulus |
| Error handling | Format konsisten; stack trace tidak dikirim ke client | Lulus |
| Logging | Request ID, redaction cookie/authorization | Lulus |
| Rate limit | Global 120/menit + Better Auth auth limit | Sebagian |
| Dependency | Lockfile, versi pinned, audit berkala | Perlu CI audit |
| Transport | HTTPS/HSTS di production | Perlu konfigurasi reverse proxy |
| Storage | Manuscript private/presigned URL | Belum |

## 2. Temuan dan mitigasi

### S-01 Origin/CSRF pada resource mutation

**Risiko:** Cookie session otomatis dikirim browser. Tanpa pemeriksaan origin,
situs lain dapat memicu `POST/PATCH/DELETE` ke API.

**Mitigasi:** `TrustedOriginGuard` global memeriksa `Origin` atau `Referer`
untuk semua unsafe method di `/api/v1`. Request dengan Bearer token dikecualikan
karena token tidak otomatis dikirim browser. Route `/api/auth/*` sudah memiliki
origin check dari Better Auth.

**Sisa risiko:** Klien non-browser harus mengirim `Origin` atau Bearer token.
Postman collection sudah menambahkan header `Origin` otomatis.

### S-02 Admin destructive endpoints

**Risiko:** Admin Plugin menyediakan `remove-user`, `ban-user`, `impersonate`.
`User -> Submission` memakai cascade, sehingga remove-user dapat menghapus
naskah, audit, dan katalog.

**Mitigasi:** Role ADMIN aplikasi hanya memiliki permission `user:create`,
`user:list`, `user:get`, `user:set-role`. Endpoint destruktif ditolak 403.

**Sisa risiko:** Jika suatu saat endpoint destruktif dibutuhkan, gunakan soft
delete/ban dan ubah FK menjadi `Restrict`, bukan cascade.

### S-03 Email admin-created user

**Risiko:** User buatan admin sebelumnya memiliki `emailVerified=false`,
bertentangan dengan contoh kontrak.

**Mitigasi:** Database hook Better Auth menetapkan `emailVerified=true` untuk
user baru. Public signup tetap mati, sehingga ini tidak membuka registrasi liar.

### S-04 Upload spoofing

**Risiko:** MIME dari browser dapat dipalsukan.

**Mitigasi:** Validasi magic bytes untuk PDF, DOC, DOCX, JPEG, PNG, WEBP
sebelum upload. Ekstensi file di storage memakai hasil `path.extname` dari nama
asli; nama objek memakai UUID.

**Sisa risiko:** Belum ada virus/malware scanning. Untuk produksi, tambahkan
ClamAV atau layanan scanning sebelum file diterbitkan.

### S-05 Public manuscript bucket

**Risiko:** Bucket MinIO saat ini mengizinkan anonymous download untuk seluruh
objek. URL manuscript memakai UUID acak, tetapi siapa pun yang memiliki URL dapat
membaca file.

**Status:** Diterima untuk MVP lokal, dicatat sebagai backlog `FUTURE-02`.
**Rekomendasi produksi:** Pisahkan bucket public (cover/logo) dan private
(manuscript), lalu gunakan presigned URL berumur pendek atau endpoint download
terautentikasi dengan pengecekan ownership.

### S-06 Rate limit multi-instance

**Risiko:** Better Auth rate limit default disimpan di memory; jika API
di-scale lebih dari satu replika, limit tidak konsisten.

**Mitigasi saat ini:** Satu instance API pada Docker Compose.
**Rekomendasi:** Gunakan Redis/secondary storage untuk rate limit sebelum
scale-out.

### S-07 Auth audit dan reset password

**Risiko:** Belum ada audit login/admin action dan belum ada forgot/reset
password.

**Status:** Backlog `FUTURE-01` dan `FUTURE-03`; bukan blocker MVP.

### S-08 Deployment transport

**Risiko:** Cookie `Secure` memerlukan HTTPS; konfigurasi reverse proxy belum
disertakan.

**Rekomendasi:** Terminasi TLS di reverse proxy/Portainer, set `BETTER_AUTH_URL`
ke URL HTTPS, dan pastikan `TRUSTED_ORIGINS` hanya berisi origin produksi.

## 3. Aturan operasional

- Jangan commit `apps/api/.env`; gunakan `.env.example` dan secret manager.
- Ganti `BETTER_AUTH_SECRET` sebelum deploy; script stack menghasilkan secret
  acak jika masih placeholder.
- Jangan set `RUN_SEED=true` di produksi setelah bootstrap pertama.
- Batasi akses Portainer/Docker socket; jangan expose database/Redis ke publik.
- Backup volume `postgres_data` dan `minio_data` secara berkala.
- Review dependency dengan `pnpm audit` di CI.

## 4. Verifikasi keamanan minimum

1. `POST /api/v1/submissions` tanpa Origin dari browser -> 403.
2. Request dengan Origin tidak dikenal -> 403.
3. User biasa memanggil endpoint admin -> 403.
4. User membuka submission milik orang lain -> 404.
5. File `.exe` dengan MIME `application/pdf` -> 400.
6. `PATCH status` ke `REJECTED` tanpa note -> 400.
7. Admin memanggil `POST /api/auth/admin/remove-user` -> 403.

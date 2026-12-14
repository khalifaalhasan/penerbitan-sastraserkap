# TODO List — Frontend Dashboard Sastra Serkap

> **Scope:** Frontend (FE) Dashboard Sastra Serkap  
> **Tujuan dokumen:** Mencatat progres implementasi FE, kesiapan integrasi API, pekerjaan tersisa, serta dependensi yang perlu dikoordinasikan dengan Project Manager (PM) dan Backend Developer (BE).

---

## 1. Status Legend

| Status | Keterangan |
|---|---|
| `DONE` | Pekerjaan selesai berdasarkan implementasi atau hasil verifikasi yang tersedia. |
| `IN_PROGRESS` | Pekerjaan sedang dikerjakan. |
| `READY` | Persiapan FE tersedia dan siap dilanjutkan ketika dependensi terpenuhi. |
| `BLOCKED` | Pekerjaan belum dapat dilanjutkan karena ada dependensi atau keputusan yang belum tersedia. |
| `VERIFY` | Implementasi perlu diperiksa atau diuji kembali. |
| `BACKLOG` | Pekerjaan belum dimulai. |
| `CANCELLED` | Pekerjaan dibatalkan berdasarkan keputusan proyek. |

**Catatan:** `READY` berarti siap untuk dilanjutkan, bukan berarti integrasi atau fitur sudah berfungsi menggunakan backend sesungguhnya.

---

## 2. Completed — Frontend Implementation

### 2.1. Struktur dan Arsitektur FE

- [x] `DONE` — Memisahkan kode berdasarkan tanggung jawab melalui folder seperti `features/`, `components/`, `services/`, `contexts/`, `constants/`, dan `utils/`.
- [x] `DONE` — Menjaga file halaman agar berfokus pada penyusunan dan pemanggilan komponen.
- [x] `DONE` — Mengatur redirect halaman `/` menuju `/login`.
- [x] `DONE` — Menyiapkan struktur service dan tipe data untuk mendukung integrasi berikutnya.

### 2.2. Login dan Navigasi

- [x] `DONE` — Membuat halaman `/login` dengan input email dan password.
- [x] `DONE` — Menyediakan tombol pergantian persona untuk kebutuhan pengujian UI.
- [x] `DONE` — Membuat sidebar dan navbar dashboard.
- [x] `DONE` — Menyediakan navigasi antarmodul dashboard.

**Batasan saat ini:**
- Login masih berupa UI dan belum terhubung ke autentikasi backend.
- Pergantian persona merupakan mekanisme pengujian FE, bukan bukti autentikasi atau otorisasi yang sesungguhnya.
- Tidak ada asumsi penggunaan endpoint `/auth/magic-link`.
- Mekanisme login akan mengikuti konfigurasi Better Auth yang disepakati bersama BE.

### 2.3. Dashboard

- [x] `DONE` — Membuat empat kartu metrik dashboard.
- [x] `DONE` — Membuat tabel naskah terbaru.
- [x] `DONE` — Menampilkan informasi atau peringatan pada dashboard.

**Batasan saat ini:** Data yang ditampilkan masih menggunakan data dummy atau simulasi pada sisi FE.

### 2.4. Daftar Naskah

- [x] `DONE` — Membuat halaman `/dashboard/submissions`.
- [x] `DONE` — Menambahkan pencarian.
- [x] `DONE` — Menambahkan filter dan pagination.
- [x] `DONE` — Menyediakan penyaringan kepemilikan naskah pada sisi klien.

**Batasan saat ini:** Penyaringan di sisi klien bukan pengganti validasi kepemilikan dan otorisasi di backend.

### 2.5. Detail dan Review Naskah

- [x] `DONE` — Membuat halaman `/dashboard/submissions/[id]`.
- [x] `DONE` — Menyediakan UI untuk melihat detail naskah dan melakukan review.
- [x] `DONE` — Menyediakan aksi perubahan status simulasi: `IN_REVIEW`, `APPROVED`, `ACTION_REQUIRED`, dan `REJECTED`.
- [x] `DONE` — Menyediakan timeline audit pada UI.
- [x] `DONE` — Menyediakan modal keputusan review.
- [x] `DONE` — Menyediakan simulasi proses auto-publish.

**Batasan saat ini:** Perubahan status, timeline audit, dan auto-publish belum boleh dianggap sebagai proses backend yang benar-benar berjalan.

### 2.6. Formulir Pengajuan Naskah

- [x] `DONE` — Membuat halaman `/dashboard/submissions/new`.
- [x] `DONE` — Menyediakan field formulir dinamis.
- [x] `DONE` — Menambahkan validasi sisi klien.
- [x] `DONE` — Menyediakan simulasi unggah berkas.
- [x] `DONE` — Menyediakan aksi simpan draft dan submit.

**Batasan saat ini:** Penyimpanan dan unggah berkas belum terhubung ke API serta penyimpanan berkas sebenarnya.

### 2.7. Katalog

- [x] `DONE` — Membuat halaman `/dashboard/katalog`.
- [x] `DONE` — Menyediakan kartu katalog dan pencarian.
- [x] `DONE` — Menyediakan simulasi publikasi otomatis ke `localStorage`.

**Batasan saat ini:** Katalog belum mengambil data dari sumber backend yang sebenarnya.

---

## 3. Frontend Integration Preparation

Bagian ini mencatat persiapan FE untuk integrasi. **Persiapan integrasi berbeda dari integrasi API yang sudah berjalan.**

- [x] `DONE` — Menyediakan file `api-client.ts`.
- [x] `DONE` — Menyediakan `.env.example`.
- [x] `DONE` — Menyediakan tipe data untuk kebutuhan FE.
- [x] `DONE` — Menandai titik integrasi menggunakan komentar `// Disini:`.
- [x] `DONE` — Menandai penggunaan data dummy menggunakan komentar `// Data Dummy:`.
- [ ] `VERIFY` — Memastikan semua titik integrasi dan data dummy yang tercatat masih sesuai dengan implementasi kode terbaru.
- [ ] `VERIFY` — Memastikan tipe data FE sesuai dengan kontrak API final.
- [ ] `BLOCKED` — Menghubungkan service FE ke endpoint aktual setelah kontrak dan endpoint BE tersedia.
- [ ] `BLOCKED` — Menyesuaikan penanganan respons dan error dengan format aktual dari backend.

### Catatan konfigurasi

Contoh variabel lingkungan yang tersedia:

`NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1`

Nilai tersebut merupakan konfigurasi contoh dan perlu disesuaikan dengan alamat server serta base path API yang disepakati.

---

## 4. Remaining FE Tasks

| ID | Tugas | Status | Catatan |
|---|---|---|---|
| FE-01 | Integrasi login FE dengan Better Auth | `IN_PROGRESS` | Service dan form terhubung ke endpoint Better Auth; pengujian live menunggu stack backend aktif dengan akun admin yang di-seed. |
| FE-02 | Mengubah submission service dari `localStorage` menjadi pemanggilan API asinkron | `READY` | Service telah dimigrasikan penuh ke endpoint async `/submissions`; penanganan loading, error, pagination, dan filter live telah siap. |
| FE-03 | Mengganti simulasi unggah berkas dengan integrasi upload sebenarnya | `READY` | Terhubung ke endpoint `POST /files/upload` (multipart/form-data) dengan batas 20 MB; menunggu service backend/storage aktif. |
| FE-04 | Notifikasi UI & Resend Email | `READY` | Service `notification-service.ts` terhubung ke `GET /notifications` & `PATCH /notifications/:id/read`; UI resend email diisolasi via `TODO(API CREATE)`. |
| FE-05 | Menonaktifkan persona switcher | `DONE` | Persona switcher dan mock toggler telah dihapus dari Login, Navbar, dan Sidebar. |
| FE-06 | Speaker Directory (Daftar Penutur) | `ON HOLD` | Ditangguhkan (ON HOLD) sesuai arahan kebutuhan. |

### FE-01 — Integrasi Login

- [ ] Memastikan pola login yang digunakan sesuai konfigurasi Better Auth aktual.
- [ ] Menyiapkan pemanggilan client autentikasi berdasarkan dokumentasi dan kontrak yang disepakati.
- [ ] Menangani status loading, error login, dan kondisi sesi pada UI.
- [ ] Menguji redirect setelah login berhasil.
- [ ] Memastikan FE tidak menganggap persona switcher sebagai autentikasi sesungguhnya.

**Dependensi BE:** konfigurasi Better Auth, mekanisme sesi, dan integrasi autentikasi yang tersedia pada lingkungan pengembangan.

### FE-02 — Integrasi Data Naskah

- [ ] Mengubah pemanggilan data dummy menjadi service API asinkron.
- [ ] Menangani loading, empty state, error, dan keberhasilan pengambilan data.
- [ ] Menyesuaikan pencarian, filter, dan pagination dengan dukungan endpoint aktual.
- [ ] Menyesuaikan tampilan detail dan review dengan respons API final.

**Dependensi BE:** endpoint naskah, skema request/response, aturan akses data, serta mekanisme perubahan status.

### FE-03 — Unggah Berkas

- [ ] Menghubungkan komponen unggah dengan endpoint yang disepakati.
- [ ] Menyesuaikan format request, termasuk `multipart/form-data` jika memang digunakan.
- [ ] Menangani progres, kegagalan, dan hasil unggah.
- [ ] Memastikan batas ukuran dan tipe berkas mengikuti aturan sistem.

**Dependensi BE:** endpoint upload, validasi berkas, dan mekanisme penyimpanan.

### FE-04 — Notifikasi UI

- [ ] Membuat dialog atau popover notifikasi.
- [ ] Menyediakan kondisi kosong dan tampilan daftar notifikasi.
- [ ] Menyiapkan struktur service agar dapat dihubungkan ke API apabila endpoint tersedia.

**Catatan:** UI notifikasi dapat dikerjakan sebagai pekerjaan FE tersendiri. Pengambilan notifikasi aktual tetap menunggu kontrak backend.

### FE-05 — Persona Switcher

- [ ] Memastikan persona switcher hanya digunakan untuk kebutuhan pengembangan atau pengujian.
- [ ] Menonaktifkan atau menghilangkannya pada lingkungan produksi sesuai pola konfigurasi proyek.
- [ ] Memastikan akses halaman tidak bergantung pada persona switcher.

---

## 5. Backend Dependencies — Di Luar Scope Implementasi FE

Daftar berikut merupakan dependensi dan koordinasi yang perlu dibahas dengan PM dan BE, bukan daftar pekerjaan implementasi backend yang menjadi tanggung jawab FE.

- [ ] `BLOCKED` — Ketersediaan konfigurasi Better Auth dan mekanisme sesi.
- [ ] `BLOCKED` — Keputusan kebijakan registrasi yang hanya diizinkan untuk Admin, dengan penegakan otorisasi di backend.
- [ ] `BLOCKED` — Kontrak endpoint untuk daftar, detail, pembuatan, dan perubahan naskah.
- [ ] `BLOCKED` — Kontrak perubahan status, timeline audit, dan auto-publish.
- [ ] `BLOCKED` — Kontrak upload dan penyimpanan berkas.
- [ ] `BLOCKED` — Kontrak data katalog.
- [ ] `BLOCKED` — Kontrak pengambilan notifikasi jika fitur tersebut menggunakan backend.
- [ ] `BLOCKED` — Format respons error, aturan akses, dan skema respons final.

**Batas tanggung jawab:** FE menyiapkan client, service, tipe data, dan UI integrasi. Implementasi endpoint, validasi server, autentikasi, otorisasi, database, serta penyimpanan merupakan tanggung jawab BE.

Kebijakan registrasi Admin-only tidak boleh hanya mengandalkan penyembunyian tombol atau validasi pada FE.

---

## 6. Aturan Data dan Integrasi

- Data pada `localStorage`, mock service, dan simulasi interaksi harus diperlakukan sebagai data dummy.
- Komentar `// Data Dummy:` menunjukkan bagian yang masih menggunakan simulasi atau data lokal.
- Komentar `// Disini:` menunjukkan titik yang perlu diperiksa saat integrasi.
- Komentar tersebut merupakan penanda kerja, bukan bukti bahwa integrasi telah selesai.
- Sebelum menghapus data dummy, pastikan endpoint dan kontrak API terkait telah tersedia.
- Pertahankan desain, struktur halaman, dan interaksi UI yang sudah ada saat mengganti sumber data.
- Hindari refactor besar yang tidak diperlukan untuk integrasi.
- Jangan membuat atau mengubah implementasi backend sebagai bagian dari pekerjaan FE.

---

## 7. Verification Checklist

Dokumen audit sebelumnya mencatat hasil berikut pada 29 Oktober 2026. Hasil ini merupakan catatan dari audit tersebut dan perlu dijalankan kembali jika ada perubahan kode setelah tanggal tersebut.

- [x] `DONE` — `pnpm --filter web check-types` tercatat PASS.
- [x] `DONE` — `pnpm --filter web lint` tercatat PASS.
- [x] `DONE` — `pnpm --filter web build` tercatat PASS.
- [x] `DONE` — Pemeriksaan route `/login` dan `/dashboard` pada server lokal tercatat memberikan HTTP 200.
- [x] `DONE` — Pemeriksaan visual melalui browser tercatat PASS.
- [x] `DONE` — Pencarian penanda `// Disini:` dan `// Data Dummy:` tercatat menghasilkan 26 dan 23 kemunculan.

**Catatan verifikasi:**
- Hasil di atas tidak otomatis membuktikan semua interaksi bebas bug.
- HTTP 200 tidak membuktikan autentikasi dan API backend sudah terintegrasi.
- Jumlah komentar dapat berubah seiring perubahan kode.
- Jalankan kembali pemeriksaan sebelum melaporkan status terbaru kepada PM.

---

## 8. Progress Summary untuk Project Manager

### Sudah dikerjakan

- UI utama dashboard FE dan halaman pendukung.
- Komponen navigasi, tabel, formulir, katalog, dan review.
- Interaksi dasar untuk pencarian, filter, pagination, validasi, dan simulasi alur naskah.
- Struktur service dan tipe data sebagai fondasi integrasi.
- Penandaan titik penggunaan data dummy dan titik integrasi.

### Belum selesai

- Login aktual melalui konfigurasi Better Auth.
- Pengambilan dan pengubahan data naskah melalui API.
- Upload berkas aktual.
- Pengambilan data katalog aktual.
- Integrasi notifikasi dengan backend jika diperlukan.
- Pengujian end-to-end setelah lingkungan BE tersedia.

### Ringkasan status

| Area | Status |
|---|---|
| UI halaman utama FE | `DONE` berdasarkan audit sebelumnya |
| Interaksi sisi klien | `DONE` untuk interaksi yang sudah diimplementasikan |
| Persiapan titik integrasi | `DONE` (klien API terpusat & konfigurasi environment selesai) |
| Integrasi API aktual (Submissions, Catalog, Dashboard) | `READY` (service & kontainer siap terhubung ke backend aktif) |
| Autentikasi & Session Better Auth | `IN_PROGRESS` (service, guard middleware, & form siap; menunggu verifikasi stack BE) |
| Initial ADMIN Provisioning | `READY` (mekanisme `pnpm seed` dan kredensial default teridentifikasi pada backend) |
| Direktori Penutur (Speaker Directory) | `ON_HOLD` sesuai keputusan proyek |
| Pengujian end-to-end FE + BE | `BACKLOG` sampai stack server backend aktif |

**Tidak menggunakan persentase 100% untuk seluruh UI, interaksi, atau persiapan API**, karena angka tersebut dapat disalahartikan sebagai semua fitur sudah tervalidasi dan terintegrasi. Status di atas menjelaskan cakupan pekerjaan secara lebih spesifik.

---

## 9. Prioritas Berikutnya

1. **Verifikasi dokumen dan kode terkini:** pastikan path, nama file, penanda integrasi, dan hasil pemeriksaan masih akurat.
2. **Koordinasi dengan PM dan BE:** sepakati kontrak API, konfigurasi Better Auth, dan format respons.
3. **Lanjutkan pekerjaan FE yang tidak bergantung pada BE:** UI notifikasi dan penonaktifan persona switcher di production.
4. **Lakukan integrasi bertahap:** mulai dari autentikasi, lalu data naskah, upload, katalog, dan notifikasi.
5. **Jalankan regresi test:** pastikan integrasi tidak mengubah desain dan interaksi UI yang sudah ada.

---

## 10. Catatan untuk Presentasi Progres

Saat menjelaskan pekerjaan kepada PM, gunakan pemisahan berikut:

- **Implemented:** fitur UI dan interaksi yang sudah dibuat.
- **Integration-ready:** struktur service, tipe data, dan penanda yang telah disiapkan untuk integrasi.
- **Pending dependency:** pekerjaan yang menunggu endpoint, kontrak API, atau konfigurasi BE.
- **Verified:** pekerjaan yang telah diuji dengan hasil pemeriksaan yang dapat ditunjukkan.

Pemisahan ini membantu menunjukkan progres FE secara akurat tanpa menyamakan UI berbasis dummy dengan fitur yang sudah terhubung ke backend.

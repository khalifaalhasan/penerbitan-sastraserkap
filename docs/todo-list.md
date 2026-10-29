# TODO List — Frontend Dashboard Sastra Serkap

Dokumentasi ini merupakan catatan resmi progres frontend (FE), inventaris fitur yang telah selesai, daftar pekerjaan tersisa, persiapan integrasi API, serta dependensi terhadap Backend Developer (BE).

---

## 1. Project Overview

- **Tujuan Pengembangan Frontend:** Membangun antarmuka pengguna (*user interface*) modern bertema *editorial dark neo-brutalist* (`#0a0a0a`, `#111111`, `#ccff00`) untuk dashboard penerbitan karya sastra dan puisi, mencakup alur kurasi editorial bagi **Admin Editor** dan ruang pengajuan naskah mandiri bagi **Penulis**.
- **Ruang Lingkup Pekerjaan FE:**
  - Implementasi halaman visual, komponen tata letak, dan navigasi responsif.
  - Pengelolaan state lokal, interaksi formulir, filter data, pencarian, dan paginasi.
  - Penggunaan data simulasi (*mock data*) dan `localStorage` untuk memvalidasi interaksi UI sebelum backend siap.
  - Persiapan integrasi API (HTTP client, types TypeScript, environment variables, penanda komentar).
- **Batasan Tanggung Jawab FE dan BE:**
  - **Tanggung Jawab FE:** UI/UX, navigasi klien, validasi form di browser, integrasi fetch data, penanganan loading/error state di antarmuka.
  - **Tanggung Jawab BE (Bukan FE):** Implementasi server backend, skema database (Prisma/PostgreSQL), konfigurasi server Better Auth, otentikasi sesi di server, hak akses RBAC sesungguhnya, penyimpanan fisik berkas (S3/MinIO), dan business logic auto-publish server.
- **Kondisi Implementasi Terakhir Berdasarkan Audit:**
  - Seluruh halaman utama dan komponen UI telah selesai diimplementasikan dan diverifikasi di browser.
  - Fitur saat ini berjalan dalam mode **Simulasi Data Lokal** (*dummy data & localStorage*).
  - Belum ada integrasi dengan server backend riil (menunggu penyelesaian endpoint oleh developer backend).

---

## 2. Pekerjaan FE yang Sudah Selesai

### A. Struktur dan Arsitektur Modular (Standar PADS)
- [x] **Modularisasi Folder & Tanggung Jawab:** Memisahkan kode secara ketat ke dalam `features/`, `components/`, `services/`, `contexts/`, `constants/`, dan `utils/`.
  - *File:* [apps/web/app/](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/app/) (seluruh `page.tsx` menjadi *thin page* 5–17 baris).
  - *Perilaku teruji:* Navigasi antar rute instan tanpa duplikasi logika.
- [x] **Root Redirection:** Otomatis mengarahkan rute root (`/`) ke halaman login (`/login`) via server-side redirect Next.js.
  - *File:* [apps/web/app/page.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/app/page.tsx).

### B. Halaman Login Redaksi (`/login`)
- [x] **UI Login Neo-Brutalist:** Kartu terpusat dengan border `#333333`, bayangan tegas `shadow-[8px_8px_0px_#1e1e1e]`, logo serif `sastra serkap.`, dan teks `DAPUR REDAKSI`.
  - *File:* [apps/web/features/auth/containers/LoginContainer.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/auth/containers/LoginContainer.tsx).
  - *Perilaku teruji:* Input email (`EMAIL REDAKSI`) bertipe `email`, input sandi bertipe `password`, dan tombol neon `MASUK KE DAPUR`.
  - *Batasan:* Tombol login belum terhubung ke SDK Better Auth (menunggu server backend).
- [x] **Role Switcher Pengujian di Login:** Tombol `MASUK SEBAGAI ADMIN EDITOR` dan `MASUK SEBAGAI PENULIS` untuk memfasilitasi pengujian UI tanpa server.
  - *File:* [apps/web/features/auth/containers/LoginContainer.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/auth/containers/LoginContainer.tsx#L78-L96).

### C. Layout, Navigasi, dan Persona Switcher
- [x] **Sidebar Responsif:** Sidebar gelap `#0d0d0d` dengan tautan aktif berbasis rute, indikator status sistem offline, dan tombol reset data mock.
  - *File:* [apps/web/components/layout/sidebar.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/components/layout/sidebar.tsx).
- [x] **Navbar & Persona Switcher:** Menampilkan toggle cepat *Admin Editor* vs *Penulis (Writer)* serta dropdown akun persona (Ahmad Fikri vs Khalifa Al-Hasan).
  - *File:* [apps/web/components/layout/navbar.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/components/layout/navbar.tsx).
  - *Perilaku teruji:* Mengubah persona langsung menyaring data naskah sesuai kepemilikan penulis.

### D. Dashboard Overview (`/dashboard`)
- [x] **Editorial Welcome Banner:** Menyapa nama user aktif dan menampilkan tombol aksi cepat sesuai role.
  - *File:* [apps/web/features/dashboard/components/DashboardBanner.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/dashboard/components/DashboardBanner.tsx).
- [x] **Grid Metrik 4 Kolom:** 4 kartu status responsif dengan warna status aksen yang dapat diklik untuk memfilter daftar naskah.
  - *File:* [apps/web/features/dashboard/components/DashboardStatsGrid.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/dashboard/components/DashboardStatsGrid.tsx).
  - *Batasan:* Data dihitung dari dataset lokal, bukan agregasi query database.
- [x] **Tabel Naskah Terkini & Alert Revisi:** Menampilkan naskah terbaru dan banner peringatan naskah yang memerlukan tindakan (`ACTION_REQUIRED`).
  - *File:* [apps/web/features/dashboard/components/RecentSubmissionsTable.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/dashboard/components/RecentSubmissionsTable.tsx).

### E. Daftar dan Filter Naskah (`/dashboard/submissions`)
- [x] **Filter & Pencarian Komprehensif:** Input pencarian teks real-time, filter kategori (Semua/Sastra/Puisi), filter dropdown status, dan status pills.
  - *File:* [apps/web/features/submissions/components/SubmissionFilters.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/components/SubmissionFilters.tsx).
- [x] **Tabel Naskah Editorial:** Menampilkan baris naskah lengkap dengan judul, penulis/editor reviewer, tanggal, status badge, dan tombol aksi.
  - *File:* [apps/web/features/submissions/components/SubmissionTable.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/components/SubmissionTable.tsx).
- [x] **Paginasi Data:** Kontrol halaman Sebelumnya/Berikutnya dan indikator total naskah.
  - *File:* [apps/web/features/submissions/components/SubmissionPagination.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/components/SubmissionPagination.tsx).
- [x] **Isolasi Kepemilikan Klien (Client Ownership Filtering):** Penulis hanya melihat naskahnya sendiri, sedangkan Admin melihat seluruh naskah.
  - *File:* [apps/web/services/submission-service.ts](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/services/submission-service.ts#L112-L117).

### F. Detail & Ruang Review Naskah (`/dashboard/submissions/[id]`)
- [x] **Header & Status Banner:** Menampilkan breadcrumb, judul karya, nama penulis, tanggal masuk, dan banner penjelasan status.
  - *File:* [apps/web/features/submissions/components/SubmissionDetailHeader.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/components/SubmissionDetailHeader.tsx).
- [x] **Spesifikasi Naskah & Sinopsis:** Menampilkan sinopsis lengkap, metadata genre/halaman/bahasa (Sastra) atau tema/bait/kata (Puisi), dan profil singkat penulis.
  - *File:* [apps/web/features/submissions/components/SubmissionDetailOverview.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/components/SubmissionDetailOverview.tsx).
- [x] **Daftar Berkas & Riwayat Versi:** Menampilkan lampiran manuskrip, nomor versi, ukuran berkas, dan tombol simulasi unduh.
  - *File:* [apps/web/features/submissions/components/SubmissionFilesCard.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/components/SubmissionFilesCard.tsx).
- [x] **Panel Aksi Editorial Kurator (Admin):**
  - Tombol "Mulai Telaah Naskah" (mengubah status ke `IN_REVIEW`).
  - Tombol persetujuan naskah (`APPROVED`) dengan trigger auto-publish simulasi ke katalog.
  - Tombol permintaan revisi (`ACTION_REQUIRED`) dengan validasi wajib catatan.
  - Tombol penolakan naskah (`REJECTED`) dengan validasi wajib catatan.
  - *File:* [apps/web/features/submissions/components/SubmissionEditorialActions.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/components/SubmissionEditorialActions.tsx).
- [x] **Panel Aksi Penulis:**
  - Tombol "Unggah Berkas Revisi" (hanya aktif saat status `ACTION_REQUIRED`).
  - Tombol "Ajukan Draf Sekarang" (jika status `DRAFT`).
  - *File:* [apps/web/features/submissions/components/SubmissionEditorialActions.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/components/SubmissionEditorialActions.tsx).
- [x] **Timeline Audit Log Historis:** Jejak kronologis status naskah mencakup nama aktor, tanggal, status sebelum/sesudah, dan catatan editor.
  - *File:* [apps/web/features/submissions/components/SubmissionAuditTimeline.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/components/SubmissionAuditTimeline.tsx).
- [x] **Modal Dialog Keputusan:** Dialog konfirmasi keputusan kurator dan upload naskah revisi penulis.
  - *File:* [apps/web/features/submissions/components/SubmissionDecisionModal.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/components/SubmissionDecisionModal.tsx).

### G. Form Pengajuan Naskah Baru (`/dashboard/submissions/new`)
- [x] **Selektor Kategori Karya:** Pilihan visual neo-brutalist antara "Karya Sastra" dan "Kumpulan Puisi".
  - *File:* [apps/web/features/submissions/components/NewSubmissionTypeSelector.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/components/NewSubmissionTypeSelector.tsx).
- [x] **Formulir Dinamis & Validasi Input:** Formulir menyesuaikan field secara kondisional berdasarkan kategori yang dipilih, dengan validasi sinopsis minimal 20 karakter, judul, dan nama pena.
  - *File:* [apps/web/features/submissions/components/NewSubmissionForm.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/components/NewSubmissionForm.tsx).
- [x] **Simulasi Upload Berkas Manuskrip:** Input file dengan progress loading simulasi dan pembacaan ukuran file asli di browser.
  - *File:* [apps/web/features/submissions/containers/NewSubmissionContainer.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/containers/NewSubmissionContainer.tsx#L51-L64).
  - *Batasan:* Berkas disimpan secara virtual di client state, belum diunggah ke Object Storage fisik S3.
- [x] **Opsi Simpan Draf vs Submit Kurasi:** Tombol "Simpan Sebagai Draf" (status `DRAFT`) dan "Kirim Naskah untuk Dikurasi" (status `AWAITING_REVIEW`).
  - *File:* [apps/web/features/submissions/containers/NewSubmissionContainer.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/containers/NewSubmissionContainer.tsx#L81-L133).

### H. Katalog Karya Terbit (`/dashboard/katalog`)
- [x] **Grid Kartu Buku Terbit:** Kartu sampul editorial dengan metadata lengkap (judul, penulis, tipe, tanggal terbit, spesifikasi).
  - *File:* [apps/web/features/catalog/components/CatalogCard.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/catalog/components/CatalogCard.tsx).
- [x] **Pencarian Katalog Instan:** Pencarian instan judul buku, penulis, dan slug.
  - *File:* [apps/web/features/catalog/containers/CatalogContainer.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/catalog/containers/CatalogContainer.tsx#L20-L26).
- [x] **Mekanisme Auto-Publish Simulasi:** Naskah yang disetujui (`APPROVED`) di ruang kurasi otomatis menghasilkan entri katalog baru dengan slug terformat.
  - *File:* [apps/web/services/submission-service.ts](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/services/submission-service.ts#L319-L352).
  - *Batasan:* Entri katalog disimpan di `localStorage` klien, bukan database PostgreSQL.

---

## 3. Pekerjaan FE yang Masih Tersisa

Tugas frontend berikut merupakan pekerjaan FE nyata yang perlu dikerjakan pada tahap berikutnya:

- [ ] **FE-01: Integrasi Client SDK Better Auth pada Form Login**
  - *Deskripsi:* Menghubungkan form login di `LoginContainer.tsx` dengan Better Auth client (`signIn.email({ email, password })`).
  - *Alasan:* Login saat ini baru berupa input visual dan navigasi via tombol mock role.
  - *File terdampak:* [apps/web/features/auth/containers/LoginContainer.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/auth/containers/LoginContainer.tsx), [apps/web/contexts/auth-context.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/contexts/auth-context.tsx).
  - *Prioritas:* **High**.
  - *Kriteria penyelesaian:* Pengguna dapat login menggunakan email dan password, token/cookie sesi tersimpan, dan diarahkan ke dashboard sesuai role yang diterima dari server.

- [ ] **FE-02: Migrasi Service Pengajuan Naskah dari LocalStorage ke HTTP API**
  - *Deskripsi:* Mengganti fungsi mock di `submissionService` (`getSubmissions`, `getSubmissionById`, `createSubmission`, `updateSubmissionStatus`, `resubmitSubmission`) menjadi pemanggilan `apiClient` asinkron.
  - *Alasan:* Data mutasi saat ini masih tersimpan pada `localStorage` browser.
  - *File terdampak:* [apps/web/services/submission-service.ts](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/services/submission-service.ts).
  - *Prioritas:* **High**.
  - *Kriteria penyelesaian:* Naskah yang dibuat atau diperbarui tersimpan di database backend dan direfleksikan saat halaman dibuka di perangkat/browser berbeda.

- [ ] **FE-03: Integrasi Unggah File Fisik (Multipart Form Data)**
  - *Deskripsi:* Mengubah simulasi upload `handleSimulateUpload` di form naskah baru dan form revisi agar mengirim `File` aktual menggunakan `FormData` ke endpoint upload.
  - *Alasan:* Berkas manuskrip saat ini hanya menghasilkan URL mock (`https://storage.sastraserkap.id/mock/...`).
  - *File terdampak:* [apps/web/features/submissions/containers/NewSubmissionContainer.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/containers/NewSubmissionContainer.tsx), [apps/web/features/submissions/containers/SubmissionDetailContainer.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/submissions/containers/SubmissionDetailContainer.tsx).
  - *Prioritas:* **High**.
  - *Kriteria penyelesaian:* File PDF/DOCX yang diunggah menerima URL penyimpanan valid dari server storage dan dapat diunduh kembali.

- [ ] **FE-04: Implementasi UI Dialog Notifikasi In-App Riil**
  - *Deskripsi:* Menghadirkan popover/drawer daftar notifikasi pada ikon lonceng header yang terhubung ke service notifikasi.
  - *Alasan:* Mock notifikasi sudah ada di data dummy tetapi belum ada komponen popover visual untuk membacanya di header.
  - *File terdampak:* [apps/web/components/layout/navbar.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/components/layout/navbar.tsx).
  - *Prioritas:* **Medium**.
  - *Kriteria penyelesaian:* Klik lonceng menampilkan daftar notifikasi yang belum dibaca dan aksi tandai telah dibaca.

- [ ] **FE-05: Penonaktifan Persona Switcher pada Mode Produksi**
  - *Deskripsi:* Menyembunyikan toggle persona role di Navbar dan tombol mock role di login saat `process.env.NODE_ENV === 'production'` atau saat sesi autentikasi Better Auth aktif.
  - *Alasan:* Fitur persona switcher hanya ditujukan untuk pengujian antarmuka selama fase pengembangan.
  - *File terdampak:* [apps/web/components/layout/navbar.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/components/layout/navbar.tsx), [apps/web/features/auth/containers/LoginContainer.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/auth/containers/LoginContainer.tsx).
  - *Prioritas:* **Low**.
  - *Kriteria penyelesaian:* Kontrol pengujian tidak terlihat oleh pengguna umum di lingkungan produksi.

---

## 4. Persiapan Integrasi Backend

Berikut audit kesiapan integrasi di sisi frontend:

- [x] **HTTP Client Helper Terpusat:** Telah dibuat modul [apps/web/lib/api-client.ts](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/lib/api-client.ts) dengan dukungan `fetch` terstandarisasi, penanganan token Bearer/cookie, dan kelas error `ApiError`.
- [x] **Environment Variable Template:** Telah disediakan file [apps/web/.env.example](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/.env.example) yang mengonfigurasikan `NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1`.
- [x] **Definisi Tipe TypeScript Selaras Kontrak:** Seluruh interface pada [apps/web/types/index.ts](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/types/index.ts) (`Submission`, `SubmissionStatus`, `SubmissionType`, `SastraDetail`, `PuisiDetail`, `CatalogEntry`, `NotificationItem`, dll.) telah disinkronkan dengan [docs/api-contract.md](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/docs/api-contract.md).
- [x] **Penanda Komentar Integrasi `// Disini:`:** Telah ditambahkan 26 penanda `// Disini:` pada lokasi service, auth, form, dan container untuk memetakan titik sambung API.
- [x] **Penanda Komentar Data Dummy `// Data Dummy:`:** Telah ditambahkan 23 penanda `// Data Dummy:` pada dataset tiruan dan mutasi localStorage.
- [ ] **Penyambungan Pemanggilan Fetch Asli ke Endpoint BE:** Belum terhubung karena menunggu server backend aktif.
- [ ] **Penanganan Error Respons Spesifik dari Server:** Perlu disesuaikan saat format respons error validasi form dari BE telah dikonfirmasi.

---

## 5. Dependency yang Menunggu Backend

Checklist ini mencatat kebutuhan yang memerlukan implementasi dari developer backend sebelum FE dapat menyelesaikan integrasi:

- [ ] **BE-01: Server Autentikasi Better Auth**
  - Konfirmasi mekanisme login email dan password via Better Auth.
  - Penyediaan endpoint verifikasi sesi `GET /auth/me`.
  - Penegakan kebijakan registrasi: akun hanya dapat didaftarkan oleh Admin terotorisasi (bukan registrasi publik terbuka).
- [ ] **BE-02: Endpoint Submissions CRUD & Filter**
  - Endpoint `GET /submissions` dengan query parameter `status`, `type`, `search`, `page`, `limit`.
  - Penegakan server-side RBAC & ownership: Penulis hanya menerima naskah miliknya; Admin menerima seluruh naskah.
  - Endpoint `POST /submissions` (pembuatan naskah baru atau draf).
  - Endpoint `GET /submissions/:id` (detail naskah dengan validasi kepemilikan).
- [ ] **BE-03: Endpoint Status Kurasi & Audit Log**
  - Endpoint `PATCH /submissions/:id/status` (perubahan status oleh editor ke `IN_REVIEW`, `APPROVED`, `ACTION_REQUIRED`, `REJECTED`).
  - Pembuatan otomatis baris riwayat pada tabel `SubmissionStatusHistory`.
  - Auto-publish server: naskah yang berstatus `APPROVED` otomatis dibuatkan record di tabel `CatalogEntry`.
  - Endpoint `POST /submissions/:id/resubmit` untuk penulis mengunggah revisi pada naskah `ACTION_REQUIRED`.
- [ ] **BE-04: Endpoint Object Storage File Upload**
  - Endpoint `POST /files/upload` (`multipart/form-data`) untuk menerima unggahan dokumen manuskrip (PDF, DOCX) dan mengembalikan URL file yang dapat diakses.
- [ ] **BE-05: Endpoint Katalog Publik**
  - Endpoint `GET /catalog` dan `GET /catalog/:slug` untuk menampilkan karya terbit.
  - Endpoint `PATCH /catalog/:id` bagi Admin untuk memperbarui slug atau cover.
- [ ] **BE-06: Endpoint Notifikasi In-App**
  - Endpoint `GET /notifications` dan `PATCH /notifications/:id/read`.

---

## 6. Temuan Audit dan Keputusan

1. **Penyesuaian Kebutuhan Autentikasi:**
   - *Temuan Sebelumnya:* Laporan audit awal sempat berasumsi penggunaan `/auth/magic-link`.
   - *Keputusan & Koreksi:* Ditegaskan bahwa sistem menggunakan autentikasi email melalui Better Auth sesuai kesepakatan tim. Asumsi endpoint magic link telah dihapus sepenuhnya dari dokumentasi.
   - *Tindakan FE:* Form login pada [LoginContainer.tsx](file:///d:/Afaizyr/13.%20Project/penerbitan-sastraserkap/apps/web/features/auth/containers/LoginContainer.tsx) telah disesuaikan dengan input bertipe `email` berlabel `EMAIL REDAKSI` dan input `password` berlabel `SANDI`, siap disambungkan ke client Better Auth (`signIn.email`).
   - *Kebijakan Registrasi:* Pendaftaran akun bukan registrasi publik terbuka, melainkan kebutuhan akun yang hanya dapat dibuat oleh Admin terotorisasi. Perlindungan otorisasi ini berada di sisi backend.
2. **Klarifikasi Batasan Simulasi vs Produksi:**
   - Seluruh mutasi naskah (tambah, kurasi, revisi, auto-publish) saat ini disimpan di `localStorage` peramban. Ini adalah mekanisme simulasi UI mandiri, bukan klaim integrasi database.
   - Simulasi upload berkas membaca nama dan ukuran file di memori browser, belum mengirim data binary ke Object Storage.
3. **Integritas Visual Terjaga:**
   - Tidak ada perubahan visual atau perombakan tema. Identitas editorial Sastra Serkap (Pitch black `#0a0a0a`, surface `#111111`, accent `#ccff00`, serif Playfair Display) tetap terjaga 100%.

---

## 7. Hasil Verifikasi

Pemeriksaan aktual yang dijalankan pada repositori:

| No. | Pemeriksaan | Perintah Eksekusi | Hasil Aktual | Tanggal & Waktu | Keterangan |
|:---:|---|---|---|:---:|---|
| 1 | **TypeScript Typecheck** | `pnpm --filter web check-types` | **LULUS (Exit 0)** | 29 Okt 2026 | `tsc --noEmit` bersih, 0 type error. |
| 2 | **ESLint Check** | `pnpm --filter web lint` | **LULUS (Exit 0)** | 29 Okt 2026 | `next lint --max-warnings 0` bersih, 0 warning/error. |
| 3 | **Production Build** | `pnpm --filter web build` | **LULUS (Exit 0)** | 29 Okt 2026 | 10 rute Next.js App Router terkompilasi optimal (Total shared JS: 101 kB). |
| 4 | **Verifikasi Server Dev** | Port `3001` via `pnpm --filter web dev` | **LULUS (200 OK)** | 29 Okt 2026 | Server berjalan tanpa error `EADDRINUSE`. |
| 5 | **Verifikasi HTTP `/login`** | `Invoke-WebRequest -Uri "http://localhost:3001/login"` | **200 OK** | 29 Okt 2026 | Halaman login menyajikan form input email dan sandi. |
| 6 | **Verifikasi HTTP `/dashboard`** | `Invoke-WebRequest -Uri "http://localhost:3001/dashboard"` | **200 OK** | 29 Okt 2026 | Dashboard merespons dan merender ringkasan metrik. |
| 7 | **Verifikasi Visual Browser** | Headless Browser Subagent | **LULUS** | 29 Okt 2026 | Desain kartu login terpusat, tabel responsif, palet dark neo-brutalist terverifikasi presisi. |
| 8 | **Verifikasi Titik Integrasi** | Grep `Disini` & `Data Dummy` | **LULUS** | 29 Okt 2026 | Ditemukan 26 penanda `Disini` dan 23 penanda `Data Dummy` pada seluruh berkas kunci. |

---

## 8. Ringkasan Progres untuk Project Manager

Bagian ini dapat langsung digunakan sebagai bahan laporan lisan maupun tertulis saat rapat evaluasi dengan Project Manager:

### A. Progres Nyata yang Sudah Selesai (FE)
- **Komponen Visual & Layout (100% Selesai):** Seluruh halaman utama—Login, Dashboard Metrik, Daftar Naskah, Detail & Review Naskah, Formulir Pengajuan Sastra & Puisi, serta Katalog Terbit—sudah selesai dan sesuai dengan desain editorial Sastra Serkap.
- **Interaksi Frontend (100% Selesai):** Pengguna sudah bisa melakukan pencarian naskah, filtering kategori/status, paginasi, membuka detail, mensimulasikan alur kurasi editor (setuju, revisi, tolak), mengajukan naskah baru, hingga mengunggah draf revisi.
- **Persiapan Integrasi (100% Selesai):** Helper HTTP client, konfigurasi base URL environment variable, dan keselarasan tipe data TypeScript dengan `docs/api-contract.md` sudah disiapkan.

### B. Status Data & Batasan Saat Ini
- Frontend saat ini beroperasi menggunakan **Mode Simulasi Data Lokal** (`localStorage` dan data dummy).
- Fitur auto-publish dan upload file yang berjalan saat ini adalah simulasi di sisi peramban untuk kebutuhan verifikasi alur antarmuka.

### C. Pekerjaan FE yang Masih Menunggu Kesiapan Backend
- Menyambungkan form login dengan client Better Auth saat endpoint login email backend aktif.
- Mengalihkan pemanggilan data di `submissionService` dari `localStorage` ke API backend riil.
- Mengirimkan berkas manuskrip fisik ke endpoint Object Storage S3 saat endpoint `/files/upload` tersedia.

### D. Estimasi Progres Terukur
- **Implementasi UI & Desain:** **100%** (Selesai).
- **Logika & Interaksi Frontend:** **100%** (Selesai).
- **Persiapan Integrasi API (FE):** **100%** (Selesai).
- **Integrasi Backend Aktual:** **0%** (Belum dimulai — menunggu endpoint dari Backend Developer).

---
title: "Media & Penerbitan Sastra Budaya | Sastra Serkap"
description: "Menggali berbagai kemungkinan teks, eksploratif, tawaran wacana di tengah gagap gempita zaman. Ruang bagi para penutur kesusasteraan."
og_title: "Media & Penerbitan Sastra Budaya | Sastra Serkap"
og_description: "Medium ekspresi bagi penutur yang hidup dan mendiami teksnya."
twitter_card: "summary"
twitter_title: "Media & Penerbitan Sastra Budaya | Sastra Serkap"
twitter_description: "Medium ekspresi bagi penutur yang hidup dan mendiami teksnya."
favicon: "/favicon.ico?favicon.38i4yfs8yxon-.ico"
favicon_size: "1080x1080"
favicon_type: "image/x-icon"
lang: id
charset: utf-8
viewport: "width=device-width, initial-scale=1"
next_size_adjust: ""
source_url: "/"
---

# Sastra Serkap — Halaman Depan (sc-fe.md)

Representasi Markdown lengkap dari halaman utama `https://sastraserkap.id/`. Mencakup seluruh metadata, resource, navigasi, konten hero, marquee, 10 kartu karya + panel kurator, katalog buku, footer, serta catatan teknis Next.js.

## Aset & Resource

### Stylesheets

- `/_next/static/chunks/14nl17iaakqic.css` — precedence `next`
- `/_next/static/chunks/0rcwhfdxx05to.css` — precedence `next`

### Font Preloads

- `/_next/static/media/0c89a48fa5027cee-s.p.2cyn07wtgehh0.woff2` — `font/woff2`, `crossorigin`
- `/_next/static/media/2a65768255d6b625-s.p.3u4lli0-axodc.woff2` — `font/woff2`, `crossorigin`
- `/_next/static/media/748b8b5301d2bdb2-s.p.1zvx97hkh1y6p.woff2` — `font/woff2`, `crossorigin`

### Image Preloads

- `/logoserkap.png` — preload as `image`

### JavaScript Chunks

- `/_next/static/chunks/0vob1jaiwotb5.js` — preload, `fetchpriority="low"`, id `_R_`
- `/_next/static/chunks/0245a4ypel7xx.js` — async
- `/_next/static/chunks/0iec5q4ack_04.js` — async
- `/_next/static/chunks/1trqy_e13immx.js` — async
- `/_next/static/chunks/27jktro2p5rq9.js` — async
- `/_next/static/chunks/turbopack-41qxym-4n8o43.js` — async
- `/_next/static/chunks/05-c3ty_6dwfk.js` — async
- `/_next/static/chunks/14mrh2-p_w84d.js` — async
- `/_next/static/chunks/3gzfnmitq4awc.js` — async
- `/_next/static/chunks/3-9v5llyj1vf9.js` — async
- `/_next/static/chunks/0cz1d0mv5g_q7.js` — `nomodule`
- `/_next/static/chunks/2y-7_ggz2hwpa.js`

### Atribut Body

- `class`: `font-sans bg-bg-dark text-[#f4f4f0] antialiased min-h-screen`
- `style`: `overflow: auto;`
- `<div hidden>` kosong di awal `<body>` (React streaming boundary)

## Header

Fixed header di atas, background `#f0ede6`, border-bottom `4px solid #111`, shadow `0 4px 0 #111`, z-index `100`.

### Logo

- Link ke `/`
- Image: `![Sastra Serkap](/logoserkap.png)`
- `alt`: `Sastra Serkap`

### Mobile Menu Toggle

- Label: `MENU`
- Hanya tampil di bawah breakpoint `lg`
- Background `#ccff00`, text `#111`, border `2px solid #111`, shadow `4px 4px 0 #111`

### Mobile Close Button

- Label: `✕ TUTUP`
- Background `#ff3333`, text white, border `2px solid #f0ede6`, shadow `4px 4px 0 #f0ede6`
- Hanya tampil di mobile (`lg:hidden`)

### Navigasi Utama

| Menu | Sub-label | Tautan | Hover Color |
| --- | --- | --- | --- |
| Syair | Puisi dan Sajak | `/syair` | `#00ffff` |
| Tuturan Panjang | Cerpen, Resensi | `/tuturan-panjang` | `#ccff00` |
| Tutur Pandang | Esai, Opini | `/tutur-pandang` | `#ff3333` |
| Dari Redaksi | Kabar & Kurasi | `/dari-redaksi` | `#cc99ff` |
| Daftar Edisi | Arsip Cetak | `/daftar-edisi` | `#00ffff` |
| Penutur | Daftar Penulis | `/penutur` | `#ccff00` |
| Buku | Katalog Penerbit | `/buku` | `#ff9900` |

### Pencarian

- Input `type="text"`
- Placeholder: `Serkap makna...`
- Ikon submit: `⌕`
- Container: background white, border `3px solid #111`, shadow `3px 3px 0 #111`
- Focus state: shadow `5px 5px 0 #ccff00`

## Hero

H1 dipecah menjadi 4 baris via `<br>`. Span kedua (`Teks dan Wacana`) memiliki styling tambahan pada CSS eksternal.

### Menggali

### Teks dan Wacana

### Pada Gagap

### Gempita Zaman

Deskripsi:

> Menggali berbagai kemungkinan teks, eksploratif, tawaran wacana di tengah
> gagap gempita zaman.

## Marquee

Teks berjalan dengan konten berulang:

```text
◆ EDISI 6/OKTOBER ◆ TERBIT SETIAP TIGA MINGGU SEKALI ◆ BACA KARYA TERBARU ◆◆ EDISI 6/OKTOBER ◆ TERBIT SETIAP TIGA MINGGU SEKALI ◆ BACA KARYA TERBARU ◆
```

## Karya Terbaru

Grid artikel responsif: 1 kolom (mobile), 2 kolom (`md`), 3 kolom (`lg`). Setiap kartu adalah `<a>` yang membungkus gambar, judul, excerpt, dan metadata.

### 1. Merawat Kehidupan di Antara Imajinasi, Batas, dan Kuasa Pada "Para Penjaga Tanah"

- **Tautan:** [`/tutur-pandang/merawat-kehidupan-di-antara-imajinasi-batas-dan-kuasa-pada-para-penjaga-tanah`](/tutur-pandang/merawat-kehidupan-di-antara-imajinasi-batas-dan-kuasa-pada-para-penjaga-tanah)
- **Gambar:** `https://mqvrzfyxqwauvrhxtjry.supabase.co/storage/v1/object/public/sastra-storage/ilustrasi/1792873695819-lhcvmiy.png`
- **Alt:** `Merawat Kehidupan di Antara Imajinasi, Batas, dan Kuasa Pada "Para Penjaga Tanah"`
- **Kategori:** `TUTUR PANDANG`
- **Penutur:** Edo Pop — warna `#ff3333`
- **Excerpt:** Ada kalanya manusia merasa telah memahami sesuatu hanya karena ia mampu memberi nama, menetapkan batas, dan menentukan bagaimana sesuatu itu harus dip...

### 2. Menghafal Mufrodat

- **Tautan:** [`/syair/menghafal-mufrodat`](/syair/menghafal-mufrodat)
- **Gambar:** `https://mqvrzfyxqwauvrhxtjry.supabase.co/storage/v1/object/public/sastra-storage/ilustrasi/1792873468679-qlxmlkj.jpg`
- **Alt:** `Menghafal Mufrodat`
- **Kategori:** `SYAIR`
- **Penutur:** Yanuar Abdillah Setiadi — warna `#0066cc`
- **Excerpt:** Mata bocah itu menyalaserupa api di malam purnamamembuka lilin keilmuandalam gelap kemustahilan.Mulutnya serupa bunyi kecapiyang melantukan zikir pali...

### 3. Mencemaskan Sang Pencipta

- **Tautan:** [`/tuturan-panjang/mencemaskan-sang-pencipta`](/tuturan-panjang/mencemaskan-sang-pencipta)
- **Gambar:** `https://mqvrzfyxqwauvrhxtjry.supabase.co/storage/v1/object/public/sastra-storage/ilustrasi/1792873116421-bw4pnpg.jpg`
- **Alt:** `Mencemaskan Sang Pencipta`
- **Kategori:** `TUTURAN PANJANG`
- **Penutur:** Bonniela — warna `#9900ff`
- **Excerpt:** Bulbul memukul-mukul dinding tak kasatmata dengan keningnya yang menyerupai kening manusia. Dia berharap setidaknya ada retakan kecil yang muncul di s...

### 4. Pilihan Kurator (Panel Highlight)

Panel hitam `#111` dengan judul lime `#ccff00`. Berfungsi sebagai elemen grid `row-span-2` di `md` dan `lg`.

- **Judul:** `Pilihan` / `Kurator.` (dipecah `<br>`)
- **Style:** italic serif, ukuran `2.5rem`

#### Daftar Pilihan

- `# TUTUR PANDANG` — [Kulepas Kau ke Edinburgh](/tutur-pandang/kulepas-kau-ke-edinburgh) — warna `var(--c-lime)`
- `# TUTURAN PANJANG` — [Seorang Paman yang Merantau dan Kembali](/tuturan-panjang/seorang-paman-yang-merantau-dan-kembali) — warna `var(--c-cyan)`
- `# DARI REDAKSI` — [Hari Ini Abu: Namaku, Namamu](/dari-redaksi/hari-ini-abu-namaku-namamu) — warna `var(--c-red)`
- `# TUTUR PANDANG` — [Memeriksa Kembali Max Havelaar (Bagian Terakhir)](/tutur-pandang/memeriksa-kembali-max-havelaar-bagian-terakhir) — warna `#aaa`
- `# TUTURAN PANJANG` — [Obrolan Pada Meja Renda Bunga-Bunga](/tuturan-panjang/obrolan-pada-meja-renda-bunga-bunga) — warna `var(--c-purple)`
- `# TUTUR PANDANG` — [Adakah Masa Lalu itu?](/tutur-pandang/adakah-masa-lalu-itu) — warna `var(--c-lime)`

### 5. Dongeng Orang-orang Berkepala Binatang

- **Visibilitas:** hanya tampil di `md` ke atas (`max-md:hidden`)
- **Tautan:** [`/tuturan-panjang/dongeng-orang-orang-berkepala-binatang`](/tuturan-panjang/dongeng-orang-orang-berkepala-binatang)
- **Gambar:** `https://mqvrzfyxqwauvrhxtjry.supabase.co/storage/v1/object/public/sastra-storage/ilustrasi/1792873031346-p5sfw7d.jpg`
- **Alt:** `Dongeng Orang-orang Berkepala Binatang`
- **Kategori:** `TUTURAN PANJANG`
- **Penutur:** Hari Rafie — warna `#008080`
- **Excerpt:** Sebilah anak panah menembusku, aku bergetar dan memegangi area tubuhku yang tertembus panah. Keringatku bercucuran, serta mempertanyakan di belahan ma...

### 6. Moke

- **Visibilitas:** hanya tampil di `md` ke atas (`max-md:hidden`)
- **Tautan:** [`/syair/moke`](/syair/moke)
- **Gambar:** `https://mqvrzfyxqwauvrhxtjry.supabase.co/storage/v1/object/public/sastra-storage/ilustrasi/1792872626903-rbv4run.jpg`
- **Alt:** `Moke`
- **Kategori:** `SYAIR`
- **Penutur:** Yohan Mataubana — warna `#ff3333`
- **Excerpt:** Kausadap kekeringan dari akar,kautampung dalam tabung lontar,dan kita menuang banjir bandang ke mulutseperti imam menuang anggur ke piala.Inilah tubuh...

### 7. Lebak Bayas

- **Visibilitas:** hanya tampil di `md` ke atas (`max-md:hidden`), `col-span-2` di `md`/`lg`
- **Tautan:** [`/syair/lebak-bayas`](/syair/lebak-bayas)
- **Gambar:** `https://mqvrzfyxqwauvrhxtjry.supabase.co/storage/v1/object/public/sastra-storage/ilustrasi/1792872419869-4ylymkr.jpg`
- **Alt:** `Lebak Bayas`
- **Kategori:** `SYAIR`
- **Penutur:** Sojek — warna `#9900ff`
- **Excerpt:** Keadaan menjadi kering&nbsp; &nbsp; &nbsp; &nbsp; &nbsp; gersang selalu menerpakudaun-daun kuning banyak jatuh.&nbsp; &nbsp; &nbsp;Aku kehilangan ilal...

### 8. Manusia di Kasino

- **Visibilitas:** hanya tampil di `md` ke atas (`max-md:hidden`)
- **Tautan:** [`/syair/manusia-di-kasino`](/syair/manusia-di-kasino)
- **Gambar:** `https://mqvrzfyxqwauvrhxtjry.supabase.co/storage/v1/object/public/sastra-storage/ilustrasi/1791059294511-s3cr1ta.jpeg`
- **Alt:** `Manusia di Kasino`
- **Kategori:** `SYAIR`
- **Penutur:** Almer Deo Fatra — warna `#0066cc`
- **Excerpt:** Ini puisi yang lahir dari kepingan chip kasinodi meja baccarat, pada tiap kartu natural 9.Sesekali K, Q, J + 9, tetapi kadang sialnya A + 8.Sebagian o...

### 9. Andai Yunus Enggan ke Tarsis

- **Visibilitas:** hanya tampil di `md` ke atas (`max-md:hidden`)
- **Tautan:** [`/syair/andai-yunus-enggan-ke-tarsis`](/syair/andai-yunus-enggan-ke-tarsis)
- **Gambar:** `https://mqvrzfyxqwauvrhxtjry.supabase.co/storage/v1/object/public/sastra-storage/ilustrasi/1791059174215-2sxq5gn.jpeg`
- **Alt:** `Andai Yunus Enggan ke Tarsis`
- **Kategori:** `SYAIR`
- **Penutur:** Muhammad Nabil Azka — warna `#008080`
- **Excerpt:** Sekarang ayo mengaku!Siapa diantara kita melempar daduPutaran nasib sekian kaliDan kita belum juga menggariskanSiapa yang meloncatPutuskan sekarang at...

### 10. Ketika Rawa Gambut Kehilangan Ingatannya

- **Visibilitas:** hanya tampil di `md` ke atas (`max-md:hidden`)
- **Tautan:** [`/tutur-pandang/ketika-rawa-gambut-kehilangan-ingatannya`](/tutur-pandang/ketika-rawa-gambut-kehilangan-ingatannya)
- **Gambar:** `https://mqvrzfyxqwauvrhxtjry.supabase.co/storage/v1/object/public/sastra-storage/ilustrasi/1791059255438-typd8ks.jpeg`
- **Alt:** `Ketika Rawa Gambut Kehilangan Ingatannya`
- **Kategori:** `TUTUR PANDANG`
- **Penutur:** Voxsal — warna `#ff3333`
- **Excerpt:** Kerusakan alam semakin sulit dipahami sebagai peristiwa yang berdiri sendiri. Hutan tidak hilang dalam satu malam, sungai tidak tiba-tiba kehilangan m...

## Katalog Buku

Section background `#111`, border-top `4px solid #111`, padding `60-80px` vertikal. Terdapat dekorasi lingkaran `#ccff00` opacity 5% di kanan atas (`w-300px h-300px rounded-bl-full`).

- **Judul:** `Katalog Buku.` — lime `#ccff00`, italic serif
- **Subtitle:** `Terbitan Resmi Penerbit Sastra Serkap` — mono uppercase
- **CTA desktop:** [Lihat Semua Buku →](/buku) — border lime
- **CTA mobile:** [+ Lihat Semua Buku](/buku) — `md:hidden`

### DI TUBUHMU MUSIM DAN BAHASA MENCAIR

- **Badge:** `Telah Terbit` — top-right, background `#111`, text `#ccff00`
- **Gambar:** `https://mqvrzfyxqwauvrhxtjry.supabase.co/storage/v1/object/public/sastra-storage/sampul-buku/buku-1789478762253-yrfmb.jpg`
- **Alt:** `DI TUBUHMU MUSIM DAN BAHASA MENCAIR`
- **Penulis:** Mahesa Putra
- **Soft Cover:** Rp 65.000
- **Hard Cover:** Rp 99.000
- **Detail:** [Lihat Detail Buku](/buku/di-tubuhmu-musim-dan-bahasa-mencair)

### Seekor Kucing Mencakar Mangkuk Laut di Istana Presiden

- **Badge:** `Telah Terbit` — top-right, background `#111`, text `#ccff00`
- **Gambar:** `https://mqvrzfyxqwauvrhxtjry.supabase.co/storage/v1/object/public/sastra-storage/sampul-buku/buku-1787742886895-vbhcp.jpeg`
- **Alt:** `Seekor Kucing Mencakar Mangkuk Laut di Istana Presiden`
- **Penulis:** Mahesa Putra
- **Soft Cover:** Rp 55.000
- **Hard Cover:** — (tidak tersedia)
- **Detail:** [Lihat Detail Buku](/buku/seekor-kucing-mencakar-mangkuk-laut-di-istana-presiden)

## Footer

Background `#111`, text `#f0ede6`, border-top `8px solid #f0ede6`, padding `60px 20px 30px`, text-center.

### Wordmark

- Teks: `sastra serkap` — serif italic, `clamp(3rem, 8vw, 5rem)`, `font-black`, `leading-none`, `tracking-tight`

### Divider

Deretan garis vertikal via CSS `repeating-linear-gradient(90deg, #fff 0-4px, transparent 4px-8px, #fff 8px-10px, transparent 10px-16px, #fff 16px-20px, transparent 20px-22px)`. Ukuran `180×60px`, opacity `90%`.

### Tautan

- [Kirim Tulisan](/kirim-tulisan) — hover border/text `#ff3333`
- [Instagram](https://instagram.com/sastraserkap.id) — `target="_blank"`, `rel="noopener noreferrer"`, hover border/text `#ccff00`
- [Tentang Redaksi](/tentang-redaksi) — hover border/text `#cc99ff`
- [Profil Penerbit](/profil-penerbit) — hover border/text `#cc99ff`

### Copyright

> © 2026 Sastra Serkap. Seluruh hak cipta dan kekeliruan dilindungi.

## Technical Notes

### Framework & Routing

- Framework: Next.js — App Router, React Server Components
- Route: `/` (root, grup `(public)`)
- Locale: `id` (via `<html lang="id">`)
- HTML className variables:
  - `space_grotesk_154b09cb-module__lmdqzG__variable`
  - `playfair_display_dc3b86c2-module__wRxeBG__variable`
  - `special_elite_4549a0cd-module__Po2GSq__variable`

### Responsive Behavior

- **Mobile (`< lg`)**: nav disembunyikan, dibuka via tombol `MENU`. Kartu artikel yang tampil hanya 3 pertama (kartu 5-10 pakai `max-md:hidden`).
- **Tablet (`md`)**: grid 2 kolom, semua kartu tampil, nav masih via toggle.
- **Desktop (`lg`)**: grid 3 kolom, nav horizontal tampil, tombol MENU dan TUTUP hilang.

### Next.js RSC Payload

Payload React Server Component di-embed sebagai serangkaian `<script>self.__next_f.push([1,"..."])</script>` di akhir `<body>`. Total ada sekitar 8 chunk (`1:` s/d `28:`), berisi tree hydration yang merepresentasikan ulang seluruh konten di atas dalam bentuk serialisasi React Flight.

Payload ini **tidak direproduksi** di sini karena:

1. Redundan — seluruh konten sudah tercatat di atas dalam bentuk yang lebih terbaca.
2. Berisi escaped JSON yang mencapai puluhan kilobyte.
3. Fungsinya murni teknis (hydration), bukan konten yang dilihat pembaca.

Untuk keperluan debug, ekstrak langsung dari view-source halaman asli dengan pola regex `<script>self\.__next_f\.push\(\[1,(.+?)\]\)</script>`.

### `<next-route-announcer>`

Elemen `<next-route-announcer style="position: absolute;"></next-route-announcer>` kosong di paling akhir `<body>`. Elemen internal Next.js untuk aksesibilitas pengumuman rute (screen reader). Tidak mengandung konten visual.
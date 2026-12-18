import Link from "next/link";
import { Metadata } from "next";

// ============================================================================
// KONFIGURASI SEO STATIS UNTUK HALAMAN KIRIM NASKAH
// ============================================================================
export const metadata: Metadata = {
  title: "Kirim Naskah | Sastra Serkap",
  description:
    "Syarat dan ketentuan pengiriman naskah (Webzine dan Penerbitan Buku) ke redaksi Sastra Serkap. Ruang bagi para penutur yang hidup dan mendiami teksnya.",
  openGraph: {
    title: "Kirim Naskah | Sastra Serkap",
    description:
      "Syarat dan ketentuan pengiriman naskah Webzine dan Buku ke redaksi Sastra Serkap.",
    url: "https://sastraserkap.id/kirim-naskah",
    siteName: "Sastra Serkap",
    type: "website",
    images: [
      {
        url: "https://sastraserkap.id/default-og.jpg",
        width: 1200,
        height: 630,
        alt: "Kirim Naskah ke Sastra Serkap",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kirim Naskah | Sastra Serkap",
    description: "Syarat dan ketentuan pengiriman naskah Webzine dan Buku.",
  },
};

export default function KirimNaskahPage() {
  return (
    <div
      className="w-full font-sans text-[#111111] p-[20px] pt-[85px] md:pt-[95px] pb-[100px] selection:bg-[#ccff00] selection:text-[#111111]"
      style={{ backgroundColor: "#f4f4f0", minHeight: "100vh" }}
    >
      <main className="max-w-[850px] mx-auto flex flex-col gap-[35px]">
        {/* JUDUL HALAMAN */}
        <div className="text-center mt-[10px] mb-[5px]">
          <h1 className="font-serif italic font-black text-[clamp(2.8rem,7vw,4.5rem)] lowercase tracking-tight text-[#111111] leading-none">
            kirim naskah.
          </h1>
        </div>

        {/* ===============================================================
            1. PENGANTAR UMUM
            =============================================================== */}
        <section className="w-full bg-[#111111] text-[#f4f4f0] p-[30px] md:p-[45px] border-[4px] border-[#111111] shadow-[10px_10px_0px_#111111] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[100px] h-[100px] bg-[#ccff00]/10 rounded-bl-full pointer-events-none -z-0" />
          <h2 className="font-serif italic font-black text-[#ccff00] text-[1.8rem] md:text-[2.2rem] mb-[25px] relative z-10">
            Catatan Redaksi Untuk Penutur
          </h2>
          <div className="font-serif text-[1.1rem] md:text-[1.15rem] leading-[1.8] text-[#e0e0e0] space-y-[20px] text-justify relative z-10">
            <p>
              Dari segenggam layar di tanganmu, tidak perlu repot untuk susah
              payah membaca karya sastra, baik yang lalu, hari ini, maupun yang
              belum tertulis dengan bantuan Artificial Intelligence (AI). Kamu
              dapat memerintahkannya menulis tentang matahari meleleh di atas mi
              instan, bersanding dengan mayones dan saus cabai.
              Perintah-perintah itu bisa terjadi dan terpenuhi dengan segera,
              secepat kamu menoleh ke langit kamar lalu melihat segenggam layar
              di tanganmu—kegiatan-kegiatan meninabobokan, memvalidasi igauanmu
              sebagai pembaca.
            </p>
            <p>
              Untuk itu, Sastra Serkap tidak berangkat menjadi dongeng sebelum
              tidur atau karangan dari masa lampau yang tak tahu muara rimbanya
              untuk kemajuan dunia kesusastraan kita. Sastra Serkap menjadi
              medium ekspresi bagi penutur yang hidup dan mendiami teksnya.
              Jikalau ia menulis pohon, haruslah ia sebagai perawat pohon, bukan
              penebang pohon. Semuanya memang berkelindan dengan kehidupan
              penutur, bukan yang tiba-tiba jatuh dari bibir langit jadi syair,
              tuturan panjang, dan tutur pandang.
            </p>
          </div>
        </section>

        {/* PEMBATAS JALUR WEBZINE */}
        <div className="mt-[20px] border-b-[4px] border-[#111] pb-[10px]">
          <span className="bg-[#111] text-[#f4f4f0] font-mono font-bold uppercase tracking-widest px-[15px] py-[8px] text-[1.2rem]">
            JALUR 01 : WEBSITE SASTRA SERKAP
          </span>
        </div>

        {/* ===============================================================
            2. ATURAN JALUR WEBZINE (SYAIR, TUTURAN, TUTUR PANDANG)
            =============================================================== */}
        <section className="bg-white border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] p-[25px_30px] hover:-translate-y-1 hover:shadow-[8px_8px_0px_#111111] transition-all">
          <span className="inline-block bg-[#ccff00] text-[#111111] font-serif italic font-black text-[1.2rem] md:text-[1.5rem] px-[12px] py-[2px] border-[2px] border-[#111111] mb-[15px]">
            Perihal Syair
          </span>
          <p className="font-sans font-semibold text-[#222222] text-[1rem] leading-[1.6]">
            Kami membuka segala kemungkinan jenis syair, baik berbentuk puisi,
            sajak, puisi prosa, tuturan, maupun gaya eksplorasi lainnya.
          </p>
        </section>

        <section className="bg-white border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] p-[25px_30px] hover:-translate-y-1 hover:shadow-[8px_8px_0px_#111111] transition-all">
          <span className="inline-block bg-[#ccff00] text-[#111111] font-serif italic font-black text-[1.2rem] md:text-[1.5rem] px-[12px] py-[2px] border-[2px] border-[#111111] mb-[15px]">
            Perihal Tuturan Panjang
          </span>
          <p className="font-sans font-semibold text-[#222222] text-[1rem] leading-[1.6] text-justify">
            Tuturan Panjang memang asing terdengar di dunia kesusastraan
            Indonesia. Sastra Serkap membuka rubrik ini untuk menghidupkan
            semangatnya kembali. Umumnya Tuturan Panjang dikehendaki untuk
            nasihat, petuah, dan juga larangan.
          </p>
        </section>

        <section className="bg-white border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] p-[25px_30px] hover:-translate-y-1 hover:shadow-[8px_8px_0px_#111111] transition-all">
          <span className="inline-block bg-[#ccff00] text-[#111111] font-serif italic font-black text-[1.2rem] md:text-[1.5rem] px-[12px] py-[2px] border-[2px] border-[#111111] mb-[15px]">
            Perihal Tutur Pandang
          </span>
          <p className="font-sans font-semibold text-[#222222] text-[1rem] leading-[1.6] text-justify">
            Rubrik yang kami sediakan untuk para penutur yang ingin berbagi
            cakrawalanya tentang ke-Indonesiaan, wacana sastra kita, juga opini
            yang menjembatani pengetahuan antara pembaca dengan problem yang
            sedang kita hadapi.
          </p>
        </section>

        <section className="bg-[#ccff00] text-[#111111] p-[25px] md:p-[35px] border-[4px] border-[#111111] shadow-[10px_10px_0px_#111111]">
          <h3 className="font-mono font-black text-[1.5rem] uppercase mb-[20px] border-b-[3px] border-[#111] pb-[10px]">
            Naskah Website
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-[20px] font-sans font-bold text-[1rem] mb-[20px]">
            <div>
              <p className="text-[0.75rem] font-mono text-[#444] tracking-widest mb-[2px]">
                PANJANG
              </p>
              <p>Maksimal 2000 kata</p>
            </div>
            <div>
              <p className="text-[0.75rem] font-mono text-[#444] tracking-widest mb-[2px]">
                FORMAT FILE
              </p>
              <p>.doc / .docx</p>
            </div>
            <div>
              <p className="text-[0.75rem] font-mono text-[#444] tracking-widest mb-[2px]">
                BENTUK
              </p>
              <p>Syair (4-10 karya), Tuturan Panjang, Tutur Pandang</p>
            </div>
            <div>
              <p className="text-[0.75rem] font-mono text-[#444] tracking-widest mb-[2px]">
                SUBJEK EMAIL
              </p>
              <p>Jenis Tulisan (Syair/Tuturan Panjang/Tutur Pandang)</p>
            </div>
          </div>
        </section>

        {/* PEMBATAS JALUR PENERBITAN BUKU */}
        <div className="mt-[40px] border-b-[4px] border-[#111] pb-[10px]">
          <span className="bg-[#ff9900] text-[#111] font-mono font-black uppercase tracking-widest px-[15px] py-[8px] text-[1.2rem] border-[2px] border-[#111]">
            JALUR 02 : PENERBITAN BUKU
          </span>
        </div>

        {/* ===============================================================
            3. ATURAN JALUR PENERBITAN BUKU (BERDASARKAN GAMBAR)
            =============================================================== */}
        <section className="bg-[#ff9900] text-[#111111] p-[25px] sm:p-[30px] md:p-[45px] border-[4px] border-[#111111] shadow-[10px_10px_0px_#111111]">
          <div className="flex flex-col mb-[30px]">
            <h2 className="font-serif italic font-black text-[2rem] md:text-[2.8rem] leading-none mb-[15px]">
              Kirim Naskah Buku.
            </h2>
            <p className="font-sans font-semibold text-[1.05rem] md:text-[1.1rem]">
              Sastra Serkap menerima naskah Fiksi dan Non-Fiksi untuk
              diterbitkan menjadi buku ber-ISBN. Naskah yang kami cari
              mengutamakan pengungkapan{" "}
              <span className="bg-[#111] text-[#ff9900] px-[4px]">baru</span>,
              dengan tema yang{" "}
              <span className="bg-[#111] text-[#ff9900] px-[4px]">kreatif</span>
              , serta tidak bertentangan dengan SARA.
            </p>
          </div>

          <div className="bg-white border-[3px] border-[#111] p-[20px] md:p-[25px] mb-[30px]">
            <h3 className="font-mono font-black uppercase text-[1rem] md:text-[1.1rem] border-b-[2px] border-dashed border-[#111] pb-[10px] mb-[15px]">
              Kriteria Unggulan Redaksi
            </h3>
            <div className="flex flex-wrap gap-[10px] font-mono font-bold text-[0.85rem] md:text-[0.95rem]">
              <span className="border-[2px] border-[#111] px-[12px] py-[4px] bg-[#f4f4f0]">
                Local Knowledge
              </span>
              <span className="border-[2px] border-[#111] px-[12px] py-[4px] bg-[#f4f4f0]">
                History
              </span>
              <span className="border-[2px] border-[#111] px-[12px] py-[4px] bg-[#f4f4f0]">
                Culture
              </span>
              <span className="border-[2px] border-[#111] px-[12px] py-[4px] bg-[#f4f4f0]">
                Problem Social
              </span>
            </div>
          </div>

          {/* GRID SYARAT BUKU */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[25px] font-sans font-bold text-[1.05rem] mb-[35px]">
            <div className="border-l-[4px] border-[#111] pl-[15px]">
              <p className="text-[0.8rem] font-mono font-black uppercase text-[#444] tracking-wider mb-[4px]">
                JUMLAH KATA MINIMAL:
              </p>
              <ul className="list-disc ml-[20px]">
                <li>
                  Kumpulan Cerpen / Novel:{" "}
                  <span className="bg-white px-[4px] border-[2px] border-[#111]">
                    20.000 kata
                  </span>
                </li>
                <li>
                  Naskah Non-Fiksi:{" "}
                  <span className="bg-white px-[4px] border-[2px] border-[#111]">
                    20.000 kata
                  </span>
                </li>
                <li>
                  Naskah Puisi:{" "}
                  <span className="bg-white px-[4px] border-[2px] border-[#111]">
                    40 halaman
                  </span>
                </li>
              </ul>
            </div>
            <div className="border-l-[4px] border-[#111] pl-[15px]">
              <p className="text-[0.8rem] font-mono font-black uppercase text-[#444] tracking-wider mb-[4px]">
                FORMAT FILE:
              </p>
              <p>Microsoft Word atau PDF.</p>
              <p>Font Times New Roman</p>
              <p>Ukuran A4, spasi 1.5</p>
              <p className="text-[#cc0000] text-[0.9rem] mt-[5px] uppercase">
                *Kami tidak menerima kiriman naskah berbentuk link (Google
                Drive, dll).
              </p>
            </div>
            <div className="border-l-[4px] border-[#111] pl-[15px]">
              <p className="text-[0.8rem] font-mono font-black uppercase text-[#444] tracking-wider mb-[4px]">
                KELENGKAPAN WAJIB:
              </p>
              <p>
                Sertakan{" "}
                <span className="bg-white px-[4px] border-[2px] border-[#111]">
                  Sinopsis
                </span>{" "}
                dan{" "}
                <span className="bg-white px-[4px] border-[2px] border-[#111]">
                  Biodata Singkat
                </span>{" "}
                (termasuk nomor Telepon/WhatsApp).
              </p>
            </div>
            <div className="border-l-[4px] border-[#111] pl-[15px]">
              <p className="text-[0.8rem] font-mono font-black uppercase text-[#444] tracking-wider mb-[4px]">
                MASA KURASI:
              </p>
              <p>
                Pemberitahuan hasil kurasi naskah akan dilakukan paling lambat{" "}
                <span className="bg-white px-[4px] border-[2px] border-[#111]">
                  3 bulan
                </span>{" "}
                setelah naskah dikirimkan.
              </p>
            </div>
          </div>

          <div className="font-sans font-bold text-[1rem] sm:text-[1.05rem] bg-white p-[15px_20px] border-[2px] border-[#111111] shadow-[4px_4px_0px_#111111] overflow-x-auto">
            <p className="text-[0.8rem] font-mono font-black uppercase text-[#666] tracking-wider mb-[6px]">
              FORMAT PENGIRIMAN BUKU:
            </p>
            <p>
              Subjek Email:{" "}
              <span className="font-mono bg-[#111] text-[#ff9900] px-[6px] py-[2px] font-normal inline-block mt-1 sm:mt-0">
                Kategori Naskah - Judul
              </span>
            </p>
          </div>
        </section>

        {/* ===============================================================
            ATURAN UMUM PENUTUR LOKAL (BERLAKU UNTUK KEDUANYA)
            =============================================================== */}
        <section className="bg-white p-[25px] border-[3px] border-[#111]">
          <p className="font-sans font-bold text-[1rem] md:text-[1.05rem] leading-[1.7] text-justify">
            <span className="font-mono font-black uppercase bg-[#ff3333] text-white px-[8px] py-[3px] mr-[8px] inline-block mb-1">
              PERHATIAN KHUSUS:
            </span>
            Untuk penutur lokal yang berdomisili di{" "}
            <strong>Kota Palembang</strong>, diwajibkan mengirimkan naskah dalam
            bentuk <strong>HARD COPY</strong>. Hal ini dikarenakan kami membuka
            kesempatan dialog atas karya-karya yang hendak diterbitkan. Dialog
            sangat penting guna mendorong kemajuan budaya dan aktivitas sastra
            di iklim yang gersang; Palembang itu sendiri.
          </p>
        </section>

        <hr className="border-t-[3px] border-[#111111] mt-[10px] mb-[10px]" />

        {/* KOTAK TOMBOL KIRIM EMAIL UMUM */}
        <div className="bg-[#111111] text-white p-[20px_15px] sm:p-[25px_20px] text-center shadow-[6px_6px_0px_#ffffff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0px_#ffffff] transition-all">
          <p className="font-mono font-bold text-[0.75rem] sm:text-[0.85rem] text-[#ccff00] uppercase tracking-widest mb-[8px]">
            KIRIM SELURUH NASKAH (WEB & BUKU) KE:
          </p>
          <a
            href="/dashboard/submissions/new"
            className="inline-block bg-[#ccff00] text-[#111] border-[2px] border-white font-mono font-black uppercase tracking-wide px-[18px] py-[10px] mb-[14px] no-underline shadow-[4px_4px_0px_#00f0ff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_#00f0ff] transition-all"
          >
            Kirim Naskah Online
          </a>
          <p className="font-mono text-[0.7rem] sm:text-[0.8rem] text-[#bbb] uppercase tracking-widest mb-[6px]">
            atau melalui email:
          </p>
          <a
            href="mailto:redaksi@sastraserkap.id"
            className="font-mono font-black text-[clamp(0.95rem,4.5vw,1.7rem)] text-white hover:text-[#00f0ff] no-underline tracking-wide block transition-colors break-all sm:break-normal"
          >
            redaksi@sastraserkap.id
          </a>
        </div>

        {/* INFO LEBIH LANJUT */}
        <div className="text-center mt-[20px] font-mono font-bold text-[0.9rem]">
          <p className="uppercase tracking-widest text-[#444] mb-[4px]">
            INFO LEBIH LANJUT:
          </p>
          <a
            href="https://instagram.com/sastraserkap.id"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#111111] underline decoration-[2px] underline-offset-4 hover:text-[#555] transition-colors"
          >
            @sastraserkap.id
          </a>
        </div>
      </main>
    </div>
  );
}

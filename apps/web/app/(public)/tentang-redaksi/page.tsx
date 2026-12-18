import Link from "next/link";
import { Metadata } from "next";

// 1. OTOMATISASI SEO (STATIC METADATA)
export const metadata: Metadata = {
  title: "Tentang Redaksi | Sastra Serkap",
  description:
    "Mengenal lebih dekat Sastra Serkap, ruang independen bagi para penutur kesusasteraan dan kebudayaan yang berakar di Palembang.",
  openGraph: {
    title: "Tentang Redaksi | Sastra Serkap",
    description:
      "Mengenal lebih dekat Sastra Serkap, ruang independen bagi para penutur kesusasteraan dan kebudayaan.",
  },
};

export default function TentangRedaksiPage() {
  return (
    // TEMA PUTIH TERANG (#f4f4f0), dengan padding atas yang aman dari Navbar fixed
    <div
      className="w-full font-sans text-[#111111] p-[20px] pt-[120px] pb-[100px] selection:bg-[#ccff00] selection:text-[#111111]"
      style={{ backgroundColor: "#f4f4f0", minHeight: "100vh" }}
    >
      <main className="max-w-[850px] mx-auto flex flex-col gap-[35px]">
        {/* JUDUL HALAMAN */}
        <header className="text-center mt-[10px] mb-[5px]">
          <h1 className="font-serif italic font-black text-[clamp(2.8rem,7vw,4.5rem)] lowercase tracking-tight text-[#111111] leading-none">
            tentang redaksi.
          </h1>
        </header>

        {/* 1. KOTAK MANIFESTO (GELAP) */}
        <section className="w-full bg-[#111111] text-[#f4f4f0] p-[30px] md:p-[45px] border-[4px] border-[#111111] shadow-[10px_10px_0px_#111111] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[100px] h-[100px] bg-[#ff3333]/20 rounded-bl-full pointer-events-none -z-0" />

          <div className="font-serif text-[1.1rem] md:text-[1.15rem] leading-[1.8] text-[#e0e0e0] space-y-[20px] text-justify relative z-10">
            <p>
              Laman ini dikelola oleh tim kecil dan independen. Berdedikasi
              untuk kemajuan kesusasteraan dan kebudayaan. Kami menerima
              naskah-naskah dengan muatan eksploratif dan inovatif, bahkan
              naskah-naskah yang terpinggirkan, tidak mendapat tempat untuk
              pembacaan mendalam.
            </p>
            <p>
              Maka dari itu, Sastra Serkap berdiri sebagai ruang bagi para
              penutur yang gelisah terhadap teks-teks kaku. Keluar menjadi
              sebuah wacana pembacaan yang lebih lebar lagi.
            </p>
            <div className="pt-[10px] border-t border-[#333] font-mono text-[0.95rem]">
              <p>
                <b>Mahesa Putra:</b> Redaksi dan Editor
              </p>
              <p className="mt-[5px]">
                <b>Adwan SA:</b> Redaksi dan Editor
              </p>
            </div>
          </div>
        </section>

        {/* 2. KOTAK LATAR BELAKANG (PUTIH) */}
        <section className="bg-white border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] p-[25px_30px] transition-all hover:-translate-y-1 hover:shadow-[8px_8px_0px_#111111]">
          <span className="inline-block bg-[#00f0ff] text-[#111111] font-serif italic font-black text-[1.5rem] md:text-[1.7rem] px-[12px] py-[2px] border-[2px] border-[#111111] mb-[15px]">
            Mengakar di Palembang
          </span>
          <p className="font-sans font-semibold text-[#222222] text-[1.05rem] leading-[1.6] text-justify">
            Kami berbasis di Kota Palembang, sebuah kota yang dialiri sungai
            purba namun kerap kering oleh ruang wacana. Sastra Serkap hadir
            bukan sekadar sebagai media publikasi digital, melainkan sebagai
            ruang dialog. Itulah mengapa kami sangat menghargai pertemuan fisik,
            diskusi cetak, dan pertukaran gagasan secara tatap muka untuk
            merawat iklim sastra lokal agar tidak layu sebelum berkembang.
          </p>
        </section>

        {/* 3. PAMFLET KUNING LIME: KONTAK & KANTOR */}
        <section className="bg-[#ccff00] text-[#111111] p-[25px] sm:p-[30px] md:p-[45px] border-[4px] border-[#111111] shadow-[10px_10px_0px_#111111]">
          <div className="flex items-center gap-[15px] border-b-[4px] border-[#111111] pb-[20px] mb-[30px]">
            <h2 className="font-serif italic font-black text-[2.2rem] sm:text-[2.5rem] md:text-[3rem] tracking-tight leading-none">
              Laman Kami
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-[25px] font-sans font-bold text-[1.05rem] mb-[35px]">
            <div>
              <p className="text-[0.8rem] font-mono font-black uppercase text-[#444] tracking-wider mb-[2px]">
                KOTAK SURAT:
              </p>
              <a
                href="mailto:redaksi@sastraserkap.id"
                className="hover:underline decoration-[2px] underline-offset-4"
              >
                redaksi@sastraserkap.id
              </a>
            </div>
            <div>
              <p className="text-[0.8rem] font-mono font-black uppercase text-[#444] tracking-wider mb-[2px]">
                MEDIA SOSIAL:
              </p>
              <a
                href="https://instagram.com/sastraserkap.id"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline decoration-[2px] underline-offset-4"
              >
                @sastraserkap.id
              </a>
            </div>
          </div>

          {/* ALAMAT KANTOR REDAKSI */}
          <div className="font-sans font-bold text-[1rem] sm:text-[1.05rem] mb-[35px] bg-white p-[15px_20px] border-[2px] border-[#111111] shadow-[4px_4px_0px_#111111]">
            <p className="text-[0.8rem] font-mono font-black uppercase text-[#666] tracking-wider mb-[6px]">
              DAPUR REDAKSI (ALAMAT FISIK):
            </p>
            <p className="leading-[1.6]">
              Jalan Mahameru Depan Perumahan Green Mansion
              <br />
              Kelurahan 16 Ulu, Kecamatan Seberang Ulu II
              <br />
              Kota Palembang, Sumatera Selatan, 30265
            </p>
          </div>

          <hr className="border-t-[3px] border-[#111111] mb-[30px]" />

          {/* INFO LEBIH LANJUT */}
          <div className="text-center font-mono font-bold text-[0.9rem]">
            <Link
              href="/kirim-tulisan"
              className="inline-block bg-[#111111] text-white px-[20px] py-[10px] uppercase tracking-widest hover:bg-[#ff3333] transition-colors no-underline"
            >
              Kirim Naskahmu →
            </Link>
            <p className="mt-[20px] text-[0.75rem] text-[#555] font-normal">
              &copy; 2026 Sastra Serkap.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

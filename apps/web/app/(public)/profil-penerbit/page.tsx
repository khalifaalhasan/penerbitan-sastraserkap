import { Metadata } from "next";

import { apiFetch } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Profil Penerbit | Sastra Serkap",
  description:
    "Profil resmi, deskripsi, tujuan, dan lokasi Penerbit Sastra Serkap. Medium ekspresi bagi penutur yang hidup dan mendiami teksnya.",
};

type PublisherProfile = {
  name: string;
  about: string;
  vision: string | null;
  mission: string | null;
  contactEmail: string;
  contactPhone: string | null;
  address: string | null;
  logoUrl: string | null;
};

const FALLBACK_PROFILE: PublisherProfile = {
  name: "Penerbit Sastra Serkap",
  about:
    "Sastra Serkap adalah penerbitan kecil. Naskah terkhusus adalah sastra—yang dituliskan oleh penutur melalui pembacaan mendalam terkait persoalan yang ada di sekitarnya.\n\nBerangkat dari semangat tersebut, kami memposisikan diri sebagai ruang kurasi dan laboratorium teks, mewadahi ragam ekspresi kesusastraan mulai dari syair, tuturan panjang, hingga tutur pandang yang mengakar pada realitas masyarakat. Dengan tujuan, mengarsipkan naskah bermuatan kemaslahatan alam semesta demi kehidupan berkelanjutan.",
  vision: null,
  mission:
    "Mencetak dan menerbitkan karya-karya sastra yang mendiami teksnya, menghidupkan kembali tradisi bertutur, serta melawan gagap gempita zaman instan.\nMenjadi jembatan distribusi antara penulis dengan pembaca yang haus akan wacana dan gagasan.\nMemfasilitasi dialog, kurasi, dan dialektika sastra yang serius guna mendorong pemberdayaan budaya.",
  contactEmail: "redaksi@sastraserkap.id",
  contactPhone: null,
  address: "Kota Palembang, Sumatera Selatan, Indonesia",
  logoUrl: "/logoserkap.png"
};

export default async function ProfilPenerbitPage() {
  const profile = await apiFetch<PublisherProfile>(
    "/api/v1/publisher-profile"
  ).catch(() => FALLBACK_PROFILE);
  const aboutParagraphs = profile.about
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const missionItems = (profile.mission ?? FALLBACK_PROFILE.mission ?? "")
    .split(/\n+/)
    .map((item) => item.trim())
    .filter(Boolean);
  return (
    <div
      className="w-full font-sans text-[#111111] pt-[100px] md:pt-[130px] pb-[100px] selection:bg-[#ccff00] selection:text-[#111111]"
      style={{ backgroundColor: "#f4f4f0", minHeight: "100vh" }}
    >
      <main className="max-w-[850px] mx-auto px-[20px] flex flex-col gap-[40px] md:gap-[50px]">
        
        {/* HEADER: JUDUL HALAMAN */}
        <header className="border-b-[4px] border-[#111111] pb-[20px] md:pb-[30px]">
          <h1 className="font-serif italic font-black text-[3.2rem] md:text-[5rem] leading-[1] text-[#111111] mb-[10px]">
            Profil Penerbit.
          </h1>
          <p className="font-mono text-[1rem] md:text-[1.1rem] font-bold uppercase tracking-widest text-[#555]">
            Identitas & Visi Sastra Serkap
          </p>
        </header>

        {/* BLOK 1: DESKRIPSI & PENJELASAN (Dark Mode Box) */}
        <section className="bg-[#111111] text-[#f4f4f0] p-[30px] md:p-[50px] border-[4px] border-[#111111] shadow-[10px_10px_0px_#111111] relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-[#ccff00] opacity-10 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform duration-500" />
          
          <h2 className="font-mono font-black text-[#ccff00] text-[1.2rem] md:text-[1.5rem] uppercase tracking-widest mb-[25px] border-b-[2px] border-dashed border-[#444] pb-[10px] inline-block">
            Tentang Kami
          </h2>

          <div className="font-serif text-[1.1rem] md:text-[1.25rem] leading-[1.8] space-y-[20px] text-justify">
            {aboutParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {profile.vision ? (
              <p className="border-l-[4px] border-[#ccff00] pl-[15px] font-mono text-[0.95rem] uppercase tracking-wide">
                Visi: {profile.vision}
              </p>
            ) : null}
          </div>
        </section>

        {/* BLOK 2: TUJUAN / VISI & MISI (White Box) */}
        <section className="bg-white p-[30px] md:p-[50px] border-[4px] border-[#111111] shadow-[10px_10px_0px_#111111] hover:-translate-y-[6px] hover:shadow-[16px_16px_0px_#111111] transition-all duration-300">
          <h2 className="font-serif italic font-black text-[#111111] text-[2.2rem] md:text-[2.8rem] mb-[30px] leading-none">
            Tujuan & Pergerakan.
          </h2>

          <ul className="flex flex-col gap-[20px] font-sans font-semibold text-[1.05rem] md:text-[1.1rem] text-[#222]">
            {missionItems.map((item, index) => (
              <li
                key={`${index}-${item}`}
                className="flex gap-[15px] items-start border-b-[2px] border-dashed border-[#ccc] pb-[15px] last:border-b-0 last:pb-[5px]"
              >
                <span className="font-mono font-black text-[1.5rem] text-[#ff3333] leading-none mt-[2px]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p>{item}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* BLOK 3: LOKASI & KONTAK (Lime Green Box) */}
        <section className="bg-[#ccff00] p-[30px] md:p-[50px] border-[4px] border-[#111111] shadow-[10px_10px_0px_#111111]">
          <div className="flex flex-col md:flex-row gap-[40px] items-start justify-between">
            
            <div className="flex-1">
              <h2 className="font-mono font-black text-[#111111] text-[1.2rem] md:text-[1.5rem] uppercase tracking-widest mb-[25px] border-b-[3px] border-[#111] pb-[10px] inline-block">
                Markas Serkap
              </h2>
              
              <div className="font-sans font-bold text-[1.1rem] md:text-[1.2rem] text-[#111] space-y-[15px]">
                <p>
                  {profile.name}
                  <br />
                  <span className="font-normal text-[1rem]">
                    {profile.address ?? FALLBACK_PROFILE.address}
                  </span>
                </p>
                
                <div className="pt-[20px] space-y-[10px]">
                  <p className="flex items-center gap-[10px]">
                    <span className="bg-[#111] text-[#ccff00] font-mono text-[0.75rem] px-[8px] py-[4px]">SUREL</span>
                    <a href={`mailto:${profile.contactEmail}`} className="underline decoration-[2px] underline-offset-4 hover:text-[#ff3333] transition-colors">{profile.contactEmail}</a>
                  </p>
                  {profile.contactPhone ? (
                    <p className="flex items-center gap-[10px]">
                      <span className="bg-[#111] text-[#ccff00] font-mono text-[0.75rem] px-[8px] py-[4px]">TELP</span>
                      <span>{profile.contactPhone}</span>
                    </p>
                  ) : null}
                  <p className="flex items-center gap-[10px]">
                    <span className="bg-[#111] text-[#ccff00] font-mono text-[0.75rem] px-[8px] py-[4px]">IG</span>
                    <a href="https://instagram.com/sastraserkap.id" target="_blank" rel="noopener noreferrer" className="underline decoration-[2px] underline-offset-4 hover:text-[#ff3333] transition-colors">@sastraserkap.id</a>
                  </p>
                </div>
              </div>
            </div>

            {/* Elemen Visual Tambahan */}
            <div className="hidden md:flex shrink-0 w-[150px] h-[150px] border-[4px] border-[#111] items-center justify-center bg-white rotate-3 hover:rotate-0 transition-transform">
               {/* eslint-disable-next-line @next/next/no-img-element */}
               <img src={profile.logoUrl ?? "/logoserkap.png"} alt={`${profile.name} Logo`} className="w-[80px] h-auto grayscale opacity-80" />
            </div>

          </div>
        </section>

      </main>
    </div>
  );
}
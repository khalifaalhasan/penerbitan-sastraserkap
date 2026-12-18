import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { getKaryaByRubrik } from "@/features/public/actions/public";
import Pagination from "@/features/public/components/Pagination";

export const metadata: Metadata = {
  title: "Tutur Pandang | Sastra Serkap",
  description:
    "Berbagi cakrawala tentang ke-Indonesiaan, wacana sastra kita, juga opini. Kumpulan esai dan tutur pandang Sastra Serkap.",
  openGraph: {
    title: "Tutur Pandang | Sastra Serkap",
    description:
      "Berbagi cakrawala tentang ke-Indonesiaan, wacana sastra kita, juga opini.",
  },
};

const stripHtml = (html: string) => {
  if (!html) return "";
  const clean = html.replace(/<\/?[^>]+(>|$)/g, "");
  return clean.length > 200 ? clean.substring(0, 200) + "..." : clean;
};

export default async function TuturPandangPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedParams = await searchParams;
  const currentPage = resolvedParams.page ? parseInt(resolvedParams.page) : 1;

  const result = await getKaryaByRubrik("TUTUR_PANDANG", currentPage, 10);
  const karyaList = result.data || [];
  const totalPages = result.totalPages || 1;

  return (
    <div
      className="w-full flex flex-col items-center"
      style={{ backgroundColor: "#f4f4f0", minHeight: "100vh" }}
    >
      {/* HEADER: Padding diseimbangkan dan dibuat lebih compact di mobile */}
      <header className="bg-[#ff3333] pt-[95px] md:pt-[115px] pb-[45px] md:pb-[65px] px-[20px] border-b-[4px] border-[#111111] w-full flex flex-col items-center justify-center text-center shrink-0">
        <h1 className="font-serif italic lowercase tracking-tight text-white font-black text-[clamp(2.8rem,8vw,6rem)] leading-none mb-[10px] md:mb-[15px]">
          tutur pandang.
        </h1>
        <p className="font-mono text-white font-bold tracking-wide mx-auto text-[0.85rem] md:text-[1.15rem] lg:text-[1.3rem] max-w-[700px] leading-snug">
          Berbagi cakrawala tentang ke-Indonesiaan, wacana sastra kita, juga
          opini.
        </p>
      </header>

      <main className="py-[50px] px-[20px] w-full max-w-[1200px] flex flex-col gap-[35px] min-h-[50vh]">
        {karyaList.length === 0 ? (
          <div className="text-center font-mono font-bold text-[#777] mt-[50px] border-[2px] border-dashed border-[#888] p-[40px] bg-white/50 max-w-[600px] mx-auto">
            [ BELUM ADA TUTUR PANDANG YANG DITERBITKAN ]
          </div>
        ) : (
          karyaList.map((karya: any, index: number) => {
            const isEven = index % 2 !== 0;
            // SESUDAH (Benar karena membaca isi pertama dari Array)
            const imageUrl =
              karya.ilustrasi && karya.ilustrasi.length > 0
                ? karya.ilustrasi[0].url
                : karya.ilustrasiUrl;

            return (
              <Link
                key={karya.id}
                href={`/tutur-pandang/${karya.slug}`}
                className={`group flex flex-col md:flex-row w-full no-underline text-[#111] transition-all duration-200 hover:-translate-x-[4px] hover:-translate-y-[4px] overflow-hidden bg-white border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] ${
                  isEven ? "md:flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`w-full md:w-[35%] aspect-square relative flex items-center justify-center text-center shrink-0 border-b-[3px] md:border-b-0 overflow-hidden bg-[#e6e2d8] border-[#111111] ${
                    isEven ? "md:border-l-[3px]" : "md:border-r-[3px]"
                  }`}
                >
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={karya.judul}
                      fill
                      sizes="(max-width: 768px) 100vw, 35vw"
                      className="object-contain p-[15px] group-hover:scale-105 transition-transform duration-500 grayscale group-hover:grayscale-0"
                    />
                  ) : (
                    <span className="font-mono text-[#777] font-bold text-[0.9rem] uppercase tracking-widest border-2 border-dashed border-[#999] p-[10px_20px] bg-white/80 group-hover:scale-105 transition-transform duration-500 z-10">
                      [ TANPA ILUSTRASI ]
                    </span>
                  )}
                </div>

                <div className="p-[25px] md:p-[35px] flex flex-col justify-between w-full md:w-[65%] grow overflow-hidden bg-white">
                  <div>
                    <h3 className="font-serif text-[clamp(1.6rem,2.5vw,2.4rem)] leading-[1.15] font-black mb-[14px] text-[#111] group-hover:text-[#ff3333] transition-colors line-clamp-2">
                      {karya.judul}
                    </h3>
                    <p className="font-serif text-[1.05rem] md:text-[1.15rem] leading-[1.6] mb-[25px] text-[#333] line-clamp-3">
                      {stripHtml(karya.isiKarya)}
                    </p>
                  </div>
                  <div className="font-mono text-[0.85rem] md:text-[0.95rem] font-bold flex justify-between items-end pt-[15px] mt-auto uppercase tracking-wider border-t-[2px] border-[#111111]">
                    <span className="text-[#111]">ESAI / OPINI</span>
                    <span className="text-[#ff3333] font-black group-hover:underline text-right ml-[15px]">
                      {karya.penutur?.nama || "Dari Redaksi"}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })
        )}

        {karyaList.length > 0 && (
          <div className="mt-[50px] mb-[50px] flex justify-center w-full">
            <Pagination currentPage={currentPage} totalPages={totalPages} />
          </div>
        )}
      </main>
    </div>
  );
}

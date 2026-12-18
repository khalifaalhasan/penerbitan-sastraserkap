import Link from "next/link";
import { Metadata } from "next";
import { getKaryaByRubrik } from "@/features/public/actions/public";
import Pagination from "@/features/public/components/Pagination";

// 1. OTOMATISASI SEO (STATIC METADATA)
export const metadata: Metadata = {
  title: "Dari Redaksi | Sastra Serkap",
  description:
    "Catatan, kurasi, dan kabar terbaru langsung dari meja redaksi Sastra Serkap. Simak sapaan hangat kami di sini.",
  openGraph: {
    title: "Dari Redaksi | Sastra Serkap",
    description:
      "Catatan, kurasi, dan kabar terbaru langsung dari meja redaksi Sastra Serkap.",
  },
};

export default async function DariRedaksiPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedParams = await searchParams;
  const currentPage = resolvedParams.page ? parseInt(resolvedParams.page) : 1;

  // Batasi pengambilan data HANYA 4 PER HALAMAN untuk menyesuaikan Desain Kotak Serkap
  const result = await getKaryaByRubrik("DARI_REDAKSI", currentPage, 4);
  const karyaList = result.data || [];
  const totalPages = result.totalPages || 1;

  return (
    <div
      className="w-full flex flex-col items-center"
      style={{ backgroundColor: "#0a0a0a", minHeight: "100vh" }}
    >
      {/* HEADER RUBRIK DARI REDAKSI (Diaktifkan kembali untuk H1 SEO) */}
      <header className="w-full pt-[50px] pb-[40px] px-[20px] text-center z-10">
        <h1
          className="font-serif italic lowercase tracking-tight text-[#f4f4f0] font-black text-[clamp(3rem,8vw,6rem)]"
          style={{ lineHeight: "1", margin: "0 0 10px 0" }}
        >
          dari redaksi.
        </h1>
        <p className="font-mono text-[#888888] font-bold text-[clamp(0.85rem,1.5vw,1rem)] uppercase tracking-widest">
          Sapaan dan Kurasi Teks.
        </p>
      </header>

      {/* BUNGKUSAN KOTAK SERKAP */}
      <main className="w-full flex flex-col justify-center items-center overflow-hidden mb-[80px] px-[20px] md:px-[40px] z-10">
        {karyaList.length === 0 ? (
          <div className="text-center font-mono font-bold text-[#f4f4f0] mt-[20px] border-[2px] border-dashed border-[#555] p-[40px] bg-[#111] max-w-[600px] mx-auto">
            [ BELUM ADA CATATAN DARI REDAKSI ]
          </div>
        ) : (
          <>
            {/* === TATA LETAK 1: KARYA HANYA ADA 1 === */}
            {karyaList.length === 1 && (
              <div className="relative w-full max-w-[900px] aspect-square bg-[#111111] overflow-hidden border-t-[6px] border-b-[6px] border-[#f4f4f0]">
                <Link
                  href={`/dari-redaksi/${karyaList[0]!.slug}`}
                  className="absolute inset-0 bg-[#ccff00] text-[#111111] flex flex-col justify-center items-center p-[40px] text-center hover:brightness-110 transition-all cursor-pointer"
                >
                  <h2 className="font-serif text-[clamp(2.5rem,6vw,4.5rem)] font-black leading-[1.1] mb-[15px]">
                    {karyaList[0]!.judul}
                  </h2>
                  <span className="font-mono text-[clamp(1rem,2vw,1.5rem)] font-bold uppercase tracking-widest">
                    {karyaList[0]!.penutur?.nama || "Redaksi"}
                  </span>
                </Link>
              </div>
            )}

            {/* === TATA LETAK 2: KARYA ADA 2 === */}
            {karyaList.length === 2 && (
              <div className="relative w-full max-w-[900px] aspect-square bg-[#111111] overflow-hidden border-t-[6px] border-b-[6px] border-[#f4f4f0] flex flex-col md:flex-row">
                <Link
                  href={`/dari-redaksi/${karyaList[0]!.slug}`}
                  className="w-full md:w-1/2 h-1/2 md:h-full bg-[#ccff00] text-[#111111] flex flex-col justify-center items-center p-[30px] text-center md:border-r-[4px] border-b-[4px] md:border-b-0 border-[#111] hover:brightness-110 transition-all cursor-pointer"
                >
                  <h2 className="font-serif text-[clamp(1.5rem,4vw,3.5rem)] font-black leading-[1.1] mb-[15px]">
                    {karyaList[0]!.judul}
                  </h2>
                  <span className="font-mono text-[clamp(0.8rem,1.5vw,1.2rem)] font-bold uppercase tracking-widest">
                    {karyaList[0]!.penutur?.nama || "Redaksi"}
                  </span>
                </Link>
                <Link
                  href={`/dari-redaksi/${karyaList[1]!.slug}`}
                  className="w-full md:w-1/2 h-1/2 md:h-full bg-[#ff3333] text-white flex flex-col justify-center items-center p-[30px] text-center md:border-l-[4px] border-[#111] hover:brightness-110 transition-all cursor-pointer"
                >
                  <h2 className="font-serif text-[clamp(1.5rem,4vw,3.5rem)] font-black leading-[1.1] mb-[15px]">
                    {karyaList[1]!.judul}
                  </h2>
                  <span className="font-mono text-[clamp(0.8rem,1.5vw,1.2rem)] font-bold uppercase tracking-widest">
                    {karyaList[1]!.penutur?.nama || "Redaksi"}
                  </span>
                </Link>
              </div>
            )}

            {/* === TATA LETAK 3: KARYA ADA 3 === */}
            {karyaList.length === 3 && (
              <div className="relative w-full max-w-[900px] aspect-square bg-[#111111] overflow-hidden border-t-[6px] border-b-[6px] border-[#f4f4f0] flex flex-col md:flex-row">
                <Link
                  href={`/dari-redaksi/${karyaList[0]!.slug}`}
                  className="w-full md:w-1/2 h-1/2 md:h-full bg-[#ccff00] text-[#111111] flex flex-col justify-center items-center p-[30px] text-center md:border-r-[4px] border-[#111] hover:brightness-110 transition-all cursor-pointer"
                >
                  <h2 className="font-serif text-[clamp(1.5rem,4vw,3.5rem)] font-black leading-[1.1] mb-[15px]">
                    {karyaList[0]!.judul}
                  </h2>
                  <span className="font-mono text-[clamp(0.8rem,1.5vw,1.2rem)] font-bold uppercase tracking-widest">
                    {karyaList[0]!.penutur?.nama || "Redaksi"}
                  </span>
                </Link>
                <div className="w-full md:w-1/2 h-1/2 md:h-full flex flex-row md:flex-col md:border-l-[4px] border-[#111]">
                  <Link
                    href={`/dari-redaksi/${karyaList[1]!.slug}`}
                    className="w-1/2 md:w-full h-full md:h-1/2 bg-[#ff3333] text-white flex flex-col justify-center items-center p-[20px] text-center border-r-[2px] md:border-r-0 md:border-b-[4px] border-[#111] hover:brightness-110 transition-all cursor-pointer"
                  >
                    <h2 className="font-serif text-[clamp(1.2rem,3vw,2.5rem)] font-black leading-[1.1] mb-[10px]">
                      {karyaList[1]!.judul}
                    </h2>
                    <span className="font-mono text-[clamp(0.7rem,1.2vw,1rem)] font-bold uppercase tracking-widest">
                      {karyaList[1]!.penutur?.nama || "Redaksi"}
                    </span>
                  </Link>
                  <Link
                    href={`/dari-redaksi/${karyaList[2]!.slug}`}
                    className="w-1/2 md:w-full h-full md:h-1/2 bg-[#00f0ff] text-[#111111] flex flex-col justify-center items-center p-[20px] text-center border-l-[2px] md:border-l-0 md:border-t-[4px] border-[#111] hover:brightness-110 transition-all cursor-pointer"
                  >
                    <h2 className="font-serif text-[clamp(1.2rem,3vw,2.5rem)] font-black leading-[1.1] mb-[10px]">
                      {karyaList[2]!.judul}
                    </h2>
                    <span className="font-mono text-[clamp(0.7rem,1.2vw,1rem)] font-bold uppercase tracking-widest">
                      {karyaList[2]!.penutur?.nama || "Redaksi"}
                    </span>
                  </Link>
                </div>
              </div>
            )}

            {/* === TATA LETAK 4: KARYA ADA 4 (Kotak Serkap Klasik) === */}
            {karyaList.length === 4 && (
              <div className="relative w-full max-w-[900px] aspect-square bg-[#111111] overflow-hidden border-t-[6px] border-b-[6px] border-[#f4f4f0]">
                {/* Garis Bambu Silang (X) */}
                <div
                  className="absolute bg-[#111111] z-10"
                  style={{
                    width: "145%",
                    height: "8px",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%) rotate(45deg)",
                  }}
                />
                <div
                  className="absolute bg-[#111111] z-10"
                  style={{
                    width: "145%",
                    height: "8px",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%) rotate(-45deg)",
                  }}
                />

                <Link
                  href={`/dari-redaksi/${karyaList[0]!.slug}`}
                  className="absolute top-0 left-0 w-full h-1/2 bg-[#ccff00] text-[#111111] flex justify-center items-center text-center hover:brightness-110 transition-all z-0 cursor-pointer"
                  style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
                >
                  <div className="flex flex-col items-center w-[70%] px-[15px] pb-[15%] pt-0">
                    <h2 className="font-serif text-[clamp(1.2rem,3vw,2.5rem)] font-black leading-[1.1] mb-[8px] line-clamp-2">
                      {karyaList[0]!.judul}
                    </h2>
                    <span className="font-mono text-[clamp(0.7rem,1.5vw,1rem)] font-bold uppercase tracking-wider opacity-90 line-clamp-1">
                      {karyaList[0]!.penutur?.nama || "Redaksi"}
                    </span>
                  </div>
                </Link>

                <Link
                  href={`/dari-redaksi/${karyaList[1]!.slug}`}
                  className="absolute top-0 right-0 w-1/2 h-full bg-[#ff3333] text-white flex justify-center items-center text-center hover:brightness-110 transition-all z-0 cursor-pointer"
                  style={{ clipPath: "polygon(100% 0, 100% 100%, 0 50%)" }}
                >
                  <div
                    className="flex flex-col items-center w-[70%] px-[15px] pl-[10%] pb-[5%]"
                    style={{ transform: "rotate(90deg)" }}
                  >
                    <h2 className="font-serif text-[clamp(1.2rem,3vw,2.5rem)] font-black leading-[1.1] mb-[8px] line-clamp-2">
                      {karyaList[1]!.judul}
                    </h2>
                    <span className="font-mono text-[clamp(0.7rem,1.5vw,1rem)] font-bold uppercase tracking-wider opacity-90 line-clamp-1">
                      {karyaList[1]!.penutur?.nama || "Redaksi"}
                    </span>
                  </div>
                </Link>

                <Link
                  href={`/dari-redaksi/${karyaList[2]!.slug}`}
                  className="absolute bottom-0 left-0 w-full h-1/2 bg-[#00f0ff] text-[#111111] flex justify-center items-center text-center hover:brightness-110 transition-all z-0 cursor-pointer"
                  style={{ clipPath: "polygon(50% 0, 100% 100%, 0 100%)" }}
                >
                  <div className="flex flex-col items-center w-[70%] px-[15px] pt-[15%] pb-0">
                    <h2 className="font-serif text-[clamp(1.2rem,3vw,2.5rem)] font-black leading-[1.1] mb-[8px] line-clamp-2">
                      {karyaList[2]!.judul}
                    </h2>
                    <span className="font-mono text-[clamp(0.7rem,1.5vw,1rem)] font-bold uppercase tracking-wider opacity-90 line-clamp-1">
                      {karyaList[2]!.penutur?.nama || "Redaksi"}
                    </span>
                  </div>
                </Link>

                <Link
                  href={`/dari-redaksi/${karyaList[3]!.slug}`}
                  className="absolute top-0 left-0 w-1/2 h-full bg-[#7000ff] text-white flex justify-center items-center text-center hover:brightness-110 transition-all z-0 cursor-pointer"
                  style={{ clipPath: "polygon(0 0, 100% 50%, 0 100%)" }}
                >
                  <div
                    className="flex flex-col items-center w-[70%] px-[15px] pr-[10%] pb-[5%]"
                    style={{ transform: "rotate(-90deg)" }}
                  >
                    <h2 className="font-serif text-[clamp(1.2rem,3vw,2.5rem)] font-black leading-[1.1] mb-[8px] line-clamp-2">
                      {karyaList[3]!.judul}
                    </h2>
                    <span className="font-mono text-[clamp(0.7rem,1.5vw,1rem)] font-bold uppercase tracking-wider opacity-90 line-clamp-1">
                      {karyaList[3]!.penutur?.nama || "Redaksi"}
                    </span>
                  </div>
                </Link>
              </div>
            )}
          </>
        )}

        {/* KOMPONEN PAGINASI DENGAN WADAH KONTRAS */}
        {karyaList.length > 0 && (
          <div className="mt-[60px] w-full flex justify-center z-10">
            <div className="bg-[#f4f4f0] p-[10px_20px] border-[3px] border-[#111] shadow-[6px_6px_0px_#ccff00]">
              <Pagination currentPage={currentPage} totalPages={totalPages} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

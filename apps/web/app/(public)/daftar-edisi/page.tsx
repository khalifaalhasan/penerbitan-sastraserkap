import Link from "next/link";
import { Metadata } from "next"; // <-- TAMBAHAN UNTUK SEO
import { getDaftarEdisi } from "@/features/public/actions/public";
import Pagination from "@/features/public/components/Pagination";

// 1. OTOMATISASI SEO (STATIC METADATA)
export const metadata: Metadata = {
  title: "Arsip Edisi | Sastra Serkap",
  description:
    "Jelajahi seluruh arsip edisi terbitan Sastra Serkap. Kumpulan karya, puisi, esai, dan cerpen kurasi redaksi.",
  openGraph: {
    title: "Arsip Edisi | Sastra Serkap",
    description: "Jelajahi seluruh arsip edisi terbitan Sastra Serkap.",
  },
};

export default async function DaftarEdisiPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedParams = await searchParams;
  const currentPage = resolvedParams.page ? parseInt(resolvedParams.page) : 1;

  const result = await getDaftarEdisi(currentPage, 6);
  const edisiList = result.data || [];
  const totalPages = result.totalPages || 1;

  return (
    <div
      className="w-full flex flex-col font-sans"
      style={{ backgroundColor: "#f4f4f0", minHeight: "100vh" }}
    >
      {/* HEADER ARSIP EDISI */}
      <header
        style={{
          backgroundColor: "#7000ff",
          paddingTop: "120px", // Diperbesar agar tidak tertabrak Navbar Fixed
          paddingBottom: "40px",
          paddingLeft: "20px",
          paddingRight: "20px",
          borderBottom: "4px solid #111111",
          textAlign: "center",
        }}
      >
        <h1
          className="font-serif italic lowercase tracking-tight text-[#ccff00] font-black text-[clamp(2.8rem,8vw,6rem)]"
          style={{ lineHeight: "1", margin: "0" }}
        >
          arsip edisi.
        </h1>
      </header>

      {/* DAFTAR EDISI (GRID) */}
      <main className="py-[50px] px-[20px] max-w-[1200px] mx-auto min-h-[50vh] w-full">
        {edisiList.length === 0 ? (
          <div className="text-center font-mono font-bold text-[#777] mt-[50px] border-[2px] border-dashed border-[#888] p-[40px] bg-white/50 max-w-[600px] mx-auto">
            [ BELUM ADA EDISI YANG DITERBITKAN DI DALAM ARSIP ]
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[40px] pb-[100px]">
            {edisiList.map((edisi: any) => {
              // Cek Status Edisi (Sekarang otomatis false karena backend sudah memfilter PUBLISHED)
              const isDraft = edisi.status === "DRAFT";

              // LOGIKA FILTER: Maksimal 5 Penulis Unik
              const uniqueAuthors: any[] = [];
              const seenAuthorIds = new Set();

              if (edisi.karya && edisi.karya.length > 0) {
                for (const k of edisi.karya) {
                  const authorId = k.penutur?.id || "REDAKSI";
                  if (!seenAuthorIds.has(authorId)) {
                    seenAuthorIds.add(authorId);
                    uniqueAuthors.push(k);
                  }
                  if (uniqueAuthors.length === 5) break;
                }
              }

              return (
                <div
                  key={edisi.id}
                  className="group relative flex flex-col p-[20px] md:p-[30px] transition-all duration-200 hover:-translate-x-[4px] hover:-translate-y-[4px] hover:shadow-[10px_10px_0px_#7000ff] hover:border-[#7000ff] z-10"
                  style={{
                    backgroundColor: "#f4f4f0",
                    border: "3px solid #111111",
                    boxShadow: "6px 6px 0px #111111",
                  }}
                >
                  {/* WATERMARK NOMOR EDISI */}
                  <span className="absolute top-0 right-[10px] font-serif italic font-black text-[10rem] md:text-[15rem] leading-none text-black/5 -z-10 select-none pointer-events-none">
                    {edisi.nomorEdisi}
                  </span>

                  {/* LABEL META */}
                  <span
                    className={`self-start font-mono text-[0.75rem] md:text-[0.85rem] font-bold uppercase tracking-widest px-[12px] py-[6px] mb-[20px] ${isDraft ? "text-[#555] bg-[#e4e4e0] border-2 border-[#888]" : "text-[#ccff00] bg-[#111111]"}`}
                  >
                    Edisi {edisi.nomorEdisi} •{" "}
                    {isDraft
                      ? "SEGERA TERBIT"
                      : edisi.tanggalTerbit
                        ? new Date(edisi.tanggalTerbit).toLocaleDateString(
                            "id-ID",
                            { month: "long", year: "numeric" },
                          )
                        : "Terbit"}
                  </span>

                  {/* JUDUL TEMA */}
                  <h3
                    className={`font-serif text-[clamp(1.8rem,3vw,2.4rem)] font-black leading-[1.15] mb-[25px] transition-colors ${isDraft ? "text-[#444]" : "text-[#111111] group-hover:text-[#7000ff]"}`}
                  >
                    {edisi.temaJudul}
                  </h3>

                  {/* KOTAK KONTEN */}
                  <div
                    className="p-[15px_20px] mb-[25px] grow flex flex-col relative z-20"
                    style={{
                      backgroundColor: isDraft ? "transparent" : "#ffffff",
                      border: isDraft ? "2px dashed #888" : "2px solid #111111",
                    }}
                  >
                    <div
                      className="font-mono text-[0.8rem] font-black uppercase pb-[8px] mb-[12px] flex justify-between items-center"
                      style={{
                        borderBottom: isDraft
                          ? "2px dashed #888"
                          : "2px solid #111111",
                        color: isDraft ? "#555" : "#111111",
                      }}
                    >
                      <span>Daftar Penutur</span>
                      <span className={isDraft ? "text-[#777]" : "text-[#888]"}>
                        {edisi.karya?.length || 0} Karya
                      </span>
                    </div>

                    <ul className="list-none m-0 p-0 flex flex-col">
                      {uniqueAuthors.length > 0 ? (
                        <>
                          {uniqueAuthors.map((k: any) => (
                            <li
                              key={k.id}
                              className={`font-serif text-[1rem] md:text-[1.05rem] font-semibold py-[8px] border-b border-dashed ${isDraft ? "border-[#aaa] text-[#555]" : "border-neutral-300 text-[#111111]"} last:border-b-0`}
                            >
                              {isDraft ? (
                                <span className="flex items-center cursor-not-allowed opacity-80">
                                  <span className="text-[#888] text-[0.85rem] mr-[10px]">
                                    ✒
                                  </span>
                                  {k.penutur?.nama || "Redaksi"}
                                </span>
                              ) : (
                                /* UPDATE LINK PENUTUR: Menggunakan SLUG, bukan ID */
                                <Link
                                  href={
                                    k.penutur
                                      ? `/penutur/${k.penutur.slug}`
                                      : "#"
                                  }
                                  className="hover:text-[#7000ff] transition-colors flex items-center no-underline text-[#111111]"
                                >
                                  <span className="text-[#7000ff] text-[0.85rem] mr-[10px]">
                                    ✒
                                  </span>
                                  {k.penutur?.nama || "Redaksi"}
                                </Link>
                              )}
                            </li>
                          ))}

                          {edisi.karya &&
                            new Set(
                              edisi.karya.map(
                                (k: any) => k.penutur?.id || "REDAKSI",
                              ),
                            ).size > 5 && (
                              <li className="font-mono text-[0.75rem] text-[#888] font-bold uppercase py-[6px] text-center italic mt-[5px]">
                                Dan beberapa lainnya...
                              </li>
                            )}
                        </>
                      ) : (
                        <li className="font-mono text-[0.85rem] text-[#888] italic py-[4px]">
                          Belum ada karya di dalam edisi ini.
                        </li>
                      )}
                    </ul>
                  </div>

                  {/* TOMBOL BACA EDISI */}
                  {!isDraft ? (
                    /* UPDATE LINK EDISI: Menggunakan SLUG, bukan ID */
                    <Link
                      href={`/daftar-edisi/${edisi.slug}`}
                      className="font-mono text-[0.95rem] font-black uppercase text-[#111111] hover:text-[#7000ff] flex items-center gap-[6px] transition-colors mt-auto no-underline group/btn relative z-20"
                    >
                      Baca Edisi Ini{" "}
                      <span className="text-[1.2rem] leading-none group-hover/btn:translate-x-[4px] transition-transform">
                        →
                      </span>
                    </Link>
                  ) : (
                    <div className="mt-auto"></div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {edisiList.length > 0 && (
          <div className="mt-[40px]">
            <Pagination currentPage={currentPage} totalPages={totalPages} />
          </div>
        )}
      </main>
    </div>
  );
}

import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import {
  getBerandaData,
  getDaftarEdisi,
  getBukuTerbaru,
} from "@/features/public/actions/public";

export const metadata: Metadata = {
  title: "Media & Penerbitan Sastra Budaya | Sastra Serkap",
  description:
    "Menggali berbagai kemungkinan teks, eksploratif, tawaran wacana di tengah gagap gempita zaman. Ruang bagi para penutur kesusasteraan.",
  openGraph: {
    title: "Media & Penerbitan Sastra Budaya | Sastra Serkap",
    description:
      "Medium ekspresi bagi penutur yang hidup dan mendiami teksnya.",
  },
};

const stripHtml = (html: string) => {
  if (!html) return "";
  const clean = html.replace(/<\/?[^>]+(>|$)/g, "");
  return clean.length > 150 ? clean.substring(0, 150) + "..." : clean;
};

const formatRubrik = (rubrik: string) => {
  if (!rubrik) return "";
  return rubrik.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
};

const getUrl = (rubrik: string, slug: string) => {
  if (!rubrik || !slug) return "#";
  const rubrikPath = rubrik.toLowerCase().replace(/_/g, "-");
  return `/${rubrikPath}/${slug}`;
};

const EditorialCard = ({
  karya,
  authorColor = "#ff3333",
  extraClass = "",
}: {
  karya: any;
  authorColor?: string;
  extraClass?: string;
}) => {
  if (!karya) return null;

  const imageUrl =
    karya.ilustrasi && karya.ilustrasi.length > 0
      ? karya.ilustrasi[0].url
      : karya.ilustrasiUrl;

  return (
    <Link
      href={getUrl(karya.rubrik, karya.slug)}
      className={`flex flex-col border-[3px] border-[#111] bg-white group hover:-translate-y-[6px] hover:shadow-[8px_8px_0px_#111] transition-all duration-300 no-underline ${extraClass}`}
    >
      <div className="p-[15px] sm:p-[20px] bg-[#e6e2d8] border-b-[3px] border-[#111]">
        <div className="relative aspect-square sm:aspect-[4/3] w-full border-[2px] border-[#111] overflow-hidden bg-[#222]">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={karya.judul}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-[20px] text-center z-0">
              <span className="font-mono text-[#777] font-bold text-[0.8rem] uppercase tracking-widest border-2 border-dashed border-[#555] p-[8px_15px] bg-[#111]">
                [ TANPA ILUSTRASI ]
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="p-[20px] md:p-[25px] flex flex-col flex-grow bg-white">
        <h2 className="font-serif font-black text-[1.5rem] md:text-[1.8rem] leading-[1.15] text-[#111] mb-[12px] line-clamp-3">
          {karya.judul}
        </h2>
        <p className="font-serif text-[1rem] leading-[1.6] text-[#444] line-clamp-3 mb-[20px]">
          {stripHtml(karya.isiKarya)}
        </p>

        <hr className="border-[#111] border-t-[2px] mt-auto mb-[15px]" />

        <div className="flex justify-between items-center font-mono text-[0.75rem] md:text-[0.8rem] font-bold uppercase tracking-wider">
          <span className="text-[#111]">{formatRubrik(karya.rubrik)}</span>
          <span
            style={{ color: authorColor }}
            className="text-right ml-2 line-clamp-1"
          >
            {karya.penutur?.nama || "REDAKSI"}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default async function Home() {
  const result = await getBerandaData(1, 15);
  const karyaList = result.data || [];

  const bukuResult = await getBukuTerbaru(3);
  const katalogBuku = bukuResult.data || [];

  const edisiResult = await getDaftarEdisi(1, 1);
  const latestEdisi =
    edisiResult.data && edisiResult.data.length > 0
      ? edisiResult.data[0]
      : null;

  const marqueeEdisiText = latestEdisi
    ? `${latestEdisi.temaJudul.toUpperCase()}`
    : "EDISI TERBARU SANGAT SEGERA TERBIT";

  const marqueeText = `◆ ${marqueeEdisiText} ◆ TERBIT SETIAP TIGA MINGGU SEKALI ◆ BACA KARYA TERBARU ◆◆ ${marqueeEdisiText} ◆ TERBIT SETIAP TIGA MINGGU SEKALI ◆ BACA KARYA TERBARU ◆`;

  const mainKarya = karyaList.slice(0, 9);
  const kuratorKarya =
    karyaList.length > 9 ? karyaList.slice(9, 15) : karyaList.slice(0, 6);

  return (
    <>
      <section className="hero pt-[120px] md:pt-[140px] pb-[60px]">
        <h1 className="hero-title">
          Menggali
          <br />
          <span>Teks dan Wacana</span>
          <br />
          Pada Gagap
          <br />
          Gempita Zaman
        </h1>
        <p className="hero-desc">
          Menggali berbagai kemungkinan teks, eksploratif, tawaran wacana di
          tengah gagap gempita zaman.
        </p>
      </section>

      <div className="marquee-container">
        <div className="marquee-text">{marqueeText}</div>
      </div>

      {karyaList.length === 0 ? (
        <div className="p-[60px_20px] text-center font-typewriter text-[#111111]">
          <h2 className="text-[2rem] font-bold mb-[10px]">BELUM ADA KARYA</h2>
          <p className="text-[#555]">
            Belum ada naskah berstatus PUBLISHED di dalam database.
          </p>
        </div>
      ) : (
        <div className="w-full flex flex-col relative pb-[10px] md:pb-[60px]">
          <div className="p-[20px] max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[30px] lg:gap-[35px] mb-[30px] md:mb-[0px]">
            <EditorialCard karya={mainKarya[0]} authorColor="#ff3333" />
            <EditorialCard karya={mainKarya[1]} authorColor="#0066cc" />
            <EditorialCard karya={mainKarya[2]} authorColor="#9900ff" />

            <div className="md:row-span-2 lg:row-span-2 flex flex-col border-[3px] border-[#111] shadow-[8px_8px_0px_#111] bg-[#111] text-[#f4f4f0] p-[25px]">
              <h2 className="font-serif italic font-black text-[2.5rem] leading-[1.1] mb-[20px] text-[#ccff00]">
                Pilihan
                <br />
                Kurator.
              </h2>
              <ul className="flex-1 flex flex-col justify-between">
                {Array.from({ length: 6 }).map((_, index) => {
                  const rek = kuratorKarya[index];
                  const colors = [
                    "var(--c-lime)",
                    "var(--c-cyan)",
                    "var(--c-red)",
                    "#aaa",
                    "var(--c-purple)",
                    "var(--c-lime)",
                  ];
                  const color = colors[index % colors.length];

                  if (rek) {
                    return (
                      <li
                        key={rek.id}
                        className="flex-1 flex flex-col justify-center border-b border-dashed border-[#444] last:border-b-0 py-[12px]"
                      >
                        <Link
                          href={getUrl(rek.rubrik, rek.slug)}
                          className="block group no-underline"
                        >
                          <span
                            className="font-mono text-[0.75rem] font-bold tracking-widest uppercase mb-[4px] block"
                            style={{ color }}
                          >
                            # {formatRubrik(rek.rubrik)}
                          </span>
                          <span className="font-sans font-bold text-[1.05rem] text-[#e0e0e0] group-hover:text-white transition-colors leading-tight line-clamp-2">
                            {rek.judul}
                          </span>
                        </Link>
                      </li>
                    );
                  }

                  return (
                    <li
                      key={`empty-${index}`}
                      className="flex-1 flex flex-col justify-center opacity-40 pointer-events-none border-b border-dashed border-[#444] last:border-b-0 py-[12px]"
                    >
                      <span
                        className="font-mono text-[0.75rem] font-bold tracking-widest uppercase mb-[4px] block"
                        style={{ color: "#666" }}
                      >
                        # ---
                      </span>
                      <span className="font-sans font-bold text-[1.05rem] italic text-[#666]">
                        [ KOSONG ]
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <EditorialCard karya={mainKarya[3]} authorColor="#008080" extraClass="max-md:hidden" />
            <EditorialCard karya={mainKarya[4]} authorColor="#ff3333" extraClass="max-md:hidden" />
            <EditorialCard karya={mainKarya[5]} authorColor="#9900ff" extraClass="md:col-span-2 lg:col-span-2 max-md:hidden" />
            <EditorialCard karya={mainKarya[6]} authorColor="#0066cc" extraClass="max-md:hidden" />
            <EditorialCard karya={mainKarya[7]} authorColor="#008080" extraClass="max-md:hidden" />
            <EditorialCard karya={mainKarya[8]} authorColor="#ff3333" extraClass="max-md:hidden" />
          </div>
        </div>
      )}

      {/* =======================================================
          ZONA KATALOG BUKU
          ======================================================= */}
      <section className="w-full bg-[#111111] border-t-[4px] border-[#111111] py-[60px] md:py-[80px] px-[20px] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-[#ccff00] opacity-5 rounded-bl-full pointer-events-none" />

        <div className="max-w-[1440px] mx-auto relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-[40px] md:mb-[60px] gap-[20px]">
            <div>
              <h2 className="font-serif italic font-black text-[3rem] md:text-[4rem] text-[#ccff00] leading-none mb-[10px]">
                Katalog Buku.
              </h2>
              <p className="font-mono text-[#f4f4f0] text-[1rem] tracking-wide uppercase">
                Terbitan Resmi Penerbit Sastra Serkap
              </p>
            </div>

            <Link
              href="/buku"
              className="hidden md:inline-flex items-center gap-[10px] border-[3px] border-[#ccff00] bg-transparent text-[#ccff00] px-[20px] py-[12px] font-mono font-bold uppercase text-[0.85rem] hover:bg-[#ccff00] hover:text-[#111] hover:-translate-y-1 hover:shadow-[6px_6px_0px_#ccff00] transition-all"
            >
              Lihat Semua Buku →
            </Link>
          </div>

          {katalogBuku.length === 0 ? (
            <div className="border-[2px] border-dashed border-[#444] p-[40px] text-center">
              <span className="font-mono text-[#777] font-bold uppercase tracking-widest">
                [ ETALASE BUKU MASIH KOSONG ]
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-[15px] md:gap-[35px]">
              {katalogBuku.map((buku: any) => (
                <div
                  key={buku.id}
                  className="flex flex-col bg-white border-[3px] border-[#111111] group hover:-translate-y-[6px] transition-transform duration-300"
                >
                  <div className="aspect-[3/4] w-full bg-[#222] relative border-b-[3px] border-[#111] overflow-hidden p-[15px] md:p-[25px]">
                    
                    {/* 👉 BADGE STATUS */}
                    <div className="absolute top-0 right-0 bg-[#111] text-[#ccff00] font-mono font-bold text-[0.65rem] uppercase px-[10px] py-[6px] z-20 border-l-[3px] border-b-[3px] border-[#111]">
                      {buku.status || "Telah Terbit"}
                    </div>

                    {buku.sampulUrl ? (
                      <Image
                        src={buku.sampulUrl}
                        alt={buku.judul}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center font-mono text-[#555] text-center text-[0.8rem] px-4">
                        [ TANPA SAMPUL ]
                      </div>
                    )}
                  </div>

                  <div className="p-[15px] md:p-[20px] flex flex-col flex-grow">
                    <h3 className="font-serif font-black text-[1.2rem] md:text-[1.5rem] leading-[1.2] text-[#111] line-clamp-2 mb-[5px]">
                      {buku.judul}
                    </h3>
                    <p className="font-mono text-[0.75rem] font-bold uppercase tracking-wider text-[#666] mb-[15px]">
                      Oleh: {buku.penulis}
                    </p>

                    <div className="mt-auto pt-[15px] border-t-[2px] border-dashed border-[#ccc] flex flex-col gap-[12px]">
                      
                      {/* 👉 LOGIKA HARGA GRID BERANDA */}
                      <div className="flex flex-col gap-[8px]">
                        {/* Soft Cover */}
                        {(buku.hargaSoftCover || buku.hargaAsliSoftCover) && (
                          <div className="flex flex-col leading-tight">
                            <span className="font-mono text-[0.65rem] font-bold text-[#888] tracking-widest">SOFT COVER</span>
                            <div className="flex items-center gap-[6px] flex-wrap">
                              {buku.hargaAsliSoftCover && (
                                <span className="text-[#ff3333] line-through decoration-[2px] font-mono text-[0.75rem] font-bold">
                                  Rp {buku.hargaAsliSoftCover.toLocaleString('id-ID')}
                                </span>
                              )}
                              <span className="font-sans font-black text-[1.1rem] md:text-[1.2rem] text-[#111]">
                                Rp {buku.hargaSoftCover?.toLocaleString('id-ID')}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Hard Cover */}
                        {(buku.hargaHardCover || buku.hargaAsliHardCover) && (
                          <div className={`flex flex-col leading-tight ${(buku.hargaSoftCover || buku.hargaAsliSoftCover) ? "pt-[8px] border-t border-dashed border-[#eee]" : ""}`}>
                            <span className="font-mono text-[0.65rem] font-bold text-[#888] tracking-widest">HARD COVER</span>
                            <div className="flex items-center gap-[6px] flex-wrap">
                              {buku.hargaAsliHardCover && (
                                <span className="text-[#ff3333] line-through decoration-[2px] font-mono text-[0.75rem] font-bold">
                                  Rp {buku.hargaAsliHardCover.toLocaleString('id-ID')}
                                </span>
                              )}
                              <span className="font-sans font-black text-[1.1rem] md:text-[1.2rem] text-[#111]">
                                Rp {buku.hargaHardCover?.toLocaleString('id-ID')}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Belum Ada Harga */}
                        {!buku.hargaSoftCover && !buku.hargaHardCover && !buku.hargaAsliSoftCover && !buku.hargaAsliHardCover && (
                          <span className="font-sans font-black text-[0.9rem] text-[#ff3333]">
                            Harga Belum Ditetapkan
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/buku/${buku.slug}`}
                        className="w-full bg-[#111] text-[#ccff00] text-center font-mono font-bold text-[0.85rem] uppercase py-[10px] border-[2px] border-[#111] hover:bg-[#ccff00] hover:text-[#111] transition-colors block no-underline"
                      >
                        Lihat Detail Buku
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Link
            href="/buku"
            className="md:hidden mt-[30px] flex justify-center items-center gap-[10px] border-[3px] border-[#ccff00] bg-transparent text-[#ccff00] px-[20px] py-[15px] font-mono font-bold uppercase text-[0.85rem] active:bg-[#ccff00] active:text-[#111] transition-colors text-center no-underline"
          >
            + Lihat Semua Buku
          </Link>
        </div>
      </section>
    </>
  );
}
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { getBukuBySlug } from "@/features/public/actions/public";

interface DetailBukuProps {
  params: Promise<{ slug: string }>;
}

// GENERATE SEO METADATA DINAMIS
export async function generateMetadata({ params }: DetailBukuProps): Promise<Metadata> {
  const resolvedParams = await params;
  const result = await getBukuBySlug(resolvedParams.slug);
  const buku = result.data;

  if (!result.success || !buku) {
    return { title: "Buku Tidak Ditemukan | Sastra Serkap" };
  }

  const sinopsisSingkat = buku.sinopsis 
    ? (buku.sinopsis.length > 150 ? buku.sinopsis.substring(0, 150) + "..." : buku.sinopsis)
    : `Buku ${buku.judul} karya ${buku.penulis} terbitan Sastra Serkap.`;

  return {
    title: `${buku.judul} karya ${buku.penulis} | Penerbit Sastra Serkap`,
    description: sinopsisSingkat,
    openGraph: {
      title: buku.judul,
      description: sinopsisSingkat,
      type: "book",
      authors: [buku.penulis],
      images: buku.sampulUrl ? [{ url: buku.sampulUrl, width: 800, height: 1200 }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: buku.judul,
      description: sinopsisSingkat,
      images: buku.sampulUrl ? [buku.sampulUrl] : [],
    },
  };
}

export default async function DetailBukuPage({ params }: DetailBukuProps) {
  const resolvedParams = await params;
  const result = await getBukuBySlug(resolvedParams.slug);
  const buku = result.data;

  if (!result.success || !buku) {
    return (
      <div className="w-full min-h-screen flex flex-col items-center justify-center font-mono text-[#111] bg-[#f4f4f0] p-6 text-center">
        <h1 className="font-serif italic text-3xl font-black mb-4">404 - Buku Raib.</h1>
        <p className="mb-6 font-bold text-[#666]">Buku yang kamu cari tidak ditemukan di rak kami.</p>
        <Link href="/buku" className="px-6 py-3 border-[3px] border-[#111] bg-[#ccff00] font-bold uppercase shadow-[4px_4px_0px_#111] hover:-translate-y-1">
          ← Kembali Ke Katalog
        </Link>
      </div>
    );
  }

  return (
    <div 
      className="w-full font-sans text-[#111] pt-[100px] md:pt-[130px] pb-[100px] selection:bg-[#ccff00] selection:text-[#111]"
      style={{ backgroundColor: "#f4f4f0", minHeight: "100vh" }}
    >
      <main className="max-w-[1000px] mx-auto px-[20px]">
        {/* TOMBOL KEMBALI */}
        <div className="mb-[30px]">
          <Link
            href="/buku"
            className="inline-flex items-center gap-[6px] bg-[#111] text-[#f4f4f0] px-[14px] py-[8px] border-[2px] border-[#111] shadow-[3px_3px_0px_#111] no-underline font-mono font-bold uppercase text-[0.85rem] hover:bg-white hover:text-[#111] transition-all hover:-translate-x-[2px] hover:-translate-y-[2px]"
          >
            ← Kembali ke Katalog
          </Link>
        </div>

        <div className="flex flex-col md:flex-row gap-[40px] md:gap-[60px] items-start">
          
          {/* KOLOM KIRI: FOTO COVER & SPESIFIKASI */}
          <div className="w-full md:w-[400px] shrink-0 flex flex-col gap-[20px]">
            <div className="aspect-[3/4] w-full bg-[#222] relative border-[4px] border-[#111] shadow-[10px_10px_0px_#111] overflow-hidden p-[10px] md:p-[20px]">
              
              {/* 👉 BADGE STATUS */}
              <div className="absolute top-0 right-0 bg-[#111] text-[#ccff00] font-mono font-black text-[0.85rem] uppercase px-[15px] py-[8px] z-20 border-l-[4px] border-b-[4px] border-[#111]">
                {buku.status || "Telah Terbit"}
              </div>

              {buku.sampulUrl ? (
                <Image 
                  src={buku.sampulUrl} 
                  alt={buku.judul} 
                  fill 
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center font-mono text-[#777] font-bold text-[1rem] uppercase border-2 border-dashed border-[#444] m-[20px]">
                  [ TANPA SAMPUL ]
                </div>
              )}
            </div>

            {/* TABEL SPESIFIKASI BUKU */}
            <div className="bg-white border-[3px] border-[#111] p-[20px]">
              <h3 className="font-mono font-black uppercase text-[0.85rem] border-b-[2px] border-[#111] pb-[10px] mb-[15px]">
                Spesifikasi Buku
              </h3>
              <ul className="font-sans text-[0.95rem] font-semibold flex flex-col gap-[10px]">
                <li className="flex justify-between border-b border-dashed border-[#ccc] pb-[5px]">
                  <span className="text-[#666]">Penulis</span>
                  <span className="text-[#111] text-right">{buku.penulis}</span>
                </li>
                <li className="flex justify-between border-b border-dashed border-[#ccc] pb-[5px]">
                  <span className="text-[#666]">ISBN</span>
                  <span className="text-[#111] text-right font-mono">{buku.isbn || "-"}</span>
                </li>
                <li className="flex justify-between border-b border-dashed border-[#ccc] pb-[5px]">
                  <span className="text-[#666]">Tahun Terbit</span>
                  <span className="text-[#111] text-right">{buku.tahunTerbit || "-"}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* KOLOM KANAN: JUDUL, SINOPSIS & TOMBOL BELI */}
          <div className="flex-grow w-full">
            <h1 className="font-serif italic font-black text-[2.5rem] md:text-[3.8rem] leading-[1.1] text-[#111] mb-[10px]">
              {buku.judul}
            </h1>
            <p className="font-mono text-[1rem] md:text-[1.2rem] font-bold uppercase tracking-wider text-[#555] mb-[30px]">
              Karya: <span className="text-[#ff3333]">{buku.penulis}</span>
            </p>

            <div className="font-serif text-[1.1rem] md:text-[1.25rem] leading-[1.8] text-[#222] text-justify mb-[40px] whitespace-pre-wrap">
              {buku.sinopsis || (
                <span className="italic text-[#888]">Sinopsis buku belum tersedia.</span>
              )}
            </div>

            {/* AREA PEMBELIAN (BRUTALIST YELLOW BOX) */}
            <div className="bg-[#ccff00] border-[4px] border-[#111] shadow-[8px_8px_0px_#111] p-[25px] md:p-[35px]">
              <p className="font-mono font-black uppercase text-[0.85rem] text-[#111] tracking-widest mb-[15px]">
                Harga Resmi
              </p>
              
              {/* 👉 LOGIKA HARGA DETAIL BUKU */}
              <div className="flex flex-col gap-[15px] mb-[30px]">
                {/* 1. Harga Soft Cover */}
                {(buku.hargaSoftCover || buku.hargaAsliSoftCover) && (
                  <div className="flex flex-col">
                    <span className="font-mono text-[0.8rem] font-bold text-[#555] tracking-widest uppercase">Soft Cover</span>
                    <div className="flex items-center gap-[10px] flex-wrap">
                      {buku.hargaAsliSoftCover && (
                        <span className="text-[#ff3333] line-through decoration-[2px] font-mono text-[1.1rem] font-bold">
                          Rp {buku.hargaAsliSoftCover.toLocaleString('id-ID')}
                        </span>
                      )}
                      <span className="font-sans font-black text-[2rem] md:text-[2.2rem] text-[#111] leading-none">
                        Rp {buku.hargaSoftCover?.toLocaleString('id-ID') || "..."}
                      </span>
                    </div>
                  </div>
                )}

                {/* 2. Harga Hard Cover */}
                {(buku.hargaHardCover || buku.hargaAsliHardCover) && (
                  <div className={`flex flex-col ${(buku.hargaSoftCover || buku.hargaAsliSoftCover) ? "pt-[15px] border-t-2 border-dashed border-[#888]" : ""}`}>
                    <span className="font-mono text-[0.8rem] font-bold text-[#555] tracking-widest uppercase">Hard Cover</span>
                    <div className="flex items-center gap-[10px] flex-wrap">
                      {buku.hargaAsliHardCover && (
                        <span className="text-[#ff3333] line-through decoration-[2px] font-mono text-[1.1rem] font-bold">
                          Rp {buku.hargaAsliHardCover.toLocaleString('id-ID')}
                        </span>
                      )}
                      <span className="font-sans font-black text-[2rem] md:text-[2.2rem] text-[#111] leading-none">
                        Rp {buku.hargaHardCover?.toLocaleString('id-ID') || "..."}
                      </span>
                    </div>
                  </div>
                )}

                {/* 3. Belum Ada Harga */}
                {!buku.hargaSoftCover && !buku.hargaHardCover && !buku.hargaAsliSoftCover && !buku.hargaAsliHardCover && (
                  <span className="font-sans font-black text-[1.5rem] text-[#111]">
                    Harga Belum Ditetapkan
                  </span>
                )}
              </div>

              <div className="border-t-[3px] border-[#111] pt-[20px]">
                <p className="font-mono font-bold uppercase text-[0.75rem] text-[#555] mb-[15px]">
                  Dapatkan Buku Ini Melalui:
                </p>
                
                <div className="flex flex-col sm:flex-row gap-[10px]">
                  {buku.linkWhatsapp && (
                    <a href={buku.linkWhatsapp} target="_blank" rel="noopener noreferrer" className="flex-1 bg-[#25D366] text-white text-center font-mono font-black text-[0.9rem] uppercase py-[12px] px-[15px] border-[3px] border-[#111] hover:-translate-y-[4px] hover:shadow-[4px_4px_0px_#111] transition-all">
                      Pesan via WA
                    </a>
                  )}
                  {buku.linkShopee && (
                    <a href={buku.linkShopee} target="_blank" rel="noopener noreferrer" className="flex-1 bg-[#EE4D2D] text-white text-center font-mono font-black text-[0.9rem] uppercase py-[12px] px-[15px] border-[3px] border-[#111] hover:-translate-y-[4px] hover:shadow-[4px_4px_0px_#111] transition-all">
                      Shopee
                    </a>
                  )}
                  {buku.linkTokopedia && (
                    <a href={buku.linkTokopedia} target="_blank" rel="noopener noreferrer" className="flex-1 bg-[#00AA5B] text-white text-center font-mono font-black text-[0.9rem] uppercase py-[12px] px-[15px] border-[3px] border-[#111] hover:-translate-y-[4px] hover:shadow-[4px_4px_0px_#111] transition-all">
                      Tokopedia
                    </a>
                  )}
                  {buku.linkTiktok && (
                    <a href={buku.linkTiktok} target="_blank" rel="noopener noreferrer" className="flex-1 bg-[#000000] text-white text-center font-mono font-black text-[0.9rem] uppercase py-[12px] px-[15px] border-[3px] border-[#111] hover:-translate-y-[4px] hover:shadow-[4px_4px_0px_#111] transition-all">
                      TikTok Shop
                    </a>
                  )}

                  {!buku.linkWhatsapp && !buku.linkShopee && !buku.linkTokopedia && !buku.linkTiktok && (
                    <span className="w-full bg-[#111] text-[#f4f4f0] text-center font-mono font-bold text-[0.9rem] uppercase py-[12px] border-[3px] border-[#111] cursor-not-allowed">
                      Pemesanan Belum Tersedia
                    </span>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { getSemuaBuku } from "@/features/public/actions/public";

export const metadata: Metadata = {
  title: "Katalog Buku | Sastra Serkap",
  description: "Jelajahi seluruh buku terbitan resmi dari Penerbit Sastra Serkap. Mendukung pergerakan sastra dan wacana lokal.",
};

export default async function KatalogBukuPage() {
  const result = await getSemuaBuku();
  const katalogBuku = result.data || [];

  return (
    <div 
      className="w-full font-sans text-[#111] pt-[120px] pb-[100px] selection:bg-[#ccff00] selection:text-[#111]"
      style={{ backgroundColor: "#f4f4f0", minHeight: "100vh" }}
    >
      <main className="max-w-[1200px] mx-auto px-[20px]">
        {/* HEADER KATALOG */}
        <header className="mb-[50px] border-b-[4px] border-[#111] pb-[30px] flex flex-col md:flex-row md:items-end justify-between gap-[20px]">
          <div>
            <h1 className="font-serif italic font-black text-[3.5rem] md:text-[5rem] leading-[1] text-[#111] mb-[10px]">
              Katalog Buku.
            </h1>
            <p className="font-mono text-[1rem] md:text-[1.1rem] font-bold uppercase tracking-widest text-[#555]">
              Terbitan Resmi Penerbit Sastra Serkap
            </p>
          </div>
          <div className="bg-[#ccff00] border-[3px] border-[#111] px-[15px] py-[8px] shadow-[4px_4px_0px_#111]">
            <span className="font-mono font-black text-[1rem] uppercase">
              Total: {katalogBuku.length} Judul
            </span>
          </div>
        </header>

        {/* GRID BUKU */}
        {katalogBuku.length === 0 ? (
          <div className="border-[3px] border-dashed border-[#888] bg-white p-[60px] text-center">
            <span className="font-mono text-[#555] font-bold text-[1.2rem] uppercase tracking-widest">
              [ KATALOG BUKU SAAT INI MASIH KOSONG ]
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[25px] md:gap-[35px]">
            {katalogBuku.map((buku: any) => (
              <Link 
                key={buku.id} 
                href={`/buku/${buku.slug}`}
                className="flex flex-col bg-white border-[3px] border-[#111] group hover:-translate-y-[6px] hover:shadow-[8px_8px_0px_#111] transition-all duration-300 no-underline"
              >
                {/* COVER BUKU */}
                <div className="aspect-[3/4] w-full bg-[#222] relative border-b-[3px] border-[#111] overflow-hidden p-[20px]">
                  
                  {/* 👉 BADGE STATUS KECIL */}
                  <div className="absolute top-0 right-0 bg-[#111] text-[#ccff00] font-mono font-bold text-[0.65rem] uppercase px-[8px] py-[4px] z-20 border-l-[3px] border-b-[3px] border-[#111]">
                    {buku.status || "Telah Terbit"}
                  </div>

                  {buku.sampulUrl ? (
                    <Image 
                      src={buku.sampulUrl} 
                      alt={buku.judul} 
                      fill 
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover grayscale-[10%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center font-mono text-[#777] font-bold text-[0.85rem] uppercase border-2 border-dashed border-[#444] m-[20px]">
                      [ TANPA SAMPUL ]
                    </div>
                  )}
                </div>

                {/* INFO BUKU */}
                <div className="p-[20px] flex flex-col flex-grow bg-white text-[#111]">
                  <h2 className="font-serif font-black text-[1.3rem] leading-[1.2] mb-[8px] line-clamp-2">
                    {buku.judul}
                  </h2>
                  <p className="font-mono text-[0.75rem] font-bold uppercase tracking-wider text-[#666] mb-[20px]">
                    Oleh: <span className="text-[#111]">{buku.penulis}</span>
                  </p>

                  <div className="mt-auto pt-[15px] border-t-[2px] border-dashed border-[#ccc] flex flex-col gap-[10px]">
                    
                    {/* 👉 LOGIKA HARGA GRID BUKU */}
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

                    <span className="font-mono text-[0.75rem] font-bold uppercase bg-[#111] text-[#ccff00] px-[8px] py-[6px] text-center w-full mt-[10px]">
                      Lihat Detail →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
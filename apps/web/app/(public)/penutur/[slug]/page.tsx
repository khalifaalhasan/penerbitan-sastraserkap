import Link from "next/link";
import Image from "next/image";
import { getProfilPenutur } from "@/features/public/actions/public";
import { notFound } from "next/navigation";
import { Metadata } from "next";

// FUNGSI INI AKAN MEMBUAT SEO OTOMATIS BERDASARKAN NAMA PENUTUR
// FUNGSI INI AKAN MEMBUAT SEO OTOMATIS BERDASARKAN NAMA PENUTUR
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const result = await getProfilPenutur(resolvedParams.slug);
  const penutur = result.data;

  if (!result.success || !penutur) {
    return {
      title: "Penutur Tidak Ditemukan | Sastra Serkap",
    };
  }

  const defaultDesc = `Jelajahi arsip karya tulis dan album ilustrasi dari ${penutur.nama} di Sastra Serkap.`;
  // Pastikan URL default mengarah ke domain aslimu
  const imageUrl = penutur.fotoUrl || "https://sastraserkap.id/default-og.jpg";

  return {
    title: `${penutur.nama} - Profil Penutur | Sastra Serkap`,
    description: penutur.bioSingkat || defaultDesc,
    openGraph: {
      title: `${penutur.nama} | Sastra Serkap`,
      description: penutur.bioSingkat || defaultDesc,
      url: `https://sastraserkap.id/penutur/${resolvedParams.slug}`,
      siteName: "Sastra Serkap",
      type: "profile",
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 800, // Diubah menjadi rasio persegi (1:1) karena ini foto profil
          alt: `Foto profil ${penutur.nama}`,
        },
      ],
    },
    // TAMBAHAN KHUSUS UNTUK TWITTER (X)
    twitter: {
      card: "summary_large_image",
      title: `${penutur.nama} | Sastra Serkap`,
      description: penutur.bioSingkat || defaultDesc,
      images: [imageUrl],
    },
  };
}

export default async function ProfilPenuturPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  // Menentukan tab mana yang sedang aktif (default: 'tulisan')
  const currentTab = resolvedSearchParams.tab || "tulisan";

  const result = await getProfilPenutur(resolvedParams.slug);
  const penutur = result.data;

  if (!result.success || !penutur) {
    notFound();
  }

  const formatRubrik = (rubrik: string) => {
    return rubrik.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <div
      className="w-full font-sans text-[#111111] p-[20px] pt-[120px] pb-[100px] selection:bg-[#ccff00] selection:text-[#111111]"
      style={{ backgroundColor: "#f4f4f0", minHeight: "100vh" }}
    >
      <main className="max-w-[900px] mx-auto">
        <div className="mb-[30px]">
          <Link
            href="/penutur"
            className="inline-flex items-center gap-[6px] text-[#111111] bg-[#00f0ff] px-[14px] py-[8px] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] no-underline font-mono font-bold uppercase text-[0.85rem] hover:bg-[#111111] hover:text-[#00f0ff] transition-all hover:-translate-x-[2px] hover:-translate-y-[2px]"
          >
            ← Kembali ke Jaring Penutur
          </Link>
        </div>

        {/* KARTU PROFIL UTAMA (PAMFLET NEON) */}
        <section className="bg-[#ccff00] text-[#111111] border-[4px] border-[#111111] shadow-[8px_8px_0px_#111111] p-[30px] flex flex-col md:flex-row md:items-stretch gap-[25px] relative mb-[40px]">
          <div className="absolute -top-[15px] right-[20px] bg-[#111111] text-[#ccff00] px-[15px] py-[5px] text-[0.8rem] font-black uppercase tracking-widest border-[2px] border-[#111111]">
            Penutur Tersertifikasi
          </div>

          {/* MENGGUNAKAN NEXT/IMAGE UNTUK FOTO PROFIL */}
          <div className="relative w-full md:w-[250px] aspect-square md:aspect-auto md:h-[250px] border-[4px] border-[#111] bg-[#111] shrink-0 self-center md:self-start">
            <Image
              src={
                penutur.fotoUrl ||
                "https://placehold.co/400x500/111111/ccff00?text=FOTO"
              }
              alt={penutur.nama}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 250px"
              className="object-cover grayscale contrast-125 hover:grayscale-0 transition-all duration-300"
            />
          </div>

          <div className="flex flex-col justify-center grow">
            <h1 className="font-serif text-[clamp(2.5rem,5vw,4rem)] font-black italic leading-none mb-[15px] lowercase">
              {penutur.nama}
            </h1>

            <p className="font-sans text-[1.05rem] font-semibold leading-[1.6] mb-[20px] border-l-[4px] border-[#111111] pl-[15px]">
              {penutur.bioSingkat ||
                "Penulis ini mendiami teks-teksnya dalam diam tanpa meninggalkan catatan biografi."}
            </p>

            <div className="flex flex-wrap gap-[10px] mt-auto pt-[15px]">
              <div className="bg-[#111] text-white px-[12px] py-[6px] font-mono text-[0.8rem] uppercase font-bold border-[2px] border-[#111]">
                {penutur.karya?.length || 0} Tulisan
              </div>
              <div className="bg-white text-[#111] px-[12px] py-[6px] font-mono text-[0.8rem] uppercase font-bold border-[2px] border-[#111]">
                {penutur.ilustrasi?.length || 0} Ilustrasi
              </div>
            </div>
          </div>
        </section>

        {/* SISTEM TAB BERBASIS URL */}
        <nav className="flex gap-[10px] mb-[30px] border-b-[3px] border-[#111] pb-[15px] overflow-x-auto">
          <Link
            href="?tab=tulisan"
            className={`px-[20px] py-[10px] font-mono font-black uppercase text-[0.95rem] border-[3px] border-[#111] transition-all whitespace-nowrap
              ${
                currentTab === "tulisan"
                  ? "bg-[#111] text-[#ccff00] shadow-[4px_4px_0px_#ccff00] -translate-y-[2px]"
                  : "bg-white text-[#111] hover:bg-[#e6e2d8]"
              }`}
          >
            Karya Tulis
          </Link>
          <Link
            href="?tab=galeri"
            className={`px-[20px] py-[10px] font-mono font-black uppercase text-[0.95rem] border-[3px] border-[#111] transition-all whitespace-nowrap
              ${
                currentTab === "galeri"
                  ? "bg-[#111] text-[#00f0ff] shadow-[4px_4px_0px_#00f0ff] -translate-y-[2px]"
                  : "bg-white text-[#111] hover:bg-[#e6e2d8]"
              }`}
          >
            Album & Ilustrasi
          </Link>
        </nav>

        {/* KONTEN TAB: KARYA TULIS */}
        {currentTab === "tulisan" && (
          <section className="animate-in fade-in duration-500">
            {penutur.karya?.length === 0 ? (
              <div className="text-center font-mono font-bold text-[#777] mt-[20px] border-[2px] border-dashed border-[#888] p-[40px] bg-white/50">
                [ BELUM ADA TULISAN YANG DITERBITKAN OLEH PENUTUR INI ]
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">
                {(penutur.karya ?? []).map((karyaItem: any, index: number) => {
                  const isFeatured = index === 0;

                  return (
                    <Link
                      key={karyaItem.id}
                      href={`/${karyaItem.rubrik.toLowerCase().replace(/_/g, "-")}/${karyaItem.slug}`}
                      className={`flex flex-col border-[3px] border-[#111111] p-[25px_20px] no-underline transition-all duration-200 relative group
                        ${isFeatured ? "bg-[#111111] text-[#f4f4f0]" : "bg-white text-[#111111] hover:border-[#00f0ff] hover:shadow-[6px_6px_0px_#00f0ff] hover:-translate-x-[3px] hover:-translate-y-[3px]"}
                        ${isFeatured && "hover:border-[#ccff00] hover:shadow-[6px_6px_0px_#ccff00] hover:-translate-x-[3px] hover:-translate-y-[3px]"}
                      `}
                    >
                      <div
                        className={`flex justify-between items-center mb-[15px] font-mono text-[0.75rem] font-bold uppercase tracking-widest ${isFeatured ? "text-[#aaa]" : "text-[#888]"}`}
                      >
                        <span
                          className={`px-[8px] py-[4px] rounded-[2px] ${isFeatured ? "bg-[#ccff00] text-[#111111]" : "bg-[#111111] text-[#f4f4f0]"}`}
                        >
                          {formatRubrik(karyaItem.rubrik)}
                        </span>
                        <span>
                          {karyaItem.tanggalTerbit
                            ? new Date(
                                karyaItem.tanggalTerbit,
                              ).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "DRAFT"}
                        </span>
                      </div>

                      <h3 className="font-serif text-[1.6rem] font-bold leading-[1.2] mb-[15px] flex-grow">
                        {karyaItem.judul}
                      </h3>

                      <span
                        className={`text-[0.85rem] font-black uppercase flex items-center gap-[5px] mt-auto ${isFeatured ? "text-[#111] bg-[#ccff00] self-start px-[10px] py-[5px]" : "text-[#00f0ff] group-hover:underline"}`}
                      >
                        Baca Karya →
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* KONTEN TAB: GALERI ILUSTRASI */}
        {currentTab === "galeri" && (
          <section className="animate-in fade-in duration-500">
            {!penutur.ilustrasi || penutur.ilustrasi.length === 0 ? (
              <div className="text-center font-mono font-bold text-[#777] mt-[20px] border-[2px] border-dashed border-[#888] p-[40px] bg-white/50">
                [ BELUM ADA ILUSTRASI YANG DIUNGGAH OLEH KREATOR INI ]
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-[20px]">
                {penutur.ilustrasi.map((img: any) => (
                  <figure
                    key={img.id}
                    className="relative aspect-square border-[3px] border-[#111] shadow-[6px_6px_0px_#111] overflow-hidden group bg-[#e6e2d8]"
                  >
                    <Image
                      src={img.url}
                      alt={img.altText || "Ilustrasi Karya"}
                      fill
                      sizes="(max-width: 768px) 50vw, 33vw"
                      className="object-cover grayscale-[15%] contrast-[1.05] group-hover:scale-110 transition-transform duration-700 ease-in-out"
                    />
                    {/* Caption Muncul Saat Di-hover */}
                    <figcaption className="absolute bottom-0 left-0 right-0 bg-[#111]/90 backdrop-blur-sm text-white p-[10px] translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                      <p
                        className="font-mono text-[0.75rem] font-bold uppercase truncate"
                        title={img.altText}
                      >
                        {img.altText || "Karya Visual Tanpa Judul"}
                      </p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

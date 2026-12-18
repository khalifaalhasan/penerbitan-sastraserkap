import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { getKaryaByEdisiSlug } from "@/features/public/actions/public";
import Pagination from "@/features/public/components/Pagination";
import { notFound } from "next/navigation";

// ============================================================================
// FUNGSI HELPER (Disamakan dengan Beranda)
// ============================================================================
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

// ============================================================================
// KOMPONEN KARTU EDITORIAL (Identik dengan Beranda)
// ============================================================================
const EditorialCard = ({
  karya,
  authorColor = "#ff3333",
}: {
  karya: any;
  authorColor?: string;
}) => {
  if (!karya) return null;

  // Menangkap URL gambar
  const imageUrl =
    karya.ilustrasi && karya.ilustrasi.length > 0
      ? karya.ilustrasi[0].url
      : karya.ilustrasiUrl;

  return (
    <Link
      href={getUrl(karya.rubrik, karya.slug)}
      className="flex flex-col border-[3px] border-[#111] bg-white group hover:-translate-y-[6px] hover:shadow-[8px_8px_0px_#111] transition-all duration-300 no-underline h-full"
    >
      {/* 1. BINGKAI GAMBAR */}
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

      {/* 2. AREA TEKS */}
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

// ============================================================================
// OTOMATISASI SEO (DYNAMIC METADATA)
// ============================================================================
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const result = await getKaryaByEdisiSlug(resolvedParams.slug, 1, 1);
  const edisiInfo = result.edisiInfo;

  if (!result.success || !edisiInfo) {
    return { title: "Edisi Tidak Ditemukan | Sastra Serkap" };
  }

  return {
    title: `Edisi ${edisiInfo.nomorEdisi}: ${edisiInfo.temaJudul} | Sastra Serkap`,
    description: `Baca kumpulan karya tulis, puisi, dan cerpen terkurasi dari Sastra Serkap pada Edisi ${edisiInfo.nomorEdisi} bertajuk "${edisiInfo.temaJudul}".`,
    openGraph: {
      title: `Edisi ${edisiInfo.nomorEdisi}: ${edisiInfo.temaJudul} | Sastra Serkap`,
      description: `Baca kumpulan karya tulis terkurasi pada Edisi ${edisiInfo.nomorEdisi}.`,
    },
  };
}

// ============================================================================
// SERVER COMPONENT UTAMA
// ============================================================================
export default async function DetailEdisiPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const currentPage = resolvedSearchParams.page
    ? parseInt(resolvedSearchParams.page)
    : 1;

  // Menarik data berdasarkan SLUG
  const result = await getKaryaByEdisiSlug(
    resolvedParams.slug,
    currentPage,
    12, // Menampilkan 12 karya per halaman
  );
  const karyaList = result.data || [];
  const edisiInfo = result.edisiInfo;
  const totalPages = result.totalPages || 1;

  if (!result.success || !edisiInfo) {
    notFound();
  }

  // Pilihan warna brutalist untuk variasi nama penulis
  const authorColors = ["#ff3333", "#0066cc", "#9900ff", "#008080", "#ff9900", "#111111"];

  return (
    <div className="w-full bg-[#f4f4f0] min-h-[100dvh] flex flex-col pb-[60px]">
      
      {/* HEADER MERAH SUPER COMPACT */}
      <header className="bg-[#ff3333] pt-[100px] pb-[40px] px-[20px] border-b-[4px] border-[#111111] w-full text-center shrink-0">
        <span className="inline-block bg-[#111] text-[#ccff00] font-mono font-bold uppercase tracking-widest px-[12px] py-[4px] text-[0.8rem] mb-[15px] shadow-[3px_3px_0px_#f4f4f0]">
          Edisi {edisiInfo.nomorEdisi}
        </span>
        <h1 className="font-serif italic lowercase tracking-tight text-white font-black text-[clamp(2.8rem,6vw,5rem)] max-w-[1000px] mx-auto leading-[1.1] mb-[20px]">
          {edisiInfo.temaJudul}
        </h1>
        <Link
          href="/daftar-edisi"
          className="inline-block font-mono text-[0.85rem] font-bold text-white hover:text-[#ccff00] uppercase underline decoration-dashed underline-offset-4 transition-colors"
        >
          ← Kembali ke Arsip Edisi
        </Link>
      </header>

      {/* DAFTAR KARYA (Konsisten dengan Beranda) */}
      <main className="py-[50px] px-[20px] max-w-[1440px] mx-auto grow w-full">
        {karyaList.length === 0 ? (
          <div className="text-center font-mono font-bold text-[#777] mt-[20px] border-[3px] border-dashed border-[#888] p-[40px] bg-white/50 max-w-[600px] mx-auto">
            [ BELUM ADA TULISAN DI DALAM EDISI INI ]
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[30px] lg:gap-[35px]">
            {karyaList.map((karya: any, index: number) => {
              // Rotasi warna untuk nama penulis agar dinamis
              const color = authorColors[index % authorColors.length];
              return (
                <EditorialCard 
                  key={karya.id} 
                  karya={karya} 
                  authorColor={color} 
                />
              );
            })}
          </div>
        )}

        {/* KOMPONEN PAGINASI */}
        {karyaList.length > 0 && (
          <div className="mt-[50px]">
            <Pagination currentPage={currentPage} totalPages={totalPages} />
          </div>
        )}
      </main>
    </div>
  );
}
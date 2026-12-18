import { Metadata } from "next";
import { getKaryaBySlug } from "@/features/public/actions/public";
import Link from "next/link";
import Image from "next/image";

interface BacaKaryaProps {
  params: Promise<{ rubrik: string; slug: string }>;
}

// ============================================================================
// 1. GENERATE METADATA (UNTUK PREVIEW WA / SOSMED / SEO)
// ============================================================================
export async function generateMetadata({
  params,
}: BacaKaryaProps): Promise<Metadata> {
  const resolvedParams = await params;
  const result = await getKaryaBySlug(resolvedParams.slug);

  // Jika karya tidak ditemukan
  if (!result || !result.success || !result.data) {
    return {
      title: "Luput Dari Mata | Sastra Serkap",
      description: "Karya yang kamu cari tidak ada di arsip kami.",
    };
  }

  const karya = result.data;

  // Bersihkan tag HTML dari isiKarya untuk dijadikan deskripsi singkat
  const plainText = karya.isiKarya.replace(/<\/?[^>]+(>|$)/g, "");
  const description =
    plainText.length > 150 ? plainText.substring(0, 150) + "..." : plainText;

  // Tangkap gambar utama
  const gambarUtama =
    karya.ilustrasi && karya.ilustrasi.length > 0 ? karya.ilustrasi[0] : null;
  const imageUrl = gambarUtama?.url || karya.ilustrasiUrl;

  // Format nama rubrik untuk judul
  const rubrikTitle = karya.rubrik
    ? karya.rubrik
        .replace(/_/g, " ")
        .replace(/\b\w/g, (l: string) => l.toUpperCase())
    : "";

  return {
    title: `${karya.judul} - ${rubrikTitle} | Sastra Serkap`,
    description: description,
    openGraph: {
      title: karya.judul,
      description: description,
      url: `https://sastraserkap.id/${resolvedParams.rubrik}/${resolvedParams.slug}`,
      siteName: "Sastra Serkap",
      type: "article",
      authors: karya.penutur?.nama ? [karya.penutur.nama] : [],
      publishedTime: new Date(
        karya.tanggalTerbit || karya.createdAt
      ).toISOString(),
      images: imageUrl
        ? [
            {
              url: imageUrl,
              width: 1200,
              height: 630,
              alt: karya.judul,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: karya.judul,
      description: description,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}

// ============================================================================
// 2. KOMPONEN HALAMAN UTAMA
// ============================================================================
export default async function BacaKaryaPage({ params }: BacaKaryaProps) {
  const resolvedParams = await params;
  const result = await getKaryaBySlug(resolvedParams.slug);

  const karya = result?.success ? result.data : null;
  const error = !karya ? "Karya tidak ditemukan atau belum diterbitkan." : null;

  if (error || !karya) {
    return (
      <div className="w-full min-h-screen flex flex-col items-center justify-center font-mono text-[#111111] bg-[#f4f4f0] p-6 text-center pt-[120px]">
        <h1 className="font-serif italic text-3xl font-black mb-4">
          404 - Luput Dari Mata.
        </h1>
        <p className="mb-6 font-bold text-[#666]">{error}</p>
        <Link
          href={resolvedParams ? `/${resolvedParams.rubrik}` : "/"}
          className="px-6 py-3 border-2 border-[#111] bg-[#ccff00] font-bold uppercase shadow-[4px_4px_0px_#111] hover:-translate-y-1 transition-transform no-underline text-[#111]"
        >
          ← Kembali Ke Arsip
        </Link>
      </div>
    );
  }

  const validDate = karya.tanggalTerbit || karya.createdAt;
  const tanggalTerbitFormatted = validDate
    ? new Date(validDate).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Segera Terbit";

  const rubrikFormatted = karya.rubrik
    ? karya.rubrik.replace(/_/g, " ").toLowerCase()
    : resolvedParams?.rubrik.replace(/-/g, " ");

  const gambarUtama =
    karya.ilustrasi && karya.ilustrasi.length > 0 ? karya.ilustrasi[0] : null;
  const gambarUrl = gambarUtama?.url || karya.ilustrasiUrl;
  const ilustrator = gambarUtama?.ilustrator;

  return (
    <div
      className="w-full font-sans text-[#111111] p-[20px] pt-[100px] md:pt-[130px] pb-[100px] selection:bg-[#ccff00] selection:text-[#111111]"
      style={{ backgroundColor: "#f4f4f0", minHeight: "100vh" }}
    >
      <div className="max-w-[800px] mx-auto">
        <div className="mb-[30px]">
          <Link
            href={`/${resolvedParams?.rubrik || ""}`}
            className="inline-flex items-center gap-[6px] text-[#111111] bg-[#ccff00] px-[14px] py-[8px] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] no-underline font-mono font-bold uppercase text-[0.85rem] hover:bg-[#111111] hover:text-[#ccff00] transition-all hover:-translate-x-[2px] hover:-translate-y-[2px]"
          >
            ← Kembali ke <span className="capitalize">{rubrikFormatted}</span>
          </Link>
        </div>

        {gambarUrl && (
          <figure className="mb-[40px] w-full">
            <div className="w-full overflow-hidden border-[4px] border-[#111111] shadow-[8px_8px_0px_#111111] bg-[#e6e2d8] group">
              <Image
                src={gambarUrl}
                alt={gambarUtama?.altText || karya.judul}
                width={1200}
                height={800}
                sizes="(max-width: 768px) 100vw, 800px"
                className="w-full h-auto block grayscale-[15%] contrast-[1.05] group-hover:scale-105 transition-transform duration-700 ease-in-out"
              />
            </div>

            {ilustrator && (
              <figcaption className="mt-3 text-right font-mono text-[0.75rem] text-[#666] font-bold uppercase tracking-wider">
                Ilustrasi oleh:{" "}
                {ilustrator.nama === "Arsip Sastra Serkap" ? (
                  <span className="text-[#111]">{ilustrator.nama}</span>
                ) : (
                  <Link
                    href={`/penutur/${ilustrator.slug}`}
                    className="text-[#111] hover:text-[#ccff00] hover:bg-[#111] px-[4px] py-[2px] transition-colors underline decoration-[#ccff00] decoration-2 underline-offset-[3px]"
                  >
                    {ilustrator.nama}
                  </Link>
                )}
              </figcaption>
            )}
          </figure>
        )}

        <header className="mb-[40px] text-left">
          <h1 className="font-serif text-[clamp(2.2rem,5vw,4.5rem)] font-black leading-[1.1] text-[#111111] mb-[20px] break-words italic">
            {karya.judul}
          </h1>

          <div className="flex flex-nowrap justify-center items-center gap-[4px] md:gap-[10px] font-mono text-[clamp(0.5rem,2vw,0.85rem)] text-[#555555] border-y-[2px] border-[#111111] py-[10px] md:py-[12px] px-[5px] md:px-[20px] w-full bg-white shadow-[4px_4px_0px_#111111] overflow-hidden">
            <div className="flex items-center gap-[4px] md:gap-[6px] whitespace-nowrap shrink-0">
              <span className="uppercase tracking-[1px]">Oleh:</span>
              {karya.penutur?.nama === "Arsip Sastra Serkap" ? (
                <span className="font-black uppercase text-[#111111] bg-[#ccff00] px-[4px] md:px-[6px] py-[2px]">
                  {karya.penutur.nama}
                </span>
              ) : (
                <Link
                  href={
                    karya.penutur?.slug ? `/penutur/${karya.penutur.slug}` : "#"
                  }
                  className="font-black uppercase text-[#111111] bg-[#ccff00] px-[4px] md:px-[6px] py-[2px] hover:underline no-underline"
                >
                  {karya.penutur?.nama || "Dari Redaksi"}
                </Link>
              )}
            </div>

            <span className="text-[#888] shrink-0">•</span>

            <div className="flex items-center gap-[4px] md:gap-[6px] whitespace-nowrap shrink-0">
              <span className="uppercase tracking-[1px] hidden sm:inline">
                Terbit:
              </span>
              <span className="font-bold uppercase text-[#111111]">
                {tanggalTerbitFormatted}
              </span>
            </div>

            <span className="text-[#888] shrink-0">•</span>

            <div className="flex items-center gap-[4px] md:gap-[6px] whitespace-nowrap shrink-0">
              <span className="uppercase tracking-[1px] hidden sm:inline">
                Rubrik:
              </span>
              <span className="font-bold uppercase text-[#111111] capitalize bg-[#111] text-[#ccff00] px-[4px] md:px-[6px] py-[2px]">
                {rubrikFormatted}
              </span>
            </div>
          </div>
        </header>

        <article
          className="font-serif text-[1.15rem] md:text-[1.25rem] leading-[1.85] text-[#222222] mb-[80px] text-justify break-words
                     [&>p:first-of-type]::first-letter:float-left 
                     [&>p:first-of-type]::first-letter:text-[4.5rem] 
                     [&>p:first-of-type]::first-letter:leading-[0.8] 
                     [&>p:first-of-type]::first-letter:pr-[12px] 
                     [&>p:first-of-type]::first-letter:pt-[6px] 
                     [&>p:first-of-type]::first-letter:text-[#111111] 
                     [&>p:first-of-type]::first-letter:font-black 
                     [&>p:first-of-type]::first-letter:italic
                     [&>p]:mb-[25px] 
                     [&>h1]:font-serif [&>h1]:text-[2.2rem] [&>h1]:font-black [&>h1]:mb-[20px] [&>h1]:mt-[45px] [&>h1]:leading-[1.2] [&>h1]:text-[#111]
                     [&>h2]:font-serif [&>h2]:text-[1.8rem] [&>h2]:font-bold [&>h2]:mb-[15px] [&>h2]:mt-[35px] [&>h2]:leading-[1.3] [&>h2]:text-[#111]
                     [&>h3]:font-serif [&>h3]:text-[1.5rem] [&>h3]:font-bold [&>h3]:mb-[15px] [&>h3]:mt-[30px] [&>h3]:leading-[1.4] [&>h3]:text-[#111]
                     [&>ul]:list-disc [&>ul]:pl-[30px] [&>ul]:mb-[25px] [&>ul>li]:mb-[10px] [&>ul>li]:pl-[5px]
                     [&>ol]:list-decimal [&>ol]:pl-[30px] [&>ol]:mb-[25px] [&>ol>li]:mb-[10px] [&>ol>li]:pl-[5px]
                     [&_strong]:font-black [&_strong]:text-[#111]
                     [&_b]:font-black [&_b]:text-[#111]
                     [&_em]:italic [&_i]:italic
                     [&_s]:line-through [&_strike]:line-through [&_del]:line-through [&_s]:decoration-2 [&_s]:decoration-[#ff3333]
                     [&>blockquote]:border-l-[6px] [&>blockquote]:border-[#ccff00] [&>blockquote]:bg-[#111] [&>blockquote]:text-[#f4f4f0] [&>blockquote]:p-[25px] [&>blockquote]:mb-[25px] [&>blockquote]:font-serif [&>blockquote]:italic [&>blockquote]:text-[1.3rem]
                     [&_a]:text-[#ff3333] [&_a]:underline [&_a]:decoration-2 [&_a]:underline-offset-[3px] hover:[&_a]:text-[#111] hover:[&_a]:bg-[#ccff00] [&_a]:transition-colors"
          dangerouslySetInnerHTML={{ __html: karya.isiKarya }}
        />

        {karya.penutur && karya.penutur.nama !== "Arsip Sastra Serkap" && (
          <aside className="bg-[#ccff00] text-[#111111] border-[4px] border-[#111111] shadow-[8px_8px_0px_#111111] p-[30px] flex flex-col md:flex-row md:items-start gap-[25px] relative overflow-hidden group">
            <div className="relative w-[110px] h-[110px] shrink-0 border-[3px] border-[#111] bg-[#111]">
              <Image
                src={
                  karya.penutur.fotoUrl ||
                  "https://placehold.co/150x150/111/fff?text=PENUTUR"
                }
                alt={karya.penutur.nama}
                fill
                sizes="110px"
                className="object-cover grayscale contrast-125 group-hover:grayscale-0 transition-all duration-300"
              />
            </div>

            <div className="flex flex-col grow">
              <div className="flex justify-between items-center border-b-[2px] border-[#111] pb-[6px] mb-[12px]">
                <span className="font-mono text-[0.8rem] font-black uppercase tracking-wider">
                  Tentang Penutur
                </span>

                <Link
                  href={`/penutur/${karya.penutur.slug}`}
                  className="font-mono text-[0.75rem] font-bold uppercase bg-[#111] text-[#ccff00] px-[8px] py-[3px] no-underline hover:bg-white hover:text-[#111] transition-colors"
                >
                  Lihat Semua Karya →
                </Link>
              </div>

              <Link
                href={`/penutur/${karya.penutur.slug}`}
                className="no-underline text-[#111111] w-fit"
              >
                <h3 className="font-serif text-[2.2rem] font-black italic mb-[10px] leading-none hover:underline">
                  {karya.penutur.nama}
                </h3>
              </Link>

              <p className="font-sans text-[0.95rem] font-semibold leading-[1.6] text-[#222]">
                {karya.penutur.bioSingkat ||
                  "Penulis ini mendiami teks-teksnya dalam diam tanpa meninggalkan catatan biografi."}
              </p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

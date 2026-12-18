import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"

import { apiFetch } from "@/lib/server-api"

export const dynamic = "force-dynamic"

type CatalogDetail = {
  id: string
  slug: string
  title: string
  type: string
  coverImageUrl: string | null
  authorName: string
  description: string
  detail: Record<string, unknown> | null
  publishedAt: string
  author: { id: string; name: string }
}

export default async function KatalogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  let entry: CatalogDetail

  try {
    entry = await apiFetch<CatalogDetail>(`/api/v1/catalog/${slug}`)
  } catch {
    notFound()
  }

  return (
    <div className="min-h-screen bg-bg-dark px-5 py-10 text-[#f4f4f0]">
      <div className="mx-auto max-w-5xl">
        <Link href="/katalog" className="font-mono text-sm text-c-lime">← Kembali ke katalog</Link>
        <div className="mt-6 grid gap-8 md:grid-cols-[280px_1fr]">
          <div className="relative aspect-[3/4] border-2 border-[#333] bg-bg-panel">
            {entry.coverImageUrl ? (
              <Image src={entry.coverImageUrl} alt={entry.title} fill className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center p-8 text-center font-serif text-3xl italic text-[#555]">{entry.title}</div>
            )}
          </div>
          <div className="space-y-5">
            <p className="font-mono text-xs uppercase tracking-[2px] text-c-lime">{entry.type}</p>
            <h1 className="font-serif text-5xl font-black italic">{entry.title}</h1>
            <p className="text-lg text-[#bbb]">oleh {entry.authorName}</p>
            <p className="text-sm text-[#777]">Terbit {new Date(entry.publishedAt).toLocaleDateString("id-ID")}</p>
            <p className="whitespace-pre-wrap leading-relaxed text-[#ddd]">{entry.description}</p>
            {entry.detail && (
              <dl className="grid gap-3 border-t-2 border-[#333] pt-5 font-mono text-sm sm:grid-cols-2">
                {Object.entries(entry.detail).filter(([, value]) => value != null && value !== "").map(([key, value]) => (
                  <div key={key}>
                    <dt className="text-[#777]">{key}</dt>
                    <dd>{String(value)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

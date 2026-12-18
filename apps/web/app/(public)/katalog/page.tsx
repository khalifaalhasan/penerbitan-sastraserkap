import Image from "next/image"
import Link from "next/link"

import { apiFetch } from "@/lib/server-api"

export const dynamic = "force-dynamic"

type CatalogEntry = {
  id: string
  slug: string
  title: string
  type: string
  coverImageUrl: string | null
  authorName: string
  detail: Record<string, unknown> | null
  publishedAt: string
}

export default async function KatalogPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; type?: string; page?: string }>
}) {
  const params = await searchParams
  const query = new URLSearchParams({ limit: "24", page: params.page ?? "1" })
  if (params.q) query.set("q", params.q)
  if (params.type) query.set("type", params.type)
  const result = await apiFetch<{ data: CatalogEntry[] }>(`/api/v1/catalog?${query.toString()}`)

  return (
    <div className="min-h-screen bg-bg-dark px-5 py-10 text-[#f4f4f0]">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-[2px] text-c-lime">Katalog Penerbitan</p>
          <h1 className="font-serif text-5xl font-black italic">Karya Terbit</h1>
          <p className="mt-3 max-w-2xl text-[#aaa]">Karya yang telah melalui proses kurasi dan diterbitkan oleh Serkap.</p>
        </div>

        <form className="flex flex-wrap gap-3">
          <input name="q" defaultValue={params.q} placeholder="Cari judul..." className="min-w-64 flex-1 border-2 border-[#444] bg-bg-panel px-4 py-3 outline-none focus:border-c-lime" />
          <select name="type" defaultValue={params.type ?? ""} className="border-2 border-[#444] bg-bg-panel px-4 py-3">
            <option value="">Semua jenis</option>
            <option value="SASTRA">Sastra</option>
            <option value="PUISI">Puisi</option>
          </select>
          <button className="border-2 border-[#111] bg-c-lime px-5 py-3 font-mono font-bold text-[#111]">Cari</button>
        </form>

        {result.data.length === 0 ? (
          <p className="border-2 border-[#333] bg-bg-panel p-8 text-[#aaa]">Belum ada karya yang cocok.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.map((entry) => (
              <Link key={entry.id} href={`/katalog/${entry.slug}`} className="group border-2 border-[#333] bg-bg-panel hover:border-c-lime">
                <div className="relative aspect-[3/4] overflow-hidden bg-[#222]">
                  {entry.coverImageUrl ? (
                    <Image src={entry.coverImageUrl} alt={entry.title} fill className="object-cover transition group-hover:scale-105" />
                  ) : (
                    <div className="flex h-full items-center justify-center p-6 text-center font-serif text-2xl italic text-[#555]">{entry.title}</div>
                  )}
                </div>
                <div className="space-y-2 p-5">
                  <p className="font-mono text-xs uppercase text-c-lime">{entry.type}</p>
                  <h2 className="font-serif text-2xl font-bold group-hover:text-c-lime">{entry.title}</h2>
                  <p className="text-sm text-[#aaa]">oleh {entry.authorName}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

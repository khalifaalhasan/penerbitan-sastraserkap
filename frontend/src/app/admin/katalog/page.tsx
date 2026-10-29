import { CatalogEditor } from "@/components/admin/CatalogEditor"
import { apiFetch } from "@/lib/api"

export const dynamic = "force-dynamic"

type Entry = {
  id: string
  slug: string
  title: string
  coverImageUrl: string | null
}

export default async function AdminKatalogPage() {
  const result = await apiFetch<{ data: Entry[] }>("/api/v1/catalog?limit=100")

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[2px] text-c-lime">Katalog</p>
        <h1 className="font-serif text-4xl font-bold">Katalog Terbit</h1>
        <p className="mt-2 text-[#aaa]">Kelola slug dan sampul karya yang sudah disetujui.</p>
      </div>
      <CatalogEditor entries={result.data} />
    </div>
  )
}

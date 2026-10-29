"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { clientApi } from "@/lib/client-api"

type Entry = {
  id: string
  slug: string
  title: string
  coverImageUrl: string | null
}

export function CatalogEditor({ entries }: { entries: Entry[] }) {
  const router = useRouter()
  const [drafts, setDrafts] = useState(() =>
    Object.fromEntries(entries.map((entry) => [entry.id, { slug: entry.slug, coverImageUrl: entry.coverImageUrl ?? "" }]))
  )
  const [message, setMessage] = useState("")

  const save = async (id: string) => {
    const draft = drafts[id]
    setMessage("")

    try {
      await clientApi(`/api/v1/catalog/${id}`, {
        method: "PATCH",
        body: { slug: draft.slug, coverImageUrl: draft.coverImageUrl || null }
      })
      setMessage("Perubahan katalog disimpan.")
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Gagal menyimpan.")
    }
  }

  if (entries.length === 0) {
    return <p className="border-2 border-[#333] bg-bg-panel p-8 text-[#aaa]">Belum ada karya terbit.</p>
  }

  return (
    <div className="space-y-4">
      {message && <p className="font-mono text-sm text-c-lime">{message}</p>}
      {entries.map((entry) => (
        <div key={entry.id} className="grid gap-3 border-2 border-[#333] bg-bg-panel p-5 md:grid-cols-[1fr_1fr_auto]">
          <div>
            <p className="font-mono text-xs text-[#777]">Judul</p>
            <p className="font-serif text-xl">{entry.title}</p>
          </div>
          <div className="space-y-2">
            <input
              value={drafts[entry.id].slug}
              onChange={(event) => setDrafts((current) => ({ ...current, [entry.id]: { ...current[entry.id], slug: event.target.value } }))}
              placeholder="slug"
              className="w-full border border-[#444] bg-bg-dark px-3 py-2 font-mono text-sm"
            />
            <input
              value={drafts[entry.id].coverImageUrl}
              onChange={(event) => setDrafts((current) => ({ ...current, [entry.id]: { ...current[entry.id], coverImageUrl: event.target.value } }))}
              placeholder="URL sampul"
              className="w-full border border-[#444] bg-bg-dark px-3 py-2 font-mono text-sm"
            />
          </div>
          <button onClick={() => void save(entry.id)} className="self-end border-2 border-[#111] bg-c-lime px-4 py-2 font-mono text-sm font-bold text-[#111]">
            Simpan
          </button>
        </div>
      ))}
    </div>
  )
}

"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { clientApi, clientUpload, ClientApiError } from "@/lib/client-api"

export default function NaskahBaruPage() {
  const router = useRouter()
  const [type, setType] = useState<"SASTRA" | "PUISI">("SASTRA")
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(formData: FormData, isDraft: boolean) {
    setLoading(true)
    setError(null)

    try {
      const uploaded = file ? await clientUpload(file) : null
      const title = String(formData.get("title") ?? "").trim()
      const description = String(formData.get("description") ?? "").trim()
      const penName = String(formData.get("penName") ?? "").trim()
      const bio = String(formData.get("bio") ?? "").trim()
      const phone = String(formData.get("phone") ?? "").trim()

      if (title.length < 3) throw new Error("Judul minimal 3 karakter.")
      if (description.length < 10) throw new Error("Deskripsi minimal 10 karakter.")
      if (!isDraft && !uploaded) throw new Error("Pilih berkas naskah terlebih dahulu.")

      const detail =
        type === "SASTRA"
          ? {
              genre: String(formData.get("genre") ?? "").trim(),
              pageCount: Number(formData.get("pageCount") ?? 0),
              language: String(formData.get("language") ?? "").trim() || undefined,
              isbn: String(formData.get("isbn") ?? "").trim() || undefined
            }
          : {
              theme: String(formData.get("theme") ?? "").trim(),
              stanzaCount: Number(formData.get("stanzaCount") ?? 0) || undefined,
              wordCount: Number(formData.get("wordCount") ?? 0) || undefined
            }

      const isComplete =
        type === "SASTRA"
          ? Boolean(detail.genre) && Number(detail.pageCount) > 0
          : Boolean(detail.theme)

      if (!isDraft && !isComplete) {
        throw new Error("Lengkapi detail naskah sebelum mengirim.")
      }

      await clientApi("/api/v1/submissions", {
        method: "POST",
        body: {
          title,
          description,
          type,
          isDraft,
          ...(uploaded ? { fileUrl: uploaded.url, fileName: uploaded.fileName } : {}),
          authorBio: {
            ...(penName ? { penName } : {}),
            ...(bio ? { bio } : {}),
            ...(phone ? { phone } : {})
          },
          ...(isComplete
            ? type === "SASTRA"
              ? { sastraDetail: detail }
              : { puisiDetail: detail }
            : {})
        }
      })

      router.push("/akun/naskah")
      router.refresh()
    } catch (cause) {
      setError(
        cause instanceof ClientApiError || cause instanceof Error
          ? cause.message
          : "Gagal menyimpan naskah."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault()
        void submit(new FormData(event.currentTarget), false)
      }}
    >
      <div>
        <p className="font-mono text-xs uppercase tracking-[2px] text-c-lime">Naskah Baru</p>
        <h1 className="font-serif text-4xl font-bold">Kirim Karya</h1>
        <p className="mt-2 text-[#aaa]">Simpan sebagai draft atau langsung kirim ke redaksi.</p>
      </div>

      {error ? <p className="border-2 border-c-red bg-[#2a0a0a] p-4 text-sm text-c-red">{error}</p> : null}

      <div className="grid gap-5 border-2 border-[#333] bg-bg-panel p-5 md:grid-cols-2">
        <label className="md:col-span-2">
          <span className="font-mono text-xs uppercase text-[#999]">Judul</span>
          <input name="title" required className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3 outline-none focus:border-c-lime" />
        </label>
        <label className="md:col-span-2">
          <span className="font-mono text-xs uppercase text-[#999]">Deskripsi / Sinopsis</span>
          <textarea name="description" required rows={5} className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3 outline-none focus:border-c-lime" />
        </label>
        <label>
          <span className="font-mono text-xs uppercase text-[#999]">Jenis Naskah</span>
          <select value={type} onChange={(event) => setType(event.target.value as "SASTRA" | "PUISI")} className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3">
            <option value="SASTRA">Sastra</option>
            <option value="PUISI">Puisi</option>
          </select>
        </label>
        <label>
          <span className="font-mono text-xs uppercase text-[#999]">Berkas (PDF/DOC/DOCX)</span>
          <input type="file" accept=".pdf,.doc,.docx" onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3 text-sm" />
        </label>

        <label>
          <span className="font-mono text-xs uppercase text-[#999]">Nama Pena</span>
          <input name="penName" className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3" />
        </label>
        <label>
          <span className="font-mono text-xs uppercase text-[#999]">Telepon</span>
          <input name="phone" className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3" />
        </label>
        <label className="md:col-span-2">
          <span className="font-mono text-xs uppercase text-[#999]">Bio Singkat</span>
          <textarea name="bio" rows={3} className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3" />
        </label>
      </div>

      <div className="grid gap-5 border-2 border-[#333] bg-bg-panel p-5 md:grid-cols-2">
        {type === "SASTRA" ? (
          <>
            <label>
              <span className="font-mono text-xs uppercase text-[#999]">Genre</span>
              <input name="genre" className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3" />
            </label>
            <label>
              <span className="font-mono text-xs uppercase text-[#999]">Jumlah Halaman</span>
              <input name="pageCount" type="number" min={1} className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3" />
            </label>
            <label>
              <span className="font-mono text-xs uppercase text-[#999]">Bahasa</span>
              <input name="language" defaultValue="Indonesia" className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3" />
            </label>
            <label>
              <span className="font-mono text-xs uppercase text-[#999]">ISBN (opsional)</span>
              <input name="isbn" className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3" />
            </label>
          </>
        ) : (
          <>
            <label>
              <span className="font-mono text-xs uppercase text-[#999]">Tema</span>
              <input name="theme" className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3" />
            </label>
            <label>
              <span className="font-mono text-xs uppercase text-[#999]">Jumlah Bait</span>
              <input name="stanzaCount" type="number" min={0} className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3" />
            </label>
            <label>
              <span className="font-mono text-xs uppercase text-[#999]">Jumlah Kata</span>
              <input name="wordCount" type="number" min={0} className="mt-2 w-full border-2 border-[#444] bg-[#111] p-3" />
            </label>
          </>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <button disabled={loading} className="border-2 border-[#111] bg-c-lime px-6 py-3 font-mono font-bold text-[#111] disabled:opacity-50">
          {loading ? "Menyimpan..." : "Kirim Naskah"}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={(event) => {
            const form = event.currentTarget.closest("form")
            if (form) void submit(new FormData(form), true)
          }}
          className="border-2 border-[#555] px-6 py-3 font-mono text-[#ddd]
 disabled:opacity-50"
        >
          Simpan Draft
        </button>
      </div>
    </form>
  )
}

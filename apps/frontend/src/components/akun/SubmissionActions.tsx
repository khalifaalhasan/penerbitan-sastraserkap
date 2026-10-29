"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { clientApi, clientUpload, ClientApiError } from "@/lib/client-api"

export function SubmissionActions({
  id,
  status,
  hasFile
}: {
  id: string
  status: string
  hasFile: boolean
}) {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [note, setNote] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (status !== "DRAFT" && status !== "ACTION_REQUIRED") return null

  async function run() {
    setLoading(true)
    setError(null)

    try {
      if (!file && !(status === "DRAFT" && hasFile)) {
        throw new Error("Pilih berkas naskah terlebih dahulu.")
      }

      const uploaded = file ? await clientUpload(file) : null

      if (status === "DRAFT") {
        await clientApi(`/api/v1/submissions/${id}`, {
          method: "PATCH",
          body: {
            isDraft: false,
            ...(uploaded ? { fileUrl: uploaded.url, fileName: uploaded.fileName } : {})
          }
        })
      } else {
        if (!uploaded) throw new Error("Pilih berkas revisi terlebih dahulu.")
        await clientApi(`/api/v1/submissions/${id}/resubmit`, {
          method: "POST",
          body: {
            fileUrl: uploaded.url,
            fileName: uploaded.fileName,
            ...(note.trim() ? { note: note.trim() } : {})
          }
        })
      }

      router.refresh()
    } catch (cause) {
      setError(
        cause instanceof ClientApiError || cause instanceof Error
          ? cause.message
          : "Gagal memperbarui naskah."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3 border-2 border-c-lime/50 bg-[#1d2400] p-5">
      <h2 className="font-serif text-xl text-c-lime">
        {status === "DRAFT" ? "Kirim Naskah" : "Kirim Revisi"}
      </h2>
      {error ? <p className="text-sm text-c-red">{error}</p> : null}
      <input
        type="file"
        accept=".pdf,.doc,.docx"
        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        className="block w-full border-2 border-[#555] bg-[#111] p-3 text-sm"
      />
      {status === "ACTION_REQUIRED" ? (
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          placeholder="Catatan untuk editor (opsional)"
          className="block w-full border-2 border-[#555] bg-[#111] p-3 text-sm"
        />
      ) : null}
      <button
        type="button"
        disabled={loading}
        onClick={() => void run()}
        className="border-2 border-[#111] bg-c-lime px-5 py-2 font-mono font-bold text-[#111] disabled:opacity-50"
      >
        {loading ? "Mengirim..." : status === "DRAFT" ? "Kirim ke Redaksi" : "Kirim Revisi"}
      </button>
    </div>
  )
}

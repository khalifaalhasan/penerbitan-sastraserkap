"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { clientApi } from "@/lib/client-api"

const transitions: Record<string, string[]> = {
  AWAITING_REVIEW: ["IN_REVIEW"],
  RESUBMITTED: ["IN_REVIEW", "REJECTED"],
  IN_REVIEW: ["APPROVED", "ACTION_REQUIRED", "REJECTED"]
}

const labels: Record<string, string> = {
  IN_REVIEW: "Mulai Review",
  APPROVED: "Setujui & Terbitkan",
  ACTION_REQUIRED: "Minta Perbaikan",
  REJECTED: "Tolak"
}

export function ReviewActions({ id, status }: { id: string; status: string }) {
  const router = useRouter()
  const [note, setNote] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const options = transitions[status] ?? []

  const submit = async (nextStatus: string) => {
    if (["ACTION_REQUIRED", "REJECTED"].includes(nextStatus) && !note.trim()) {
      setError("Catatan wajib diisi untuk keputusan ini.")
      return
    }

    setLoading(true)
    setError("")

    try {
      await clientApi(`/api/v1/submissions/${id}/status`, {
        method: "PATCH",
        body: { status: nextStatus, ...(note.trim() ? { note: note.trim() } : {}) }
      })
      setNote("")
      router.refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal mengubah status.")
    } finally {
      setLoading(false)
    }
  }

  if (options.length === 0) {
    return <p className="font-mono text-sm text-[#777]">Tidak ada aksi untuk status ini.</p>
  }

  return (
    <div className="space-y-3 border-2 border-[#333] bg-bg-panel p-5">
      <h2 className="font-serif text-2xl">Keputusan Editorial</h2>
      <textarea
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Catatan untuk penulis (wajib untuk minta perbaikan / tolak)"
        rows={4}
        className="w-full border-2 border-[#444] bg-bg-dark p-3 text-sm outline-none focus:border-c-lime"
      />
      {error && <p className="font-mono text-sm text-c-red">{error}</p>}
      <div className="flex flex-wrap gap-3">
        {options.map((option) => (
          <button
            key={option}
            disabled={loading}
            onClick={() => void submit(option)}
            className={`border-2 px-4 py-2 font-mono text-sm font-bold disabled:opacity-50 ${
              option === "REJECTED" || option === "ACTION_REQUIRED"
                ? "border-c-red text-c-red"
                : "border-[#111] bg-c-lime text-[#111]"
            }`}
          >
            {labels[option] ?? option}
          </button>
        ))}
      </div>
    </div>
  )
}

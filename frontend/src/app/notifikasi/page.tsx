"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

import { clientApi } from "@/lib/client-api"

type Notification = {
  id: string
  type: string
  title: string
  message: string
  relatedSubmissionId: string | null
  isRead: boolean
  createdAt: string
}

export default function NotifikasiPage() {
  const [items, setItems] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      const result = await clientApi<{ data: Notification[] }>("/api/v1/notifications?limit=100")
      setItems(result.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const markRead = async (id: string) => {
    await clientApi(`/api/v1/notifications/${id}/read`, { method: "PATCH" })
    setItems((current) => current.map((item) => (item.id === id ? { ...item, isRead: true } : item)))
  }

  return (
    <div className="min-h-screen bg-bg-dark px-5 py-10 text-[#f4f4f0]">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[2px] text-c-lime">Kotak Masuk</p>
          <h1 className="font-serif text-4xl font-bold">Notifikasi</h1>
        </div>
        {loading ? (
          <p className="text-[#aaa]">Memuat...</p>
        ) : items.length === 0 ? (
          <p className="border-2 border-[#333] bg-bg-panel p-8 text-[#aaa]">Belum ada notifikasi.</p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.id} className={`border-2 p-5 ${item.isRead ? "border-[#333] bg-bg-panel" : "border-c-lime bg-[#151a0a]"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs uppercase text-c-lime">{item.type.replaceAll("_", " ")}</p>
                    <h2 className="mt-1 font-serif text-xl">{item.title}</h2>
                    <p className="mt-2 text-sm text-[#bbb]">{item.message}</p>
                    <p className="mt-2 font-mono text-xs text-[#777]">{new Date(item.createdAt).toLocaleString("id-ID")}</p>
                  </div>
                  <div className="flex gap-2">
                    {item.relatedSubmissionId && (
                      <Link href={`/akun/naskah/${item.relatedSubmissionId}`} className="border border-[#555] px-3 py-2 font-mono text-xs hover:border-c-lime">
                        Buka Naskah
                      </Link>
                    )}
                    {!item.isRead && (
                      <button onClick={() => void markRead(item.id)} className="bg-c-lime px-3 py-2 font-mono text-xs font-bold text-[#111]">
                        Tandai Dibaca
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

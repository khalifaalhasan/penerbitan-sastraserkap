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

export default function AdminNotifikasiPage() {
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
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[2px] text-c-lime">Kotak Surel</p>
        <h1 className="font-serif text-4xl font-bold">Notifikasi Editorial</h1>
      </div>
      {loading ? (
        <p className="text-[#aaa]">Memuat...</p>
      ) : items.length === 0 ? (
        <p className="border-2 border-[#333] bg-bg-panel p-8 text-[#aaa]">Belum ada notifikasi.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className={`border-2 p-5 ${item.isRead ? "border-[#333] bg-bg-panel" : "border-c-lime bg-[#151a0a]"}`}>
              <p className="font-mono text-xs uppercase text-c-lime">{item.type.replaceAll("_", " ")}</p>
              <h2 className="mt-1 font-serif text-xl">{item.title}</h2>
              <p className="mt-2 text-sm text-[#bbb]">{item.message}</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {item.relatedSubmissionId && <Link href={`/admin/naskah/${item.relatedSubmissionId}`} className="font-mono text-sm text-c-lime">Buka naskah →</Link>}
                {!item.isRead && <button onClick={() => void markRead(item.id)} className="font-mono text-sm text-c-lime">Tandai dibaca</button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

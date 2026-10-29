import Link from "next/link"

import { apiFetch } from "@/lib/api"

export const dynamic = "force-dynamic"

type Submission = {
  id: string
  title: string
  type: string
  status: string
  authorName: string
  updatedAt: string
}

const labels: Record<string, string> = {
  DRAFT: "Draft",
  AWAITING_REVIEW: "Menunggu Review",
  IN_REVIEW: "Direview",
  APPROVED: "Disetujui",
  ACTION_REQUIRED: "Perlu Perbaikan",
  REJECTED: "Ditolak",
  RESUBMITTED: "Dikirim Ulang"
}

export default async function AdminNaskahPage() {
  const result = await apiFetch<{ data: Submission[] }>("/api/v1/submissions?limit=100")

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[2px] text-c-lime">Editorial</p>
        <h1 className="font-serif text-4xl font-bold">Naskah Masuk</h1>
        <p className="mt-2 text-[#aaa]">Review, beri catatan, dan putuskan naskah penulis.</p>
      </div>
      <div className="overflow-x-auto border-2 border-[#333] bg-bg-panel">
        <table className="w-full text-left text-sm">
          <thead className="border-b-2 border-[#333] font-mono text-xs uppercase text-[#888]">
            <tr>
              <th className="p-4">Judul</th>
              <th className="p-4">Penulis</th>
              <th className="p-4">Jenis</th>
              <th className="p-4">Status</th>
              <th className="p-4">Diperbarui</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#333]">
            {result.data.map((item) => (
              <tr key={item.id}>
                <td className="p-4"><Link href={`/admin/naskah/${item.id}`} className="font-serif text-lg hover:text-c-lime">{item.title}</Link></td>
                <td className="p-4">{item.authorName}</td>
                <td className="p-4 font-mono text-xs">{item.type}</td>
                <td className="p-4"><span className="border border-[#555] px-2 py-1 font-mono text-xs">{labels[item.status] ?? item.status}</span></td>
                <td className="p-4 text-[#aaa]">{new Date(item.updatedAt).toLocaleDateString("id-ID")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

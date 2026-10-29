import Link from "next/link"

import { apiFetch } from "@/lib/api"

export const dynamic = "force-dynamic"

type Submission = {
  id: string
  title: string
  type: string
  status: string
  updatedAt: string
  file: { fileName: string } | null
}

type ListResponse = { data: Submission[] }

const statusLabel: Record<string, string> = {
  DRAFT: "Draft",
  AWAITING_REVIEW: "Menunggu Review",
  IN_REVIEW: "Sedang Direview",
  APPROVED: "Disetujui",
  ACTION_REQUIRED: "Perlu Perbaikan",
  REJECTED: "Ditolak",
  RESUBMITTED: "Dikirim Ulang"
}

export default async function NaskahSayaPage() {
  const result = await apiFetch<ListResponse>("/api/v1/submissions?limit=100")

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[2px] text-c-lime">Naskah Saya</p>
          <h1 className="font-serif text-4xl font-bold">Daftar Naskah</h1>
        </div>
        <Link href="/akun/naskah/baru" className="border-2 border-[#111] bg-c-lime px-5 py-3 font-mono font-bold text-[#111] shadow-[4px_4px_0_#111]">
          + Naskah Baru
        </Link>
      </div>

      {result.data.length === 0 ? (
        <p className="border-2 border-[#333] bg-bg-panel p-8 text-[#aaa]">Belum ada naskah.</p>
      ) : (
        <div className="overflow-x-auto border-2 border-[#333] bg-bg-panel">
          <table className="w-full text-left text-sm">
            <thead className="border-b-2 border-[#333] font-mono text-xs uppercase text-[#888]">
              <tr>
                <th className="p-4">Judul</th>
                <th className="p-4">Jenis</th>
                <th className="p-4">Status</th>
                <th className="p-4">Berkas</th>
                <th className="p-4">Diperbarui</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#333]">
              {result.data.map((item) => (
                <tr key={item.id}>
                  <td className="p-4"><Link className="font-serif text-lg hover:text-c-lime" href={`/akun/naskah/${item.id}`}>{item.title}</Link></td>
                  <td className="p-4 font-mono text-xs">{item.type}</td>
                  <td className="p-4"><span className="border border-[#555] px-2 py-1 font-mono text-xs">{statusLabel[item.status] ?? item.status}</span></td>
                  <td className="p-4 text-[#aaa]">{item.file?.fileName ?? "-"}</td>
                  <td className="p-4 text-[#aaa]">{new Date(item.updatedAt).toLocaleDateString("id-ID")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

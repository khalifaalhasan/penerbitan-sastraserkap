import Link from "next/link"

import { getSession } from "@/lib/session"
import { apiFetch } from "@/lib/api"

export const dynamic = "force-dynamic"

type Submission = {
  id: string
  title: string
  type: string
  status: string
  updatedAt: string
}

type ListResponse = {
  data: Submission[]
  meta: { total: number }
}

const statusLabel: Record<string, string> = {
  DRAFT: "Draft",
  AWAITING_REVIEW: "Menunggu Review",
  IN_REVIEW: "Sedang Direview",
  APPROVED: "Disetujui",
  ACTION_REQUIRED: "Perlu Perbaikan",
  REJECTED: "Ditolak",
  RESUBMITTED: "Dikirim Ulang"
}

export default async function AkunPage() {
  const session = await getSession()
  const result = await apiFetch<ListResponse>("/api/v1/submissions?limit=100")
  const submissions = result.data
  const count = (status: string) =>
    submissions.filter((item) => item.status === status).length

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[2px] text-c-lime">Dashboard Penulis</p>
          <h1 className="font-serif text-4xl font-bold">Halo, {session?.user?.name}</h1>
          <p className="mt-2 text-[#aaa]">Pantau naskah dan komunikasi editorial dari satu tempat.</p>
        </div>
        <Link href="/akun/naskah/baru" className="border-2 border-[#111] bg-c-lime px-5 py-3 font-mono font-bold text-[#111] shadow-[4px_4px_0_#111]">
          + Naskah Baru
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Total Naskah", submissions.length],
          ["Draft", count("DRAFT")],
          ["Proses Review", count("AWAITING_REVIEW") + count("IN_REVIEW") + count("RESUBMITTED")],
          ["Disetujui", count("APPROVED")]
        ].map(([label, value]) => (
          <div key={String(label)} className="border-2 border-[#333] bg-bg-panel p-5">
            <p className="font-mono text-xs uppercase text-[#888]">{label}</p>
            <p className="mt-2 font-serif text-4xl text-c-lime">{value}</p>
          </div>
        ))}
      </div>

      <section className="border-2 border-[#333] bg-bg-panel">
        <div className="flex items-center justify-between border-b-2 border-[#333] p-5">
          <h2 className="font-serif text-2xl">Naskah Terbaru</h2>
          <Link href="/akun/naskah" className="font-mono text-sm text-c-lime">Lihat semua</Link>
        </div>
        {submissions.length === 0 ? (
          <p className="p-5 text-[#aaa]">Belum ada naskah. Mulai kirim karya pertama Anda.</p>
        ) : (
          <ul className="divide-y divide-[#333]">
            {submissions.slice(0, 5).map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <Link href={`/akun/naskah/${item.id}`} className="font-serif text-xl hover:text-c-lime">{item.title}</Link>
                  <p className="font-mono text-xs text-[#888]">{item.type} · {new Date(item.updatedAt).toLocaleDateString("id-ID")}</p>
                </div>
                <span className="border border-[#555] px-3 py-1 font-mono text-xs">{statusLabel[item.status] ?? item.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

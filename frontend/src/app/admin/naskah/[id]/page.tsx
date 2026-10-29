import Link from "next/link"
import { notFound } from "next/navigation"

import { ReviewActions } from "@/components/admin/ReviewActions"
import { apiFetch } from "@/lib/api"

export const dynamic = "force-dynamic"

type Detail = {
  id: string
  title: string
  type: string
  status: string
  description: string
  authorName: string
  penName: string | null
  authorBio: string | null
  authorPhone: string | null
  detail: Record<string, unknown> | null
  files: Array<{ id: string; fileUrl: string; fileName: string; version: number; uploadedAt: string }>
  histories: Array<{ id: string; fromStatus: string | null; toStatus: string; note: string | null; actor: { id: string; name: string } | null; createdAt: string }>
}

export default async function AdminNaskahDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  let submission: Detail

  try {
    submission = await apiFetch<Detail>(`/api/v1/submissions/${id}`)
  } catch {
    notFound()
  }

  return (
    <div className="space-y-6">
      <Link href="/admin/naskah" className="font-mono text-sm text-c-lime">← Naskah masuk</Link>
      <div>
        <p className="font-mono text-xs uppercase tracking-[2px] text-c-lime">{submission.status}</p>
        <h1 className="font-serif text-4xl font-black italic">{submission.title}</h1>
        <p className="mt-2 text-[#aaa]">{submission.type} · {submission.penName || submission.authorName}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="border-2 border-[#333] bg-bg-panel p-5">
            <h2 className="font-serif text-2xl">Sinopsis</h2>
            <p className="mt-3 whitespace-pre-wrap text-[#ddd]">{submission.description}</p>
            {submission.detail && (
              <dl className="mt-5 grid gap-3 border-t border-[#333] pt-4 font-mono text-sm sm:grid-cols-2">
                {Object.entries(submission.detail).filter(([, value]) => value != null && value !== "").map(([key, value]) => (
                  <div key={key}><dt className="text-[#777]">{key}</dt><dd>{String(value)}</dd></div>
                ))}
              </dl>
            )}
          </section>

          <section className="border-2 border-[#333] bg-bg-panel p-5">
            <h2 className="font-serif text-2xl">Berkas</h2>
            <ul className="mt-3 space-y-2">
              {submission.files.map((file) => (
                <li key={file.id} className="flex flex-wrap items-center justify-between gap-2 border border-[#333] p-3">
                  <span className="font-mono text-sm">v{file.version} · {file.fileName}</span>
                  <a href={file.fileUrl} target="_blank" rel="noreferrer" className="font-mono text-sm text-c-lime">Unduh</a>
                </li>
              ))}
            </ul>
          </section>

          <section className="border-2 border-[#333] bg-bg-panel p-5">
            <h2 className="font-serif text-2xl">Riwayat</h2>
            <ol className="mt-3 space-y-3">
              {submission.histories.map((history) => (
                <li key={history.id} className="border-l-2 border-c-lime pl-4">
                  <p className="font-mono text-xs text-[#888]">{history.fromStatus ?? "-"} → {history.toStatus}</p>
                  {history.note && <p className="mt-1 text-sm text-[#ddd]">{history.note}</p>}
                  <p className="mt-1 font-mono text-xs text-[#666]">{history.actor?.name ?? "Sistem"} · {new Date(history.createdAt).toLocaleString("id-ID")}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-6">
          <section className="border-2 border-[#333] bg-bg-panel p-5 text-sm">
            <h2 className="font-serif text-2xl">Penulis</h2>
            <p className="mt-3">{submission.authorName}</p>
            <p className="text-[#aaa]">{submission.penName || "-"}</p>
            <p className="text-[#aaa]">{submission.authorPhone || "-"}</p>
            <p className="mt-3 whitespace-pre-wrap text-[#aaa]">{submission.authorBio || "Belum ada bio."}</p>
          </section>
          <ReviewActions id={submission.id} status={submission.status} />
        </div>
      </div>
    </div>
  )
}

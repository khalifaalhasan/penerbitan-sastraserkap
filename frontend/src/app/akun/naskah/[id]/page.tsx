import Link from "next/link"
import { notFound } from "next/navigation"

import { SubmissionActions } from "@/components/akun/SubmissionActions"
import { apiFetch, ApiError } from "@/lib/api"

export const dynamic = "force-dynamic"

type Submission = {
  id: string
  title: string
  type: string
  status: string
  description: string
  penName: string | null
  authorBio: string | null
  authorPhone: string | null
  submittedAt: string | null
  createdAt: string
  updatedAt: string
  detail: Record<string, unknown> | null
  file: { fileName: string; fileUrl: string; version: number } | null
  files: Array<{ id: string; fileName: string; fileUrl: string; version: number; uploadedAt: string }>
  histories: Array<{
    id: string
    fromStatus: string | null
    toStatus: string
    note: string | null
    createdAt: string
    actor: { name: string } | null
  }>
}

const labels: Record<string, string> = {
  DRAFT: "Draft",
  AWAITING_REVIEW: "Menunggu Review",
  IN_REVIEW: "Sedang Direview",
  APPROVED: "Disetujui",
  ACTION_REQUIRED: "Perlu Perbaikan",
  REJECTED: "Ditolak",
  RESUBMITTED: "Dikirim Ulang"
}

export default async function DetailNaskahPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  let item: Submission

  try {
    item = await apiFetch<Submission>(`/api/v1/submissions/${id}`)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }

  return (
    <div className="space-y-6">
      <Link href="/akun/naskah" className="font-mono text-sm text-c-lime">← Kembali ke daftar</Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[2px] text-[#888]">{item.type}</p>
          <h1 className="font-serif text-4xl font-bold">{item.title}</h1>
          <p className="mt-2 text-sm text-[#aaa]">Dikirim {item.submittedAt ? new Date(item.submittedAt).toLocaleDateString("id-ID") : "belum"}</p>
        </div>
        <span className="border-2 border-[#555] px-4 py-2 font-mono text-sm">{labels[item.status] ?? item.status}</span>
      </div>

      <SubmissionActions id={item.id} status={item.status} hasFile={Boolean(item.file)} />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="border-2 border-[#333] bg-bg-panel p-5">
          <h2 className="font-serif text-2xl">Naskah</h2>
          <p className="mt-3 whitespace-pre-wrap text-[#ccc]">{item.description}</p>
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="font-mono text-xs text-[#888]">Nama pena</dt><dd>{item.penName ?? "-"}</dd></div>
            <div><dt className="font-mono text-xs text-[#888]">Telepon</dt><dd>{item.authorPhone ?? "-"}</dd></div>
            <div className="sm:col-span-2"><dt className="font-mono text-xs text-[#888]">Bio</dt><dd>{item.authorBio ?? "-"}</dd></div>
          </dl>
          {item.detail ? (
            <pre className="mt-5 overflow-x-auto border border-[#333] bg-[#111] p-3 text-xs text-[#bbb]">{JSON.stringify(item.detail, null, 2)}</pre>
          ) : null}
        </section>

        <div className="space-y-6">
          <section className="border-2 border-[#333] bg-bg-panel p-5">
            <h2 className="font-serif text-2xl">Berkas</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {item.files.length === 0 ? <li className="text-[#888]">Belum ada berkas.</li> : null}
              {item.files.map((file) => (
                <li key={file.id}>
                  <a href={file.fileUrl} target="_blank" rel="noreferrer" className="text-c-lime underline">
                    v{file.version} · {file.fileName}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="border-2 border-[#333] bg-bg-panel p-5">
            <h2 className="font-serif text-2xl">Riwayat</h2>
            <ol className="mt-3 space-y-4 border-l-2 border-[#444] pl-4 text-sm">
              {item.histories.map((history) => (
                <li key={history.id}>
                  <p className="font-mono text-xs text-c-lime">{history.toStatus}</p>
                  <p className="text-[#aaa]">{history.note ?? "Tanpa catatan"}</p>
                  <p className="text-xs text-[#666]">{new Date(history.createdAt).toLocaleString("id-ID")}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  )
}

"use server"

import { revalidatePath } from "next/cache"

import { apiFetch } from "@/lib/server-api"
import { getSession } from "@/lib/session"

type AdminDashboardResponse = {
  success: boolean
  stats: {
    karyaPublished: number
    karyaDraft: number
    penutur: number
    edisiPublished: number
  }
  data: Array<{
    id: string
    judul: string
    rubrik: string
    status: string
    createdAt: string
    penutur?: { nama: string } | null
  }>
}

export async function getDashboardData() {
  try {
    const [result, session] = await Promise.all([
      apiFetch<AdminDashboardResponse>("/api/v1/content/admin/dashboard"),
      getSession()
    ])

    return {
      success: true,
      userName: session?.user?.name ?? "Pimpinan Redaksi",
      stats: {
        karyaDiterima: result.stats.karyaPublished,
        menungguKurasi: result.stats.karyaDraft,
        penuturTerdaftar: result.stats.penutur,
        edisiTerbit: result.stats.edisiPublished
      },
      karyaList: result.data
    }
  } catch {
    return {
      success: false,
      userName: "Pimpinan Redaksi",
      stats: {
        karyaDiterima: 0,
        menungguKurasi: 0,
        penuturTerdaftar: 0,
        edisiTerbit: 0
      },
      karyaList: []
    }
  }
}

export async function hapusKaryaAction(id: string) {
  try {
    await apiFetch(`/api/v1/content/admin/karya/${id}`, {
      method: "DELETE"
    })
    revalidatePath("/dashboard/konten")
    revalidatePath("/")
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal menghapus karya."
    }
  }
}

"use server"

import { revalidatePath } from "next/cache"

import { apiFetch } from "@/lib/server-api"

type Karya = {
  id: string
  judul: string
  status: string
  createdAt: string
}

export async function getTulisanDariRedaksi() {
  try {
    const result = await apiFetch<{ success: boolean; data: Karya[] }>(
      "/api/v1/content/admin/karya?rubrik=DARI_REDAKSI&limit=100"
    )

    return { success: true, data: result.data }
  } catch {
    return { success: false, data: [] as Karya[] }
  }
}

export async function hapusTulisanRedaksi(id: string) {
  try {
    await apiFetch(`/api/v1/content/admin/karya/${id}`, {
      method: "DELETE"
    })

    revalidatePath("/dashboard/konten/redaksi")
    revalidatePath("/dari-redaksi")
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal menghapus tulisan."
    }
  }
}

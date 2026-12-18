"use server"

import { revalidatePath } from "next/cache"

import { apiFetch } from "@/lib/server-api"

type ListResponse<T> = {
  success: boolean
  data: T[]
}

export async function getKaryaMenungguKurasi() {
  try {
    const result = await apiFetch<ListResponse<Record<string, unknown>>>(
      "/api/v1/content/admin/karya?status=DRAFT&limit=100"
    )
    return result.data
  } catch {
    return []
  }
}

export async function getEdisiTersedia() {
  try {
    const result = await apiFetch<ListResponse<Record<string, unknown>>>(
      "/api/v1/content/admin/edisi?limit=100"
    )
    return result.data
  } catch {
    return []
  }
}

export async function terbitkanKaryaAction(karyaId: string, edisiId: string) {
  try {
    await apiFetch(`/api/v1/content/admin/karya/${karyaId}`, {
      method: "PATCH",
      body: {
        status: "PUBLISHED",
        edisiId
      }
    })

    revalidatePath("/dashboard/konten")
    revalidatePath("/dashboard/konten/kurasi")
    revalidatePath("/")
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal menerbitkan karya."
    }
  }
}

export async function tolakKaryaAction(karyaId: string) {
  try {
    await apiFetch(`/api/v1/content/admin/karya/${karyaId}`, {
      method: "DELETE"
    })

    revalidatePath("/dashboard/konten")
    revalidatePath("/dashboard/konten/kurasi")
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menolak karya."
    }
  }
}

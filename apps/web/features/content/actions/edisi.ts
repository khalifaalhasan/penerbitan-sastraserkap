"use server"

import { revalidatePath } from "next/cache"

import { apiFetch } from "@/lib/server-api"

type ListResponse<T> = {
  success: boolean
  data: T[]
}

export async function getSemuaEdisi() {
  try {
    const result = await apiFetch<ListResponse<Record<string, unknown>>>(
      "/api/v1/content/admin/edisi?limit=100"
    )
    return result.data
  } catch {
    return []
  }
}

export async function tambahEdisiAction(formData: FormData) {
  try {
    await apiFetch("/api/v1/content/admin/edisi", {
      method: "POST",
      body: {
        nomorEdisi: String(formData.get("nomorEdisi") ?? "").trim(),
        temaJudul: String(formData.get("temaJudul") ?? "").trim(),
        status: String(formData.get("status") ?? "DRAFT")
      }
    })

    revalidatePath("/dashboard/konten/edisi")
    revalidatePath("/daftar-edisi")
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menambah edisi."
    }
  }
}

export async function editEdisiAction(id: string, formData: FormData) {
  try {
    await apiFetch(`/api/v1/content/admin/edisi/${id}`, {
      method: "PATCH",
      body: {
        nomorEdisi: String(formData.get("nomorEdisi") ?? "").trim(),
        temaJudul: String(formData.get("temaJudul") ?? "").trim(),
        status: String(formData.get("status") ?? "DRAFT")
      }
    })

    revalidatePath("/dashboard/konten/edisi")
    revalidatePath("/daftar-edisi")
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal mengubah edisi."
    }
  }
}

export async function hapusEdisiAction(id: string) {
  try {
    await apiFetch(`/api/v1/content/admin/edisi/${id}`, {
      method: "DELETE"
    })

    revalidatePath("/dashboard/konten/edisi")
    revalidatePath("/daftar-edisi")
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menghapus edisi."
    }
  }
}

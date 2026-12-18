"use server"

import { revalidatePath } from "next/cache"

import { apiFetch, uploadFile } from "@/lib/server-api"

export async function getGaleriData() {
  try {
    const [ilustrasiResult, penuturResult] = await Promise.all([
      apiFetch<{ success: boolean; data: Array<Record<string, unknown>> }>(
        "/api/v1/content/admin/ilustrasi"
      ),
      apiFetch<{
        success: boolean
        data: Array<{ id: string; nama: string }>
      }>("/api/v1/content/admin/penutur?limit=100")
    ])

    return {
      success: true,
      ilustrasi: ilustrasiResult.data,
      penutur: penuturResult.data
    }
  } catch {
    return { success: false, ilustrasi: [], penutur: [] }
  }
}

export async function tambahIlustrasiBaru(formData: FormData) {
  try {
    const file = formData.get("file")

    if (!(file instanceof File) || file.size === 0) {
      return { success: false, message: "Pilih gambar terlebih dahulu." }
    }

    const uploaded = await uploadFile(file)
    const ilustratorId = String(formData.get("ilustratorId") ?? "").trim()

    await apiFetch("/api/v1/content/admin/ilustrasi", {
      method: "POST",
      body: {
        url: uploaded.url,
        altText: String(formData.get("altText") ?? "").trim() || "Tanpa Judul",
        ...(ilustratorId ? { ilustratorId } : {})
      }
    })

    revalidatePath("/dashboard/konten/galeri")
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menambah gambar."
    }
  }
}

export async function editDataIlustrasi(formData: FormData) {
  try {
    const id = String(formData.get("id") ?? "")
    const ilustratorId = String(formData.get("ilustratorId") ?? "").trim()

    await apiFetch(`/api/v1/content/admin/ilustrasi/${id}`, {
      method: "PATCH",
      body: {
        altText: String(formData.get("altText") ?? "").trim() || "Tanpa Judul",
        ilustratorId: ilustratorId || null
      }
    })

    revalidatePath("/dashboard/konten/galeri")
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal mengubah gambar."
    }
  }
}

export async function hapusIlustrasi(id: string, _url?: string) {
  try {
    await apiFetch(`/api/v1/content/admin/ilustrasi/${id}`, {
      method: "DELETE"
    })

    revalidatePath("/dashboard/konten/galeri")
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menghapus gambar."
    }
  }
}

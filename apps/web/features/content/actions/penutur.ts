"use server"

import { revalidatePath } from "next/cache"

import { apiFetch, uploadFile } from "@/lib/server-api"

type ListResponse<T> = {
  success: boolean
  data: T[]
}

export async function getSemuaPenutur() {
  try {
    const result = await apiFetch<ListResponse<Record<string, unknown>>>(
      "/api/v1/content/admin/penutur?limit=100"
    )
    return result.data
  } catch {
    return []
  }
}

export async function tambahPenuturAction(formData: FormData) {
  try {
    const file = formData.get("foto")
    let fotoUrl: string | undefined

    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadFile(file)
      fotoUrl = uploaded.url
    }

    await apiFetch("/api/v1/content/admin/penutur", {
      method: "POST",
      body: {
        nama: String(formData.get("nama") ?? "").trim(),
        bioSingkat: String(formData.get("bioSingkat") ?? "").trim() || null,
        ...(fotoUrl ? { fotoUrl } : {})
      }
    })

    revalidatePath("/dashboard/konten/penutur")
    revalidatePath("/penutur")
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menambah penutur."
    }
  }
}

export async function editPenuturAction(id: string, formData: FormData) {
  try {
    const file = formData.get("foto")
    const hapusFotoLama = formData.get("hapusFotoLama") === "true"
    let fotoUrl: string | null | undefined

    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadFile(file)
      fotoUrl = uploaded.url
    } else if (hapusFotoLama) {
      fotoUrl = null
    }

    await apiFetch(`/api/v1/content/admin/penutur/${id}`, {
      method: "PATCH",
      body: {
        nama: String(formData.get("nama") ?? "").trim(),
        bioSingkat: String(formData.get("bioSingkat") ?? "").trim() || null,
        ...(fotoUrl !== undefined ? { fotoUrl } : {})
      }
    })

    revalidatePath("/dashboard/konten/penutur")
    revalidatePath("/penutur")
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal mengubah penutur."
    }
  }
}

export async function hapusPenuturAction(id: string) {
  try {
    await apiFetch(`/api/v1/content/admin/penutur/${id}`, {
      method: "DELETE"
    })

    revalidatePath("/dashboard/konten/penutur")
    revalidatePath("/penutur")
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menghapus penutur."
    }
  }
}

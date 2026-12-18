"use server"

import { revalidatePath } from "next/cache"

import { apiFetch } from "@/lib/server-api"

type ListResponse<T> = {
  success: boolean
  data: T[]
}

export async function getDaftarPenutur() {
  try {
    const result = await apiFetch<ListResponse<{ id: string; nama: string }>>(
      "/api/v1/content/admin/penutur?limit=100"
    )
    return result.data
  } catch {
    return []
  }
}

export async function getDaftarEdisi() {
  try {
    const result = await apiFetch<
      ListResponse<{ id: string; nomorEdisi: string; temaJudul: string }>
    >("/api/v1/content/admin/edisi?limit=100")
    return result.data
  } catch {
    return []
  }
}

export async function getKaryaById(id: string) {
  try {
    const result = await apiFetch<{
      success: boolean
      data: {
        id: string
        judul: string
        rubrik: string
        penutur?: { nama: string } | null
        edisiId?: string | null
        ilustrasiUrl?: string | null
        isiKarya: string
      }
    }>(`/api/v1/content/admin/karya/${id}`)

    return result.data
  } catch {
    return null
  }
}

function karyaBody(formData: FormData) {
  const actionType = String(formData.get("actionType") ?? "DRAFT")
  const edisiId = String(formData.get("edisiId") ?? "").trim()
  const ilustrasiId = String(formData.get("ilustrasiId") ?? "").trim()
  const hapusGambarLama = formData.get("hapusGambarLama") === "true"

  return {
    judul: String(formData.get("judul") ?? "").trim(),
    isiKarya: String(formData.get("kontenHTML") ?? ""),
    rubrik: String(formData.get("rubrik") ?? ""),
    penulis: String(formData.get("penulis") ?? "").trim(),
    status: actionType === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
    ...(edisiId ? { edisiId } : {}),
    ...(ilustrasiId ? { ilustrasiId } : {}),
    ...(hapusGambarLama ? { hapusGambarLama: true } : {})
  }
}

export async function simpanTulisan(formData: FormData) {
  try {
    const body = karyaBody(formData)
    await apiFetch("/api/v1/content/admin/karya", {
      method: "POST",
      body
    })

    revalidatePath("/")
    revalidatePath("/dashboard/konten")
    revalidatePath(`/${body.rubrik.toLowerCase().replace(/_/g, "-")}`)
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menyimpan karya."
    }
  }
}

export async function editTulisan(id: string, formData: FormData) {
  try {
    const body = karyaBody(formData)
    const edisiId = String(formData.get("edisiId") ?? "").trim()

    await apiFetch(`/api/v1/content/admin/karya/${id}`, {
      method: "PATCH",
      body: {
        ...body,
        edisiId: edisiId || null
      }
    })

    revalidatePath("/")
    revalidatePath("/dashboard/konten")
    revalidatePath(`/${body.rubrik.toLowerCase().replace(/_/g, "-")}`)
    return { success: true }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal mengubah karya."
    }
  }
}

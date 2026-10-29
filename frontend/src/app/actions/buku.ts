"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { apiFetch, uploadFile } from "@/lib/api"

type ListResponse<T> = {
  success: boolean
  data: T[]
}

type AdminBuku = {
  id: string
  judul: string
  penulis: string
  slug: string | null
  isbn: string | null
  tahunTerbit: string | null
  hargaAsliSoftCover: number | null
  hargaSoftCover: number | null
  hargaAsliHardCover: number | null
  hargaHardCover: number | null
  status: string
  sinopsis: string | null
  sampulUrl: string | null
  linkWhatsapp: string | null
  linkShopee: string | null
  linkTokopedia: string | null
  linkTiktok: string | null
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim()
}

function optionalText(formData: FormData, key: string) {
  const value = text(formData, key)
  return value.length > 0 ? value : null
}

function optionalNumber(formData: FormData, key: string) {
  const value = text(formData, key)
  if (!value) {
    return null
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

async function bookBody(formData: FormData) {
  const file = formData.get("sampulFile")
  let sampulUrl: string | null = optionalText(formData, "sampulUrlLama")

  if (file instanceof File && file.size > 0) {
    const uploaded = await uploadFile(file)
    sampulUrl = uploaded.url
  }

  return {
    judul: text(formData, "judul"),
    penulis: text(formData, "penulis"),
    slug: optionalText(formData, "slug") ?? undefined,
    isbn: optionalText(formData, "isbn"),
    tahunTerbit: optionalText(formData, "tahunTerbit"),
    sinopsis: optionalText(formData, "sinopsis"),
    hargaAsliSoftCover: optionalNumber(formData, "hargaAsliSoftCover"),
    hargaSoftCover: optionalNumber(formData, "hargaSoftCover"),
    hargaAsliHardCover: optionalNumber(formData, "hargaAsliHardCover"),
    hargaHardCover: optionalNumber(formData, "hargaHardCover"),
    status: text(formData, "status") || "Telah Terbit",
    sampulUrl,
    linkWhatsapp: optionalText(formData, "linkWhatsapp"),
    linkShopee: optionalText(formData, "linkShopee"),
    linkTokopedia: optionalText(formData, "linkTokopedia"),
    linkTiktok: optionalText(formData, "linkTiktok")
  }
}

export async function getDaftarBukuAdmin() {
  try {
    const result = await apiFetch<ListResponse<AdminBuku>>(
      "/api/v1/content/admin/buku?limit=100"
    )
    return result.data
  } catch {
    return []
  }
}

export async function getBukuById(id: string) {
  try {
    const result = await apiFetch<{
      success: boolean
      data: AdminBuku
    }>(`/api/v1/content/admin/buku/${id}`)
    return result.data
  } catch {
    return null
  }
}

export async function simpanBuku(formData: FormData) {
  try {
    await apiFetch("/api/v1/content/admin/buku", {
      method: "POST",
      body: await bookBody(formData)
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menyimpan buku."
    redirect(`/admin/buku/tambah?error=${encodeURIComponent(message)}`)
  }

  revalidatePath("/")
  revalidatePath("/buku")
  revalidatePath("/admin/buku")
  redirect("/admin/buku")
}

export async function editBuku(id: string, formData: FormData) {
  try {
    await apiFetch(`/api/v1/content/admin/buku/${id}`, {
      method: "PATCH",
      body: await bookBody(formData)
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal mengubah buku."
    redirect(`/admin/buku/${id}?error=${encodeURIComponent(message)}`)
  }

  revalidatePath("/")
  revalidatePath("/buku")
  revalidatePath(`/buku`)
  revalidatePath("/admin/buku")
  redirect("/admin/buku")
}

export async function hapusBuku(id: string) {
  try {
    await apiFetch(`/api/v1/content/admin/buku/${id}`, {
      method: "DELETE"
    })
  } catch {
    return { success: false, message: "Gagal menghapus buku." }
  }

  revalidatePath("/")
  revalidatePath("/buku")
  revalidatePath("/admin/buku")
  redirect("/admin/buku")
}

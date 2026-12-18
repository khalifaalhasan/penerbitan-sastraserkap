"use server"

import { apiFetch } from "@/lib/server-api"

type Karya = {
  id: string
  judul: string
  slug: string
  isiKarya: string
  ilustrasiUrl: string | null
  rubrik: string
  status: string
  tanggalTerbit: string | null
  createdAt: string
  updatedAt: string
  penutur?: {
    id: string
    nama: string
    slug?: string | null
    fotoUrl?: string | null
    bioSingkat?: string | null
  } | null
  edisi?: { id: string; nomorEdisi: string; temaJudul: string } | null
  ilustrasi?: Array<{
    id: string
    url: string
    altText?: string | null
    ilustrator?: { id: string; nama: string; slug?: string | null } | null
  }>
}

type Edisi = {
  id: string
  nomorEdisi: string
  temaJudul: string
  slug?: string | null
  status: string
  tanggalTerbit?: string | null
  createdAt: string
  karya?: Karya[]
  _count?: { karya: number }
}

type Penutur = {
  id: string
  nama: string
  slug?: string | null
  bioSingkat?: string | null
  fotoUrl?: string | null
  karya?: Karya[]
  ilustrasi?: Array<{ id: string; url: string; altText?: string | null }>
  _count?: { karya: number }
}

type Buku = {
  id: string
  judul: string
  slug: string
  penulis: string
  isbn?: string | null
  tahunTerbit?: string | null
  hargaAsliSoftCover?: number | null
  hargaSoftCover?: number | null
  hargaAsliHardCover?: number | null
  hargaHardCover?: number | null
  status: string
  sinopsis?: string | null
  sampulUrl?: string | null
  linkWhatsapp?: string | null
  linkShopee?: string | null
  linkTokopedia?: string | null
  linkTiktok?: string | null
  createdAt: string
}

type ListResponse<T> = {
  success: boolean
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

function emptyList() {
  return {
    success: false as const,
    data: [] as Karya[],
    totalPages: 1,
    currentPage: 1
  }
}

export async function getBerandaData(page = 1, limit = 15) {
  try {
    const result = await apiFetch<ListResponse<Karya>>(
      `/api/v1/content/karya?page=${page}&limit=${limit}`
    )

    return {
      success: true,
      data: result.data,
      totalPages: result.totalPages,
      currentPage: result.page
    }
  } catch {
    return emptyList()
  }
}

export async function getKaryaByRubrik(
  rubrik: string,
  page = 1,
  limit = 12
) {
  try {
    const result = await apiFetch<ListResponse<Karya>>(
      `/api/v1/content/karya?rubrik=${encodeURIComponent(rubrik)}&page=${page}&limit=${limit}`
    )

    return {
      success: true,
      data: result.data,
      totalPages: result.totalPages,
      currentPage: result.page
    }
  } catch {
    return emptyList()
  }
}

export async function getDaftarEdisi(page = 1, limit = 6) {
  try {
    const result = await apiFetch<ListResponse<Edisi>>(
      `/api/v1/content/edisi?page=${page}&limit=${limit}`
    )

    return {
      success: true,
      data: result.data,
      totalPages: result.totalPages,
      currentPage: result.page
    }
  } catch {
    return {
      success: false as const,
      data: [] as Edisi[],
      totalPages: 1,
      currentPage: 1
    }
  }
}

export async function getSemuaPenutur() {
  try {
    const result = await apiFetch<{ success: boolean; data: Penutur[] }>(
      "/api/v1/content/penutur"
    )

    return { success: true, data: result.data }
  } catch {
    return { success: false, data: [] as Penutur[] }
  }
}

export async function getKaryaBySlug(slug: string) {
  try {
    const result = await apiFetch<{ success: boolean; data: Karya }>(
      `/api/v1/content/karya/${encodeURIComponent(slug)}`
    )

    return { success: true, data: result.data }
  } catch {
    return { success: false, data: null as Karya | null }
  }
}

export async function getProfilPenutur(slug: string) {
  try {
    const result = await apiFetch<{ success: boolean; data: Penutur }>(
      `/api/v1/content/penutur/${encodeURIComponent(slug)}`
    )

    return { success: true, data: result.data }
  } catch {
    return { success: false, data: null as Penutur | null }
  }
}

export async function searchKarya(keyword: string) {
  if (!keyword.trim()) {
    return { success: true, data: [] }
  }

  try {
    const result = await apiFetch<{
      success: boolean
      data: Array<Record<string, unknown> & { tipe: "PENUTUR" | "KARYA" }>
    }>(`/api/v1/content/search?q=${encodeURIComponent(keyword)}`)

    return { success: true, data: result.data }
  } catch {
    return { success: false, data: [] }
  }
}

export async function getKaryaByEdisiSlug(
  slug: string,
  page = 1,
  limit = 12
) {
  try {
    const result = await apiFetch<
      ListResponse<Karya> & { edisiInfo: Edisi }
    >(
      `/api/v1/content/edisi/${encodeURIComponent(slug)}?page=${page}&limit=${limit}`
    )

    return {
      success: true,
      data: result.data,
      edisiInfo: result.edisiInfo,
      totalPages: result.totalPages,
      currentPage: result.page
    }
  } catch {
    return {
      success: false as const,
      data: [] as Karya[],
      edisiInfo: null as Edisi | null,
      totalPages: 1,
      currentPage: 1
    }
  }
}

export async function getBukuTerbaru(limit = 3) {
  try {
    const result = await apiFetch<ListResponse<Buku>>(
      `/api/v1/content/buku?page=1&limit=${limit}`
    )

    return { success: true, data: result.data }
  } catch {
    return { success: false, data: [] as Buku[] }
  }
}

export async function getSemuaBuku() {
  try {
    const result = await apiFetch<ListResponse<Buku>>(
      "/api/v1/content/buku?page=1&limit=100"
    )

    return { success: true, data: result.data }
  } catch {
    return { success: false, data: [] as Buku[] }
  }
}

export async function getBukuBySlug(slug: string) {
  try {
    const result = await apiFetch<{ success: boolean; data: Buku }>(
      `/api/v1/content/buku/${encodeURIComponent(slug)}`
    )

    return { success: true, data: result.data }
  } catch {
    return { success: false, data: null as Buku | null }
  }
}

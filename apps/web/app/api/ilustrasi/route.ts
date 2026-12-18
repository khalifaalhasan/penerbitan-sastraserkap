import { NextResponse } from "next/server"

import { apiFetch } from "@/lib/server-api"

export async function GET() {
  try {
    const result = await apiFetch<{
      success: boolean
      data: Array<{
        id: string
        url: string
        altText: string | null
        ilustrator?: { nama: string } | null
      }>
    }>("/api/v1/content/galeri?limit=30")

    return NextResponse.json(result.data)
  } catch {
    return NextResponse.json({ error: "Gagal memuat galeri" }, { status: 500 })
  }
}

import { cookies, headers as requestHeaders } from "next/headers"

import { forwardedClientIp } from "./client-ip"

// Alamat NestJS dari sisi server. Path yang dipanggil sudah memuat /api/v1.
export const API_URL = (
  process.env.API_URL ||
  process.env.INTERNAL_AUTH_URL ||
  process.env.NEXT_PUBLIC_AUTH_URL ||
  "http://127.0.0.1:4000"
)
  .replace(/\/api\/v1\/?$/, "")
  .replace("://localhost", "://127.0.0.1")

export const FRONTEND_ORIGIN =
  process.env.FRONTEND_ORIGIN ?? "http://localhost:3001"

export class ApiError extends Error {
  status: number
  body: unknown

  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.body = body
  }
}

type ApiOptions = Omit<RequestInit, "body"> & {
  body?: BodyInit | Record<string, unknown> | null
}

export async function apiFetch<T>(path: string, options: ApiOptions = {}) {
  const cookieStore = await cookies()
  const headers = new Headers(options.headers)

  const cookie = cookieStore.toString()
  if (cookie) {
    headers.set("cookie", cookie)
  }

  if (!headers.has("origin")) {
    headers.set("origin", FRONTEND_ORIGIN)
  }

  for (const [name, value] of Object.entries(
    forwardedClientIp(await requestHeaders())
  )) {
    headers.set(name, value)
  }

  let body = options.body
  if (
    body &&
    typeof body === "object" &&
    !(body instanceof FormData) &&
    !(body instanceof Blob) &&
    !(body instanceof URLSearchParams)
  ) {
    headers.set("content-type", "application/json")
    body = JSON.stringify(body)
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    body: body as BodyInit | null | undefined,
    headers,
    cache: "no-store"
  })

  const text = await response.text()
  let data: unknown = null

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    const message =
      data &&
      typeof data === "object" &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : typeof data === "string"
          ? data
          : `Request failed with status ${response.status}`

    throw new ApiError(message, response.status, data)
  }

  return data as T
}

export async function uploadFile(file: File) {
  const formData = new FormData()
  formData.append("file", file)

  return apiFetch<{ url: string; fileName: string; key: string }>(
    "/api/v1/files/upload",
    {
      method: "POST",
      body: formData
    }
  )
}

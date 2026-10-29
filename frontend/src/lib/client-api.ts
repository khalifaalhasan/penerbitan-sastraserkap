const CLIENT_API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000"

export class ClientApiError extends Error {
  status: number
  body: unknown

  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = "ClientApiError"
    this.status = status
    this.body = body
  }
}

type ClientApiOptions = Omit<RequestInit, "body"> & {
  body?: BodyInit | Record<string, unknown> | null
}

export async function clientApi<T>(
  path: string,
  options: ClientApiOptions = {}
) {
  const headers = new Headers(options.headers)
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

  const response = await fetch(`${CLIENT_API_URL}${path}`, {
    ...options,
    body: body as BodyInit | null | undefined,
    headers,
    credentials: "include",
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
        : `Request failed with status ${response.status}`

    throw new ClientApiError(message, response.status, data)
  }

  return data as T
}

export async function clientUpload(file: File) {
  const formData = new FormData()
  formData.append("file", file)
  return clientApi<{ url: string; fileName: string; key: string }>(
    "/api/v1/files/upload",
    { method: "POST", body: formData }
  )
}

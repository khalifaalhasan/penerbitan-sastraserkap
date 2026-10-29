const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"

export type AuthUser = {
  id: string
  name: string
  email: string
  role: "ADMIN" | "USER"
}

async function parseResponse(response: Response) {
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
        : "Permintaan gagal. Silakan coba lagi."

    throw new Error(message)
  }

  return data
}

export async function signInEmail(email: string, password: string) {
  const response = await fetch(`${API_URL}/api/auth/sign-in/email`, {
    method: "POST",
    credentials: "include",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify({ email, password })
  })

  const data = (await parseResponse(response)) as {
    user?: AuthUser
    token?: string
  }

  if (!data?.user) {
    throw new Error("Email atau password salah.")
  }

  return data.user
}

export async function signOutEmail() {
  await fetch(`${API_URL}/api/auth/sign-out`, {
    method: "POST",
    credentials: "include"
  })
}

export async function getClientSession() {
  const response = await fetch(`${API_URL}/api/auth/get-session`, {
    credentials: "include",
    cache: "no-store"
  })

  if (!response.ok) {
    return null
  }

  const data = (await response.json()) as {
    user?: AuthUser
  } | null

  return data?.user ?? null
}

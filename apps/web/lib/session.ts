import { apiFetch } from "./server-api"

export type SessionUser = {
  id: string
  name: string
  email: string
  role: "ADMIN" | "USER"
}

type SessionResponse = {
  user?: SessionUser
  session?: {
    id: string
    userId: string
  }
} | null

export async function getSession() {
  try {
    const data = await apiFetch<SessionResponse>("/api/auth/get-session")
    return data?.user ? data : null
  } catch {
    return null
  }
}

import { NextResponse, type NextRequest } from "next/server"

const API_URL =
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://127.0.0.1:4000"

const FRONTEND_ORIGIN =
  process.env.FRONTEND_ORIGIN ?? "http://localhost:3000"

type SessionUser = {
  role?: "ADMIN" | "USER"
}

async function getSessionUser(request: NextRequest) {
  try {
    const response = await fetch(`${API_URL}/api/auth/get-session`, {
      headers: {
        cookie: request.headers.get("cookie") ?? "",
        origin: FRONTEND_ORIGIN
      },
      cache: "no-store"
    })

    if (!response.ok) {
      return null
    }

    const data = (await response.json()) as { user?: SessionUser } | null
    return data?.user ?? null
  } catch {
    return null
  }
}

function redirectTo(request: NextRequest, pathname: string) {
  return NextResponse.redirect(new URL(pathname, request.url))
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const user = await getSessionUser(request)

  if (pathname === "/login") {
    if (user) {
      return redirectTo(request, user.role === "ADMIN" ? "/admin" : "/akun")
    }

    return NextResponse.next()
  }

  if (!user) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("next", pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (pathname.startsWith("/admin") && user.role !== "ADMIN") {
    return redirectTo(request, "/akun")
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*", "/akun/:path*", "/notifikasi", "/login"]
}

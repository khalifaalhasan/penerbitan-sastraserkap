import { NextResponse, type NextRequest } from "next/server";

import { forwardedClientIp } from "@/lib/client-ip";

const RAW_AUTH_URL =
  process.env.INTERNAL_AUTH_URL ||
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_AUTH_URL ||
  (process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/v1\/?$/, "")
    : "http://127.0.0.1:4000");

// Hindari kegagalan resolusi IPv6 (::1) pada localhost di edge/server runtime Windows
const AUTH_URL = RAW_AUTH_URL.replace("://localhost", "://127.0.0.1");

interface SessionUser {
  id: string;
  role: "ADMIN" | "USER";
  name: string;
  email: string;
}

/**
 * Validasi session nyata menggunakan Better Auth endpoint: GET /api/auth/get-session
 * Sesuai Security Requirements:
 * - Tidak mempercayai token/role yang disediakan oleh client storage
 * - Menggunakan HttpOnly session cookie
 */
async function getSessionUser(request: NextRequest): Promise<SessionUser | null> {
  const cookieHeader = request.headers.get("cookie") ?? "";

  // Periksa apakah terdapat cookie Better Auth session token
  const hasSessionCookie =
    cookieHeader.includes("better-auth.session_token") ||
    cookieHeader.includes("__Secure-better-auth.session_token");

  if (!hasSessionCookie) {
    return null;
  }

  try {
    const origin = request.nextUrl.origin;
    const response = await fetch(`${AUTH_URL}/api/auth/get-session`, {
      headers: {
        cookie: cookieHeader,
        origin,
        ...forwardedClientIp(request.headers),
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as { user?: SessionUser } | null;
    return data?.user ?? null;
  } catch {
    // Jika backend unreachable, jangan izinkan akses dashboard tanpa validasi
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const user = await getSessionUser(request);

  // 1. Jalur Login:
  // Pengguna terautentikasi dialihkan ke dashboard sesuai perannya.
  if (pathname === "/login") {
    if (user) {
      const targetDashboard = "/dashboard";
      return NextResponse.redirect(new URL(targetDashboard, request.url));
    }
    return NextResponse.next();
  }

  // 2. Jalur Dashboard Terproteksi:
  // Pengunjung publik tanpa session valid dialihkan ke /login dengan parameter ?next=...
  if (pathname.startsWith("/dashboard")) {
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Konten situs publik hanya boleh dikelola admin.
    if (pathname.startsWith("/dashboard/konten") && user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login",
  ],
};


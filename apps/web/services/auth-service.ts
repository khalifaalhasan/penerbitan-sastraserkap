/**
 * Better Auth Client Service — Sastra Serkap
 * 
 * Menangani komunikasi langsung dengan Better Auth Backend API.
 * Sesuai referensi: docs/api-contract.md (Bagian 5: Authentication API) & docs/betterauth.md
 */

import type { User, Role } from "@/types";

const AUTH_URL =
  process.env.NEXT_PUBLIC_AUTH_URL ??
  (process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/v1\/?$/, "")
    : "http://localhost:4000");

export interface BetterAuthSession {
  id: string;
  token: string;
  userId: string;
  expiresAt: string;
}

export interface BetterAuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  emailVerified: boolean;
  image?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface SessionResponse {
  user: BetterAuthUser;
  session: BetterAuthSession;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  revokeOtherSessions?: boolean;
}

export interface UpdateProfilePayload {
  name: string;
}

async function handleAuthResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  let data: any = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const message =
      (data && typeof data === "object" && (data.message || data.error?.message)) ||
      `HTTP ${response.status}: Permintaan autentikasi gagal.`;
    throw new Error(message);
  }

  return data as T;
}

export const authService = {
  /**
   * Login menggunakan email dan sandi via Better Auth
   * POST /api/auth/sign-in/email
   */
  async signInEmail(email: string, password: string): Promise<User> {
    const response = await fetch(`${AUTH_URL}/api/auth/sign-in/email`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await handleAuthResponse<{ user?: BetterAuthUser }>(response);

    if (!data?.user) {
      throw new Error("Kredensial login tidak valid.");
    }

    return {
      id: data.user.id,
      name: data.user.name,
      email: data.user.email,
      role: data.user.role,
      avatarUrl: data.user.image ?? undefined,
      emailVerified: data.user.emailVerified,
      createdAt: data.user.createdAt,
    };
  },

  /**
   * Mengambil sesi login pengguna saat ini via Better Auth
   * GET /api/auth/get-session
   */
  async getSession(): Promise<User | null> {
    try {
      const response = await fetch(`${AUTH_URL}/api/auth/get-session`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        return null;
      }

      const data = (await response.json()) as SessionResponse | null;
      if (!data?.user) {
        return null;
      }

      return {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        avatarUrl: data.user.image ?? undefined,
        emailVerified: data.user.emailVerified,
        createdAt: data.user.createdAt,
      };
    } catch {
      // Backend offline atau network error
      return null;
    }
  },

  /**
   * Keluar dan mencabut session aktif via Better Auth
   * POST /api/auth/sign-out
   */
  async signOut(): Promise<void> {
    try {
      await fetch(`${AUTH_URL}/api/auth/sign-out`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });
    } catch {
      // Abaikan kegagalan jaringan saat sign-out
    }
  },

  /**
   * Memperbarui informasi profil pengguna (nama tampilan)
   * POST /api/auth/update-user
   */
  async updateProfile(payload: UpdateProfilePayload): Promise<User> {
    const response = await fetch(`${AUTH_URL}/api/auth/update-user`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: payload.name.trim() }),
    });

    const data = await handleAuthResponse<{ user?: BetterAuthUser }>(response);

    if (data?.user) {
      return {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        avatarUrl: data.user.image ?? undefined,
        emailVerified: data.user.emailVerified,
        createdAt: data.user.createdAt,
      };
    }

    // Jika response tidak menyertakan full user, ambil session terbaru
    const refreshed = await this.getSession();
    if (!refreshed) {
      throw new Error("Gagal memuat profil setelah pembaruan.");
    }
    return refreshed;
  },

  /**
   * Mengubah kata sandi pengguna via Better Auth emailAndPassword
   * POST /api/auth/change-password
   */
  async changePassword(payload: ChangePasswordPayload): Promise<void> {
    const response = await fetch(`${AUTH_URL}/api/auth/change-password`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        currentPassword: payload.currentPassword,
        newPassword: payload.newPassword,
        revokeOtherSessions: payload.revokeOtherSessions ?? false,
      }),
    });

    await handleAuthResponse(response);
  },

  /**
   * Membuat user baru oleh ADMIN via Better Auth Admin Plugin
   * POST /api/auth/admin/create-user
   * Sesuai referensi: docs/api-contract.md Bagian 5.3
   */
  async createWriterUser(payload: {
    email: string;
    password: string;
    name: string;
    role?: "USER" | "ADMIN";
  }): Promise<User> {
    const response = await fetch(`${AUTH_URL}/api/auth/admin/create-user`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: payload.email.trim(),
        password: payload.password,
        name: payload.name.trim(),
        role: payload.role ?? "USER",
      }),
    });

    const data = await handleAuthResponse<{ user?: BetterAuthUser }>(response);
    if (!data?.user) {
      throw new Error("Gagal membuat akun pengguna.");
    }

    return {
      id: data.user.id,
      name: data.user.name,
      email: data.user.email,
      role: data.user.role,
      avatarUrl: data.user.image ?? undefined,
      emailVerified: data.user.emailVerified,
      createdAt: data.user.createdAt,
    };
  },
};


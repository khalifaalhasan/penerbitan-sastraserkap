/**
 * API Client Helper — Sastra Serkap
 * 
 * Helper fetch terpusat untuk memfasilitasi integrasi frontend dengan Backend API.
 * Sesuai referensi: docs/api-contract.md
 */

// Disini: Konfigurasi base URL diarahkan ke environment variable NEXT_PUBLIC_API_URL
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export interface ApiErrorResponse {
  message: string;
  code?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  status: number;
  data?: ApiErrorResponse;

  constructor(status: number, message: string, data?: ApiErrorResponse) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/**
 * Disini: Helper fetch utama dengan penanganan token Better Auth dan serialisasi JSON.
 */
export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${cleanEndpoint}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  // Disini: Tambahkan Authorization token jika disimpan di client storage / Better Auth token
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("sastra_serkap_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const response = await fetch(url, {
    ...options,
    credentials: options.credentials ?? "include",
    headers,
  });

  if (!response.ok) {
    let errorData: ApiErrorResponse | undefined;
    try {
      errorData = await response.json();
    } catch {
      // Body bukan JSON
    }
    throw new ApiError(
      response.status,
      errorData?.message || `HTTP ${response.status}: ${response.statusText}`,
      errorData
    );
  }

  // Jika response 204 No Content
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

/**
 * API Client Helper — Sastra Serkap
 * 
 * Helper fetch terpusat untuk memfasilitasi integrasi frontend dengan Backend API.
 * Sesuai referensi: docs/api-contract.md
 */

// Base URL diarahkan ke environment variable NEXT_PUBLIC_API_URL, default ke port 4000 (NestJS Backend)
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export interface ApiErrorResponse {
  statusCode?: number;
  error?: string;
  message?: string | string[];
  path?: string;
  timestamp?: string;
  requestId?: string;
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
 * Helper fetch utama dengan penanganan credentials cookie Better Auth dan serialisasi JSON.
 */
export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${cleanEndpoint}`;

  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers as Record<string, string>),
  };

  // Hanya set Content-Type JSON jika bukan FormData
  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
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

    let parsedMessage = `HTTP ${response.status}: ${response.statusText}`;
    if (errorData?.message) {
      if (Array.isArray(errorData.message)) {
        parsedMessage = errorData.message.join(", ");
      } else {
        parsedMessage = errorData.message;
      }
    } else if (errorData?.error) {
      parsedMessage = errorData.error;
    }

    throw new ApiError(response.status, parsedMessage, errorData);
  }

  // Jika response 204 No Content
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

/**
 * Submission Service — Sastra Serkap
 * 
 * Menangani komunikasi langsung dengan backend API resource Submissions.
 * Sesuai referensi: docs/api-contract.md (Bagian 9: Submission API & Bagian 11: File Storage)
 */

import { apiClient } from "@/lib/api-client";
import type {
  Submission,
  SubmissionStatus,
  SubmissionType,
  Role,
} from "@/types";

export interface GetSubmissionsParams {
  status?: SubmissionStatus | "ALL";
  type?: SubmissionType | "ALL";
  search?: string;
  userId?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateSubmissionPayload {
  type: SubmissionType;
  title: string;
  description: string;
  isDraft: boolean;
  fileUrl?: string;
  fileName?: string;
  authorBio: {
    penName: string;
    bio: string;
    phone: string;
  };
  sastraDetail?: {
    genre: string;
    pageCount: number;
    language?: string;
    isbn?: string;
  };
  puisiDetail?: {
    theme: string;
    stanzaCount?: number;
    wordCount?: number;
  };
}

export interface UpdateDraftPayload {
  title?: string;
  description?: string;
  isDraft?: boolean;
  fileUrl?: string;
  fileName?: string;
  sastraDetail?: {
    genre?: string;
    pageCount?: number;
    language?: string;
    isbn?: string;
  };
  puisiDetail?: {
    theme?: string;
    stanzaCount?: number;
    wordCount?: number;
  };
}

export interface FileUploadResponse {
  url: string;
  fileName: string;
  key: string;
}

/**
 * Normalisasi data submission dari format Backend API ke Frontend Presentation Model
 */
export function mapBackendToSubmission(data: any): Submission {
  return {
    id: data.id,
    userId: data.userId,
    authorName: data.authorName || data.author?.name || "Penulis",
    authorEmail: data.author?.email || data.authorEmail || "",
    authorBio: {
      penName: data.penName || data.authorName || "",
      bio: typeof data.authorBio === "string" ? data.authorBio : data.authorBio?.bio || "",
      phone: data.authorPhone || data.authorBio?.phone || "",
    },
    type: data.type,
    title: data.title,
    description: data.description || "",
    status: data.status,
    currentReviewerId: data.currentReviewer?.id ?? data.currentReviewerId ?? null,
    currentReviewerName: data.currentReviewer?.name ?? data.currentReviewerName ?? null,
    sastraDetail: data.sastraDetail ?? (data.type === "SASTRA" && data.detail ? {
      id: data.detail.id || data.id,
      submissionId: data.id,
      genre: data.detail.genre || "",
      pageCount: data.detail.pageCount || 0,
      language: data.detail.language || "Indonesia",
      isbn: data.detail.isbn || null,
    } : null),
    puisiDetail: data.puisiDetail ?? (data.type === "PUISI" && data.detail ? {
      id: data.detail.id || data.id,
      submissionId: data.id,
      theme: data.detail.theme || "",
      stanzaCount: data.detail.stanzaCount || 0,
      wordCount: data.detail.wordCount || 0,
    } : null),
    files: Array.isArray(data.files)
      ? data.files.map((f: any) => ({
          id: f.id,
          submissionId: data.id,
          fileUrl: f.fileUrl,
          fileName: f.fileName,
          fileSize: f.fileSize || "1.5 MB",
          version: f.version || 1,
          uploadedById: f.uploadedById || data.userId,
          uploadedAt: f.uploadedAt || f.createdAt || new Date().toISOString(),
        }))
      : data.file
      ? [{
          id: data.file.id,
          submissionId: data.id,
          fileUrl: data.file.fileUrl,
          fileName: data.file.fileName,
          fileSize: "1.5 MB",
          version: data.file.version || 1,
          uploadedById: data.userId,
          uploadedAt: data.file.uploadedAt || new Date().toISOString(),
        }]
      : [],
    statusHistory: Array.isArray(data.histories)
      ? data.histories.map((h: any) => ({
          id: h.id,
          submissionId: data.id,
          fromStatus: h.fromStatus,
          toStatus: h.toStatus,
          actorId: h.actor?.id || h.actorId || "",
          actorName: h.actor?.name || h.actorName || "Editor",
          actorRole: (h.actor?.role || h.actorRole || "ADMIN") as Role,
          note: h.note || null,
          createdAt: h.createdAt,
        }))
      : Array.isArray(data.statusHistory)
      ? data.statusHistory
      : [],
    submittedAt: data.submittedAt,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export const submissionService = {
  /**
   * Mengambil daftar naskah terpaginasi dari Backend API
   * GET /api/v1/submissions
   */
  async getSubmissions(params: GetSubmissionsParams = {}): Promise<PaginatedResult<Submission>> {
    const query = new URLSearchParams();

    if (params.status && params.status !== "ALL") {
      query.set("status", params.status);
    }
    if (params.type && params.type !== "ALL") {
      query.set("type", params.type);
    }
    if (params.search && params.search.trim()) {
      query.set("q", params.search.trim());
    }
    if (params.userId) {
      query.set("userId", params.userId);
    }
    if (params.page) {
      query.set("page", String(params.page));
    }
    if (params.limit) {
      query.set("limit", String(params.limit));
    }

    const endpoint = `/submissions${query.toString() ? `?${query.toString()}` : ""}`;
    const result = await apiClient<{
      data: any[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>(endpoint, { method: "GET" });

    return {
      data: (result.data || []).map(mapBackendToSubmission),
      meta: result.meta || {
        total: result.data?.length || 0,
        page: params.page || 1,
        limit: params.limit || 10,
        totalPages: 1,
      },
    };
  },

  /**
   * Mengambil detail naskah berdasarkan ID
   * GET /api/v1/submissions/:id
   */
  async getSubmissionById(id: string): Promise<Submission> {
    const result = await apiClient<any>(`/submissions/${id}`, {
      method: "GET",
    });

    return mapBackendToSubmission(result);
  },

  /**
   * Membuat naskah baru (Sastra / Puisi)
   * POST /api/v1/submissions
   */
  async createSubmission(payload: CreateSubmissionPayload): Promise<Submission> {
    const result = await apiClient<any>("/submissions", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    return mapBackendToSubmission(result);
  },

  /**
   * Memperbarui draf naskah mandiri
   * PATCH /api/v1/submissions/:id
   */
  async updateDraftSubmission(id: string, payload: UpdateDraftPayload): Promise<Submission> {
    const result = await apiClient<any>(`/submissions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });

    return mapBackendToSubmission(result);
  },

  /**
   * Mengirimkan naskah revisi (Penulis)
   * POST /api/v1/submissions/:id/resubmit
   */
  async resubmitSubmission(
    id: string,
    payload: { fileUrl: string; fileName: string; note: string }
  ): Promise<Submission> {
    const result = await apiClient<any>(`/submissions/${id}/resubmit`, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    return mapBackendToSubmission(result);
  },

  /**
   * Mengubah status editorial naskah (Admin)
   * PATCH /api/v1/submissions/:id/status
   */
  async updateSubmissionStatus(
    id: string,
    status: SubmissionStatus,
    note?: string
  ): Promise<Submission> {
    const trimmedNote = note?.trim();
    const result = await apiClient<any>(`/submissions/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(trimmedNote ? { status, note: trimmedNote } : { status }),
    });

    return mapBackendToSubmission(result);
  },

  /**
   * Mengunggah berkas naskah manuskrip ke storage S3/MinIO
   * POST /api/v1/files/upload
   */
  async uploadFile(file: File): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append("file", file);

    const result = await apiClient<FileUploadResponse>("/files/upload", {
      method: "POST",
      body: formData,
    });

    return result;
  },
};

import { ApiError, apiClient } from "@/lib/api-client";
import type {
  AuthorBio,
  CatalogEntry,
  PuisiDetail,
  Role,
  SastraDetail,
  Submission,
  SubmissionFile,
  SubmissionStatus,
  SubmissionStatusHistory,
  SubmissionType,
} from "../types";

export interface GetSubmissionsParams {
  role?: Role;
  userId?: string;
  status?: SubmissionStatus | "ALL";
  type?: SubmissionType | "ALL";
  search?: string;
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

export interface SubmissionStats {
  total: number;
  awaitingReview: number;
  inReview: number;
  actionRequired: number;
  resubmitted: number;
  approved: number;
  rejected: number;
  draft: number;
}

interface BackendUserRef {
  id: string;
  name: string;
  email?: string;
}

interface BackendFile {
  id: string;
  fileUrl: string;
  fileName: string;
  version: number;
  uploadedById?: string;
  uploadedAt: string;
}

interface BackendHistory {
  id: string;
  fromStatus: SubmissionStatus | null;
  toStatus: SubmissionStatus;
  note?: string | null;
  actor: BackendUserRef;
  createdAt: string;
}

interface BackendSastraDetail {
  genre: string;
  pageCount: number;
  language?: string | null;
  isbn?: string | null;
}

interface BackendPuisiDetail {
  theme: string;
  stanzaCount?: number | null;
  wordCount?: number | null;
}

interface BackendSubmission {
  id: string;
  title: string;
  type: SubmissionType;
  status: SubmissionStatus;
  description: string;
  authorName: string;
  penName?: string | null;
  authorBio?: string | null;
  authorPhone?: string | null;
  userId: string;
  currentReviewer?: BackendUserRef | null;
  submittedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  detail?: BackendSastraDetail | BackendPuisiDetail | null;
  file?: BackendFile | null;
  files?: BackendFile[];
  histories?: BackendHistory[];
}

interface BackendCatalogItem {
  id: string;
  slug: string;
  title: string;
  type: SubmissionType;
  coverImageUrl?: string | null;
  authorName: string;
  detail?: BackendSastraDetail | BackendPuisiDetail | null;
  publishedAt: string;
}

function mapSubmission(raw: BackendSubmission): Submission {
  const sastraRaw =
    raw.type === "SASTRA" && raw.detail && "genre" in raw.detail
      ? raw.detail
      : null;
  const puisiRaw =
    raw.type === "PUISI" && raw.detail && "theme" in raw.detail
      ? raw.detail
      : null;

  const sastraDetail: SastraDetail | null = sastraRaw
    ? {
        id: `${raw.id}-sastra`,
        submissionId: raw.id,
        genre: sastraRaw.genre,
        pageCount: sastraRaw.pageCount,
        language: sastraRaw.language ?? undefined,
        isbn: sastraRaw.isbn ?? null,
      }
    : null;

  const puisiDetail: PuisiDetail | null = puisiRaw
    ? {
        id: `${raw.id}-puisi`,
        submissionId: raw.id,
        theme: puisiRaw.theme,
        stanzaCount: puisiRaw.stanzaCount ?? undefined,
        wordCount: puisiRaw.wordCount ?? undefined,
      }
    : null;

  const rawFiles = raw.files ?? (raw.file ? [raw.file] : []);
  const files: SubmissionFile[] = rawFiles.map((file) => ({
    id: file.id,
    submissionId: raw.id,
    fileUrl: file.fileUrl,
    fileName: file.fileName,
    version: file.version,
    uploadedById: file.uploadedById ?? raw.userId,
    uploadedAt: file.uploadedAt,
  }));

  const statusHistory: SubmissionStatusHistory[] = (raw.histories ?? []).map(
    (history) => ({
      id: history.id,
      submissionId: raw.id,
      fromStatus: history.fromStatus,
      toStatus: history.toStatus,
      actorId: history.actor.id,
      actorName: history.actor.name,
      actorRole: history.actor.id === raw.userId ? "USER" : "ADMIN",
      note: history.note ?? null,
      createdAt: history.createdAt,
    })
  );

  const authorBio: AuthorBio | undefined =
    raw.penName || raw.authorBio || raw.authorPhone
      ? {
          penName: raw.penName ?? raw.authorName,
          bio: raw.authorBio ?? "",
          phone: raw.authorPhone ?? "",
        }
      : undefined;

  return {
    id: raw.id,
    userId: raw.userId,
    authorName: raw.authorName,
    authorEmail: "",
    authorBio,
    type: raw.type,
    title: raw.title,
    description: raw.description,
    status: raw.status,
    currentReviewerId: raw.currentReviewer?.id ?? null,
    currentReviewerName: raw.currentReviewer?.name ?? null,
    sastraDetail,
    puisiDetail,
    files,
    statusHistory,
    submittedAt: raw.submittedAt ?? null,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function formatCatalogSummary(
  type: SubmissionType,
  detail?: BackendSastraDetail | BackendPuisiDetail | null
): string {
  if (!detail) return type;
  if (type === "SASTRA" && "genre" in detail) {
    return `${detail.genre} • ${detail.pageCount} halaman`;
  }
  if (type === "PUISI" && "theme" in detail) {
    const parts = [detail.theme];
    if (detail.stanzaCount) parts.push(`${detail.stanzaCount} bait`);
    return parts.join(" • ");
  }
  return type;
}

function mapCatalogItem(raw: BackendCatalogItem): CatalogEntry {
  return {
    id: raw.id,
    submissionId: raw.id,
    title: raw.title,
    type: raw.type,
    slug: raw.slug,
    coverImageUrl: raw.coverImageUrl ?? null,
    authorName: raw.authorName,
    isPublished: true,
    publishedAt: raw.publishedAt,
    detailSummary: formatCatalogSummary(raw.type, raw.detail),
  };
}

export interface CreateSubmissionPayload {
  title: string;
  description: string;
  type: SubmissionType;
  isDraft: boolean;
  fileUrl?: string;
  fileName?: string;
  authorBio?: {
    penName?: string;
    bio?: string;
    phone?: string;
  };
  sastraDetail?: {
    genre: string;
    pageCount: number;
    language?: string;
    isbn?: string | null;
  } | null;
  puisiDetail?: {
    theme: string;
    stanzaCount?: number;
    wordCount?: number;
  } | null;
}

export const submissionService = {
  async getSubmissions(
    params: GetSubmissionsParams = {}
  ): Promise<PaginatedResult<Submission>> {
    const query = new URLSearchParams();
    if (params.status && params.status !== "ALL") {
      query.set("status", params.status);
    }
    if (params.type && params.type !== "ALL") {
      query.set("type", params.type);
    }
    if (params.search?.trim()) {
      query.set("q", params.search.trim());
    }
    if (params.page) {
      query.set("page", String(params.page));
    }
    if (params.limit) {
      query.set("limit", String(params.limit));
    }

    const qs = query.toString();
    const res = await apiClient<PaginatedResult<BackendSubmission>>(
      `/submissions${qs ? `?${qs}` : ""}`
    );

    return {
      data: res.data.map(mapSubmission),
      meta: res.meta,
    };
  },

  async getStats(): Promise<SubmissionStats> {
    const res = await this.getSubmissions({ page: 1, limit: 100 });
    const items = res.data;

    return {
      total: res.meta.total,
      awaitingReview: items.filter((s) => s.status === "AWAITING_REVIEW").length,
      inReview: items.filter((s) => s.status === "IN_REVIEW").length,
      actionRequired: items.filter((s) => s.status === "ACTION_REQUIRED").length,
      resubmitted: items.filter((s) => s.status === "RESUBMITTED").length,
      approved: items.filter((s) => s.status === "APPROVED").length,
      rejected: items.filter((s) => s.status === "REJECTED").length,
      draft: items.filter((s) => s.status === "DRAFT").length,
    };
  },

  async getSubmissionById(id: string): Promise<Submission | null> {
    try {
      const raw = await apiClient<BackendSubmission>(`/submissions/${id}`);
      return mapSubmission(raw);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 404 || err.status === 403)) {
        return null;
      }
      throw err;
    }
  },

  async createSubmission(payload: CreateSubmissionPayload): Promise<Submission> {
    const body = {
      title: payload.title,
      description: payload.description,
      type: payload.type,
      isDraft: payload.isDraft,
      ...(payload.fileUrl ? { fileUrl: payload.fileUrl } : {}),
      ...(payload.fileName ? { fileName: payload.fileName } : {}),
      ...(payload.authorBio ? { authorBio: payload.authorBio } : {}),
      ...(payload.sastraDetail
        ? {
            sastraDetail: {
              genre: payload.sastraDetail.genre,
              pageCount: payload.sastraDetail.pageCount,
              ...(payload.sastraDetail.language
                ? { language: payload.sastraDetail.language }
                : {}),
              ...(payload.sastraDetail.isbn
                ? { isbn: payload.sastraDetail.isbn }
                : {}),
            },
          }
        : {}),
      ...(payload.puisiDetail ? { puisiDetail: payload.puisiDetail } : {}),
    };

    const raw = await apiClient<BackendSubmission>("/submissions", {
      method: "POST",
      body: JSON.stringify(body),
    });

    return mapSubmission(raw);
  },

  async updateDraft(
    id: string,
    payload: Partial<CreateSubmissionPayload>
  ): Promise<Submission> {
    const raw = await apiClient<BackendSubmission>(`/submissions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });

    return mapSubmission(raw);
  },

  async updateSubmissionStatus(
    id: string,
    newStatus: SubmissionStatus,
    note?: string
  ): Promise<Submission> {
    const raw = await apiClient<BackendSubmission>(`/submissions/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({
        status: newStatus,
        ...(note ? { note } : {}),
      }),
    });

    return mapSubmission(raw);
  },

  async resubmitSubmission(
    id: string,
    file: { fileName: string; fileUrl: string },
    note: string
  ): Promise<Submission> {
    const raw = await apiClient<BackendSubmission>(
      `/submissions/${id}/resubmit`,
      {
        method: "POST",
        body: JSON.stringify({
          fileUrl: file.fileUrl,
          fileName: file.fileName,
          note,
        }),
      }
    );

    return mapSubmission(raw);
  },

  async getCatalog(params?: {
    type?: SubmissionType;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<CatalogEntry[]> {
    const query = new URLSearchParams();
    if (params?.type) query.set("type", params.type);
    if (params?.search?.trim()) query.set("q", params.search.trim());
    if (params?.page) query.set("page", String(params.page));
    query.set("limit", String(params?.limit ?? 50));

    const qs = query.toString();
    const res = await apiClient<PaginatedResult<BackendCatalogItem>>(
      `/catalog${qs ? `?${qs}` : ""}`
    );

    return res.data.map(mapCatalogItem);
  },
};

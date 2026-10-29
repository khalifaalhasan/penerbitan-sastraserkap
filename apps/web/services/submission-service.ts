import type {
  Submission,
  SubmissionStatus,
  SubmissionType,
  Role,
  CatalogEntry,
  AuthorBio,
  SastraDetail,
  PuisiDetail,
} from "../types";
import {
  INITIAL_SUBMISSIONS,
  INITIAL_CATALOG_ENTRIES,
} from "../lib/mock-data";

const SUBMISSIONS_STORAGE_KEY = "sastra_serkap_submissions";
const CATALOG_STORAGE_KEY = "sastra_serkap_catalog";

// Data Dummy: Menggunakan local storage sebagai media persistensi simulasi selama fase pengembangan frontend
// Disini: Ganti fungsi-fungsi berikut untuk melakukan request HTTP ke endpoint backend saat server BE siap
function getStoredSubmissions(): Submission[] {
  if (typeof window === "undefined") {
    return INITIAL_SUBMISSIONS;
  }
  try {
    const item = window.localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
    if (item) {
      return JSON.parse(item);
    }
  } catch {
    // fallback
  }
  return INITIAL_SUBMISSIONS;
}

function saveSubmissions(data: Submission[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

function getStoredCatalog(): CatalogEntry[] {
  if (typeof window === "undefined") {
    return INITIAL_CATALOG_ENTRIES;
  }
  try {
    const item = window.localStorage.getItem(CATALOG_STORAGE_KEY);
    if (item) {
      return JSON.parse(item);
    }
  } catch {
    // fallback
  }
  return INITIAL_CATALOG_ENTRIES;
}

function saveCatalog(data: CatalogEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export interface GetSubmissionsParams {
  role: Role;
  userId: string;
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

export const submissionService = {
  // Disini: Hubungkan fungsi ini dengan endpoint GET /submissions sesuai docs/api-contract.md
  // Data Dummy: Saat ini memfilter dan memaginasi data naskah dari local storage
  getSubmissions(params: GetSubmissionsParams): PaginatedResult<Submission> {
    const all = getStoredSubmissions();
    const {
      role,
      userId,
      status = "ALL",
      type = "ALL",
      search = "",
      page = 1,
      limit = 10,
    } = params;

    // Filter by ownership if USER (FR9 in PRD & docs/api-contract.md section 4.3)
    let filtered =
      role === "ADMIN"
        ? all
        : all.filter((s) => s.userId === userId);

    // Filter by status
    if (status !== "ALL") {
      filtered = filtered.filter((s) => s.status === status);
    }

    // Filter by type
    if (type !== "ALL") {
      filtered = filtered.filter((s) => s.type === type);
    }

    // Filter by search query (title, author, genre/theme)
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.authorName.toLowerCase().includes(q) ||
          s.authorBio?.penName.toLowerCase().includes(q) ||
          (s.sastraDetail && s.sastraDetail.genre.toLowerCase().includes(q)) ||
          (s.puisiDetail && s.puisiDetail.theme.toLowerCase().includes(q))
      );
    }

    // Sort by updated/submitted date desc
    filtered.sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt).getTime() -
        new Date(a.updatedAt || a.createdAt).getTime()
    );

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const start = (currentPage - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    return {
      data: paginated,
      meta: {
        total,
        page: currentPage,
        limit,
        totalPages,
      },
    };
  },

  // Disini: Hubungkan fungsi ini dengan endpoint GET /submissions/:id sesuai docs/api-contract.md
  // Data Dummy: Mengambil detail naskah berdasarkan ID dari local storage
  getSubmissionById(id: string, role: Role, userId: string): Submission | null {
    const all = getStoredSubmissions();
    const found = all.find((s) => s.id === id);
    if (!found) return null;

    // Ownership check for USER role
    if (role === "USER" && found.userId !== userId) {
      return null;
    }

    return found;
  },

  // Disini: Hubungkan fungsi ini dengan endpoint POST /submissions sesuai docs/api-contract.md
  // Data Dummy: Menyimpan naskah baru ke dalam local storage simulasi
  createSubmission(payload: {
    userId: string;
    authorName: string;
    authorEmail: string;
    authorBio?: AuthorBio;
    type: SubmissionType;
    title: string;
    description: string;
    isDraft: boolean;
    sastraDetail?: Omit<SastraDetail, "id" | "submissionId"> | null;
    puisiDetail?: Omit<PuisiDetail, "id" | "submissionId"> | null;
    fileName?: string;
    fileUrl?: string;
  }): Submission {
    const all = getStoredSubmissions();
    const newId = `sub-${Date.now()}`;
    const now = new Date().toISOString();
    const initialStatus: SubmissionStatus = payload.isDraft
      ? "DRAFT"
      : "AWAITING_REVIEW";

    const newSubmission: Submission = {
      id: newId,
      userId: payload.userId,
      authorName: payload.authorName,
      authorEmail: payload.authorEmail,
      authorBio: payload.authorBio,
      type: payload.type,
      title: payload.title,
      description: payload.description,
      status: initialStatus,
      currentReviewerId: null,
      currentReviewerName: null,
      submittedAt: payload.isDraft ? null : now,
      createdAt: now,
      updatedAt: now,
      sastraDetail: payload.sastraDetail
        ? {
            id: `sas-${Date.now()}`,
            submissionId: newId,
            genre: payload.sastraDetail.genre,
            pageCount: payload.sastraDetail.pageCount,
            language: payload.sastraDetail.language || "Indonesia",
            isbn: null,
          }
        : null,
      puisiDetail: payload.puisiDetail
        ? {
            id: `pui-${Date.now()}`,
            submissionId: newId,
            theme: payload.puisiDetail.theme,
            stanzaCount: payload.puisiDetail.stanzaCount,
            wordCount: payload.puisiDetail.wordCount,
          }
        : null,
      files: payload.fileName
        ? [
            {
              id: `file-${Date.now()}`,
              submissionId: newId,
              fileName: payload.fileName,
              fileUrl:
                payload.fileUrl ||
                `https://storage.sastraserkap.id/mock/${payload.fileName}`,
              fileSize: "1.8 MB",
              version: 1,
              uploadedById: payload.userId,
              uploadedAt: now,
            },
          ]
        : [],
      statusHistory: [
        {
          id: `hist-${Date.now()}`,
          submissionId: newId,
          fromStatus: null,
          toStatus: initialStatus,
          actorId: payload.userId,
          actorName: payload.authorName,
          actorRole: "USER",
          note: payload.isDraft
            ? "Naskah disimpan sebagai draf mandiri."
            : "Naskah resmi diajukan untuk proses seleksi editorial.",
          createdAt: now,
        },
      ],
    };

    const updated = [newSubmission, ...all];
    saveSubmissions(updated);
    return newSubmission;
  },

  // Disini: Hubungkan fungsi ini dengan endpoint PATCH /submissions/:id/status sesuai docs/api-contract.md
  // Data Dummy: Memperbarui status kurasi naskah dan auto-publish ke katalog lokal
  updateSubmissionStatus(
    id: string,
    newStatus: SubmissionStatus,
    note: string,
    actor: { id: string; name: string; role: Role }
  ): Submission {
    const all = getStoredSubmissions();
    const index = all.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new Error("Naskah tidak ditemukan.");
    }

    const current = all[index]!;
    const prevStatus = current.status;
    const now = new Date().toISOString();

    const newHistory = {
      id: `hist-${Date.now()}`,
      submissionId: id,
      fromStatus: prevStatus,
      toStatus: newStatus,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      note: note.trim() ? note : null,
      createdAt: now,
    };

    const updatedSubmission: Submission = {
      ...current,
      status: newStatus,
      currentReviewerId:
        newStatus === "IN_REVIEW" ? actor.id : current.currentReviewerId,
      currentReviewerName:
        newStatus === "IN_REVIEW" ? actor.name : current.currentReviewerName,
      submittedAt:
        current.submittedAt || (newStatus === "AWAITING_REVIEW" ? now : null),
      updatedAt: now,
      statusHistory: [newHistory, ...current.statusHistory],
    };

    all[index] = updatedSubmission;
    saveSubmissions(all);

    // Auto-Publish Rule (PRD 4.1 & ERD 1.7 & api-contract 9.6)
    if (newStatus === "APPROVED") {
      const catalog = getStoredCatalog();
      const existing = catalog.find((c) => c.submissionId === id);
      if (!existing) {
        const baseSlug =
          updatedSubmission.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)+/g, "") || `karya-${id}`;
        const slug = catalog.some((c) => c.slug === baseSlug)
          ? `${baseSlug}-${id}`
          : baseSlug;

        const detailSummary =
          updatedSubmission.type === "SASTRA"
            ? `${updatedSubmission.sastraDetail?.genre || "Prosa"} • ${updatedSubmission.sastraDetail?.pageCount || 0} Halaman`
            : `Kumpulan Puisi • ${updatedSubmission.puisiDetail?.stanzaCount || 0} Bait • Tema ${updatedSubmission.puisiDetail?.theme || "Umum"}`;

        const newCatalogEntry: CatalogEntry = {
          id: `cat-${Date.now()}`,
          submissionId: id,
          title: updatedSubmission.title,
          type: updatedSubmission.type,
          slug,
          authorName:
            updatedSubmission.authorBio?.penName || updatedSubmission.authorName,
          isPublished: true,
          publishedAt: now,
          detailSummary,
        };
        saveCatalog([newCatalogEntry, ...catalog]);
      }
    }

    return updatedSubmission;
  },

  // Disini: Hubungkan fungsi ini dengan endpoint POST /submissions/:id/resubmit sesuai docs/api-contract.md
  // Data Dummy: Menambahkan file revisi versi baru ke dalam naskah di local storage
  resubmitSubmission(
    id: string,
    fileData: { fileName: string; fileUrl: string; fileSize?: string },
    note: string,
    actor: { id: string; name: string }
  ): Submission {
    const all = getStoredSubmissions();
    const index = all.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new Error("Naskah tidak ditemukan.");
    }

    const current = all[index]!;
    const now = new Date().toISOString();
    const newVersion = current.files.length + 1;

    const newFile = {
      id: `file-${Date.now()}`,
      submissionId: id,
      fileName: fileData.fileName,
      fileUrl: fileData.fileUrl,
      fileSize: fileData.fileSize || "2.0 MB",
      version: newVersion,
      uploadedById: actor.id,
      uploadedAt: now,
    };

    const newHistory = {
      id: `hist-${Date.now()}`,
      submissionId: id,
      fromStatus: current.status,
      toStatus: "RESUBMITTED" as SubmissionStatus,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: "USER" as Role,
      note: note.trim() ? note : "Mengunggah revisi naskah versi baru.",
      createdAt: now,
    };

    const updatedSubmission: Submission = {
      ...current,
      status: "RESUBMITTED",
      updatedAt: now,
      files: [newFile, ...current.files],
      statusHistory: [newHistory, ...current.statusHistory],
    };

    all[index] = updatedSubmission;
    saveSubmissions(all);
    return updatedSubmission;
  },

  // Disini: Hubungkan fungsi ini dengan endpoint GET /catalog sesuai docs/api-contract.md
  // Data Dummy: Mengambil daftar karya yang telah di-approve dan terbit dari local storage
  getCatalog(): CatalogEntry[] {
    return getStoredCatalog();
  },

  // Disini: Hubungkan kalkulasi metrik dengan agregasi server atau endpoint statistik backend jika tersedia
  // Data Dummy: Menghitung jumlah status naskah berdasarkan data simulasi aktif
  getStats(role: Role, userId: string): SubmissionStats {
    const all = getStoredSubmissions();
    const dataset =
      role === "ADMIN" ? all : all.filter((s) => s.userId === userId);

    return {
      total: dataset.length,
      awaitingReview: dataset.filter((s) => s.status === "AWAITING_REVIEW").length,
      inReview: dataset.filter((s) => s.status === "IN_REVIEW").length,
      actionRequired: dataset.filter((s) => s.status === "ACTION_REQUIRED").length,
      resubmitted: dataset.filter((s) => s.status === "RESUBMITTED").length,
      approved: dataset.filter((s) => s.status === "APPROVED").length,
      rejected: dataset.filter((s) => s.status === "REJECTED").length,
      draft: dataset.filter((s) => s.status === "DRAFT").length,
    };
  },

  resetToInitialMock(): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(SUBMISSIONS_STORAGE_KEY);
      window.localStorage.removeItem(CATALOG_STORAGE_KEY);
    } catch {
      // ignore
    }
  },
};

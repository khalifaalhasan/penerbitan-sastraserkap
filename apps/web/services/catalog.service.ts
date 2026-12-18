/**
 * Catalog Service — Sastra Serkap
 * 
 * Menangani komunikasi langsung dengan backend API resource Catalog.
 * Sesuai referensi: docs/api-contract.md (Bagian 8: Catalog API)
 */

import { apiClient } from "@/lib/api-client";
import type { CatalogEntry, SubmissionType } from "@/types";

export interface GetCatalogParams {
  search?: string;
  type?: SubmissionType | "ALL";
  page?: number;
  limit?: number;
}

export interface CatalogPaginatedResult {
  data: CatalogEntry[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export function mapBackendToCatalogEntry(item: any): CatalogEntry {
  return {
    id: item.id,
    // TODO(BE): GET /api/v1/catalog saat ini tidak menyertakan submissionId; jangan fallback ke item.id (CatalogEntry.id)
    submissionId: item.submissionId ?? null,
    title: item.title,
    type: item.type,
    slug: item.slug,
    coverImageUrl: item.coverImageUrl || null,
    authorName: item.authorName || "Penulis Serkap",
    isPublished: item.isPublished ?? true,
    publishedAt: item.publishedAt || item.createdAt || new Date().toISOString(),
    detailSummary:
      item.detailSummary ||
      (item.type === "SASTRA"
        ? `Genre: ${item.detail?.genre || "Sastra"} • ${item.detail?.pageCount || 0} hlm`
        : `Tema: ${item.detail?.theme || "Puisi"} • ${item.detail?.stanzaCount || 0} bait`),
  };
}

export const catalogService = {
  /**
   * Mengambil daftar karya terbit di katalog publik
   * GET /api/v1/catalog
   */
  async getCatalog(params: GetCatalogParams = {}): Promise<CatalogPaginatedResult> {
    const query = new URLSearchParams();

    if (params.search && params.search.trim()) {
      query.set("q", params.search.trim());
    }
    if (params.type && params.type !== "ALL") {
      query.set("type", params.type);
    }
    if (params.page) {
      query.set("page", String(params.page));
    }
    if (params.limit) {
      query.set("limit", String(params.limit));
    }

    const endpoint = `/catalog${query.toString() ? `?${query.toString()}` : ""}`;
    const result = await apiClient<{
      data: any[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>(endpoint, { method: "GET" });

    return {
      data: (result.data || []).map(mapBackendToCatalogEntry),
      meta: result.meta || {
        total: result.data?.length || 0,
        page: params.page || 1,
        limit: params.limit || 10,
        totalPages: 1,
      },
    };
  },

  /**
   * Mengambil detail karya terbit berdasarkan slug publik
   * GET /api/v1/catalog/:slug
   */
  async getCatalogBySlug(slug: string): Promise<any> {
    return apiClient(`/catalog/${slug}`, { method: "GET" });
  },

  /**
   * Memperbarui metadata katalog (cover image / slug) oleh admin
   * PATCH /api/v1/catalog/:id
   */
  async updateCatalog(
    id: string,
    payload: { slug?: string; coverImageUrl?: string | null }
  ): Promise<any> {
    return apiClient(`/catalog/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
};


/**
 * Dashboard Service — Sastra Serkap
 * 
 * Mengambil ringkasan statistik dan aktivitas naskah terkini dari Backend API.
 * Sesuai referensi: docs/api-contract.md (Bagian 9: Submission API)
 */

import { apiClient } from "@/lib/api-client";
import { mapBackendToSubmission } from "./submission-service";
import type { Submission } from "@/types";

export interface DashboardStats {
  total: number;
  awaitingReview: number;
  inReview: number;
  actionRequired: number;
  resubmitted: number;
  approved: number;
  rejected: number;
  draft: number;
}

export interface DashboardData {
  stats: DashboardStats;
  recentSubmissions: Submission[];
}

export const dashboardService = {
  /**
   * Mengambil data analitik metrik dan naskah terkini secara asinkron dari backend
   */
  async getDashboardData(): Promise<DashboardData> {
    // Ambil metadata total berdasarkan filter status secara paralel dari backend
    const [
      totalRes,
      awaitingRes,
      inReviewRes,
      actionReqRes,
      resubmittedRes,
      approvedRes,
      rejectedRes,
      draftRes,
      recentRes,
    ] = await Promise.all([
      apiClient<{ meta: { total: number } }>("/submissions?limit=1"),
      apiClient<{ meta: { total: number } }>("/submissions?status=AWAITING_REVIEW&limit=1"),
      apiClient<{ meta: { total: number } }>("/submissions?status=IN_REVIEW&limit=1"),
      apiClient<{ meta: { total: number } }>("/submissions?status=ACTION_REQUIRED&limit=1"),
      apiClient<{ meta: { total: number } }>("/submissions?status=RESUBMITTED&limit=1"),
      apiClient<{ meta: { total: number } }>("/submissions?status=APPROVED&limit=1"),
      apiClient<{ meta: { total: number } }>("/submissions?status=REJECTED&limit=1"),
      apiClient<{ meta: { total: number } }>("/submissions?status=DRAFT&limit=1"),
      apiClient<{ data: any[] }>("/submissions?limit=5"),
    ]);

    const stats: DashboardStats = {
      total: totalRes.meta?.total ?? 0,
      awaitingReview: awaitingRes.meta?.total ?? 0,
      inReview: inReviewRes.meta?.total ?? 0,
      actionRequired: actionReqRes.meta?.total ?? 0,
      resubmitted: resubmittedRes.meta?.total ?? 0,
      approved: approvedRes.meta?.total ?? 0,
      rejected: rejectedRes.meta?.total ?? 0,
      draft: draftRes.meta?.total ?? 0,
    };

    const recentSubmissions = (recentRes.data || []).map(mapBackendToSubmission);

    return {
      stats,
      recentSubmissions,
    };
  },
};


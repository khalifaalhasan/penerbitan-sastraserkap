/**
 * Notification Service — Sastra Serkap
 * 
 * Menangani komunikasi dengan backend notification & email service.
 * Sesuai referensi: docs/api-contract.md (Bagian 12: Notifications API)
 */

import { apiClient } from "@/lib/api-client";
import type { NotificationItem } from "@/types";

export interface ListNotificationsParams {
  isRead?: boolean;
  page?: number;
  limit?: number;
}

export interface ListNotificationsResponse {
  data: NotificationItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ResendNotificationPayload {
  submissionId?: string;
  recipientEmail: string;
  type?: "SUBMISSION_REVIEW" | "SUBMISSION_REVISED" | "SUBMISSION_APPROVED" | "SUBMISSION_REJECTED" | "GENERAL";
}

export interface ResendNotificationResponse {
  success: boolean;
  message: string;
  deliveryStatus: "DELIVERED" | "PENDING" | "FAILED";
  lastSentAt: string;
  recipientEmail: string;
}

export const notificationService = {
  /**
   * Mengambil daftar notifikasi milik pengguna yang sedang login
   * GET /api/v1/notifications
   */
  async getNotifications(params: ListNotificationsParams = {}): Promise<ListNotificationsResponse> {
    const query = new URLSearchParams();
    if (typeof params.isRead === "boolean") {
      query.set("isRead", String(params.isRead));
    }
    if (params.page) {
      query.set("page", String(params.page));
    }
    if (params.limit) {
      query.set("limit", String(params.limit));
    }

    const endpoint = `/notifications${query.toString() ? `?${query.toString()}` : ""}`;
    return apiClient<ListNotificationsResponse>(endpoint, { method: "GET" });
  },

  /**
   * Menandai notifikasi telah dibaca
   * PATCH /api/v1/notifications/:id/read
   */
  async markAsRead(id: string): Promise<NotificationItem> {
    return apiClient<NotificationItem>(`/notifications/${id}/read`, {
      method: "PATCH",
    });
  },

  /**
   * Mengirim ulang notifikasi email kepada penerima terkait submission / event.
   * 
   * TODO(API CREATE): Integrate POST /api/v1/notifications/resend-email
   * Reference: docs/api-contract.md (Section 12: Notifications API)
   * Catatan: Pengiriman email nyata ditangani secara asinkron oleh Backend via BullMQ/Redis.
   * Frontend tidak melakukan simulasi pengiriman palsu.
   */
  async resendEmail(payload: ResendNotificationPayload): Promise<ResendNotificationResponse> {
    try {
      const result = await apiClient<ResendNotificationResponse>(
        "/notifications/resend-email",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );
      return result;
    } catch (error: any) {
      // TODO(BE): Jika endpoint belum diimplementasikan di NestJS Backend, berikan error terisolasi yang jelas
      if (error?.status === 404 || error?.message?.includes("404")) {
        throw new Error(
          "Endpoint pengiriman ulang email (/notifications/resend-email) sedang dalam antrean pengembangan backend (TODO: BE)."
        );
      }
      throw error;
    }
  },
};

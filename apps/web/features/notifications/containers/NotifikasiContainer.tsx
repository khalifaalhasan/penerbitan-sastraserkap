"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { Button } from "@repo/ui/button";
import { AlertCircle, Bell, Clock } from "@repo/ui/icons";

import { notificationService } from "@/services/notification-service";
import type { NotificationItem } from "@/types";

const JENIS: Record<NotificationItem["type"], string> = {
  STATUS_CHANGE: "Perubahan status",
  NEW_SUBMISSION: "Naskah baru",
  RESUBMISSION: "Revisi masuk",
};

export function NotifikasiContainer() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await notificationService.getNotifications({ limit: 100 });
      setItems(result.data);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memuat notifikasi."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const markRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setItems((current) =>
        current.map((item) =>
          item.id === id ? { ...item, isRead: true } : item
        )
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal menandai notifikasi."
      );
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="border-b-2 border-[#262626] pb-4">
        <h1 className="font-serif text-3xl font-black italic tracking-tight text-white sm:text-4xl">
          Notifikasi.
        </h1>
        <p className="mt-1 text-xs text-[#888888]">
          Kabar perubahan status dan pengajuan naskah.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 border-2 border-[#ff3333] bg-[#111111] p-4 text-xs text-[#ff5555]"
        >
          <AlertCircle className="h-4 w-4" />
          <span className="flex-1">{errorMessage}</span>
          <Button variant="outline" size="sm" onClick={load}>
            Coba Lagi
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="py-20 text-center">
          <Clock className="mx-auto h-8 w-8 animate-spin text-[#ccff00]" />
          <p className="mt-3 text-xs text-[#888888]">Memuat notifikasi...</p>
        </div>
      ) : items.length === 0 && !errorMessage ? (
        <div className="border-2 border-[#2b2b2b] bg-[#111111] py-16 text-center">
          <Bell className="mx-auto h-10 w-10 text-[#555555]" />
          <p className="mt-3 text-sm text-[#888888]">Belum ada notifikasi.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className={`flex flex-col justify-between gap-4 border-2 bg-[#111111] p-5 sm:flex-row sm:items-start ${
                item.isRead ? "border-[#2b2b2b]" : "border-[#ccff00]"
              }`}
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#888888]">
                  {JENIS[item.type] ?? item.type}
                  {!item.isRead && (
                    <span className="ml-2 text-[#ccff00]">Belum dibaca</span>
                  )}
                </p>
                <h2 className="mt-1 font-serif text-lg font-bold text-white">
                  {item.title}
                </h2>
                <p className="mt-1 text-sm text-[#bbbbbb]">{item.message}</p>
                <p className="mt-2 text-xs text-[#888888]">
                  {new Date(item.createdAt).toLocaleString("id-ID")}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {item.relatedSubmissionId && (
                  <Button asChild variant="outline" size="sm">
                    <Link
                      href={`/dashboard/submissions/${item.relatedSubmissionId}`}
                    >
                      Buka Naskah
                    </Link>
                  </Button>
                )}
                {!item.isRead && (
                  <Button size="sm" onClick={() => void markRead(item.id)}>
                    Tandai Dibaca
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

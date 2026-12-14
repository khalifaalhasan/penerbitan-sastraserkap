"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/auth-context";
import { dashboardService, type DashboardStats } from "@/services/dashboard.service";
import type { Submission } from "@/types";
import { DashboardBanner } from "../components/DashboardBanner";
import { DashboardStatsGrid } from "../components/DashboardStatsGrid";
import { RecentSubmissionsTable } from "../components/RecentSubmissionsTable";
import { AlertCircle, RotateCcw, Clock } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";

export function DashboardContainer() {
  const { activeRole, currentUser } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentSubmissions, setRecentSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!currentUser) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Mengambil statistik dan 5 naskah terkini secara live dari backend API
      const result = await dashboardService.getDashboardData();
      setStats(result.stats);
      setRecentSubmissions(result.recentSubmissions);
    } catch (err: any) {
      setErrorMessage(
        err.message || "Gagal memuat data ringkasan dashboard dari backend."
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (isLoading) {
    return (
      <div className="py-24 text-center space-y-4 font-sans">
        <Clock className="mx-auto h-8 w-8 animate-spin text-[#ccff00]" />
        <p className="font-serif italic text-sm text-[#aaaaaa]">
          Memuat data ringkasan editorial dari server...
        </p>
      </div>
    );
  }

  if (errorMessage || !stats) {
    return (
      <div className="rounded-xs border-2 border-[#ff3333] bg-[#111111] p-8 max-w-xl mx-auto shadow-[6px_6px_0px_#ff3333] text-center space-y-4 font-sans">
        <AlertCircle className="mx-auto h-12 w-12 text-[#ff5555]" />
        <h2 className="font-serif italic text-xl font-bold text-white">
          Koneksi API Gagal
        </h2>
        <p className="text-xs text-[#aaaaaa] leading-relaxed">
          {errorMessage || "Tidak dapat memuat ringkasan dashboard dari server backend."}
        </p>
        <div className="pt-2">
          <Button
            type="button"
            onClick={loadDashboard}
            variant="outline"
            size="sm"
            className="gap-2 text-xs border-2 border-[#333333] hover:border-[#ccff00] hover:text-[#ccff00]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Coba Muat Ulang
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 font-sans">
      <DashboardBanner
        activeRole={activeRole}
        currentUser={currentUser}
        awaitingReviewCount={stats.awaitingReview}
      />

      <DashboardStatsGrid activeRole={activeRole} stats={stats} />

      <RecentSubmissionsTable
        activeRole={activeRole}
        recentSubmissions={recentSubmissions}
        actionRequiredCount={stats.actionRequired}
      />
    </div>
  );
}

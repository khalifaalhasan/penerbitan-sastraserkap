"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { submissionService, type SubmissionStats } from "@/services/submission-service";
import type { Submission } from "@/types";
import { DashboardBanner } from "../components/DashboardBanner";
import { DashboardStatsGrid } from "../components/DashboardStatsGrid";
import { RecentSubmissionsTable } from "../components/RecentSubmissionsTable";

export function DashboardContainer() {
  const { activeRole, currentUser } = useAuth();
  const [stats, setStats] = useState<SubmissionStats | null>(null);
  const [recentSubmissions, setRecentSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    if (!currentUser) return;

    // Menghitung ringkasan statistik dan naskah terkini dari service
    // Disini: Hubungkan pemanggilan ini dengan endpoint analitik/statistik backend dan GET /submissions?limit=5
    const dataStats = submissionService.getStats(activeRole, currentUser.id);
    setStats(dataStats);

    const list = submissionService.getSubmissions({
      role: activeRole,
      userId: currentUser.id,
      limit: 5,
    });
    setRecentSubmissions(list.data);
  }, [activeRole, currentUser]);

  if (!stats) {
    return (
      <div className="py-20 text-center text-sm text-[#888888]">
        Memuat ringkasan dashboard...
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

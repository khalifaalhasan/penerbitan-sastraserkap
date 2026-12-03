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
    let active = true;

    Promise.all([
      submissionService.getStats(),
      submissionService.getSubmissions({
        role: activeRole,
        userId: currentUser.id,
        limit: 5,
      }),
    ])
      .then(([dataStats, list]) => {
        if (!active) return;
        setStats(dataStats);
        setRecentSubmissions(list.data);
      })
      .catch(() => {
        if (!active) return;
        setStats({
          total: 0,
          awaitingReview: 0,
          inReview: 0,
          actionRequired: 0,
          resubmitted: 0,
          approved: 0,
          rejected: 0,
          draft: 0,
        });
        setRecentSubmissions([]);
      });

    return () => {
      active = false;
    };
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

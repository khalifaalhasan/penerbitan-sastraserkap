import React from "react";
import type { Role } from "@/types";
import type { SubmissionStats } from "@/services/submission-service";
import {
  Files,
  FileClock,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "@repo/ui/icons";

interface DashboardStatsGridProps {
  activeRole: Role;
  stats: SubmissionStats;
}

export function DashboardStatsGrid({ activeRole, stats }: DashboardStatsGridProps) {
  if (activeRole === "ADMIN") {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#121212] p-5 shadow-[3px_3px_0px_#1c1c1c]">
          <div className="flex items-center justify-between text-[#888888] text-[11px] font-bold uppercase tracking-wider">
            <span>Total Naskah Masuk</span>
            <Files className="h-4 w-4 text-[#777777]" />
          </div>
          <div className="mt-3 text-3xl font-black font-serif italic text-white">
            {stats.total}
          </div>
        </div>

        <div className="rounded-xs border-2 border-[#ffaa00] bg-[#121212] p-5 shadow-[3px_3px_0px_rgba(255,170,0,0.3)]">
          <div className="flex items-center justify-between text-[#ffaa00] text-[11px] font-bold uppercase tracking-wider">
            <span>Menunggu Review</span>
            <Clock className="h-4 w-4 text-[#ffaa00]" />
          </div>
          <div className="mt-3 text-3xl font-black font-serif italic text-[#ffaa00]">
            {stats.awaitingReview}
          </div>
        </div>

        <div className="rounded-xs border-2 border-[#00f0ff] bg-[#121212] p-5 shadow-[3px_3px_0px_rgba(0,240,255,0.3)]">
          <div className="flex items-center justify-between text-[#00f0ff] text-[11px] font-bold uppercase tracking-wider">
            <span>Sedang Ditelaah</span>
            <FileClock className="h-4 w-4 text-[#00f0ff]" />
          </div>
          <div className="mt-3 text-3xl font-black font-serif italic text-[#00f0ff]">
            {stats.inReview}
          </div>
        </div>

        <div className="rounded-xs border-2 border-[#ccff00] bg-[#121212] p-5 shadow-[3px_3px_0px_#ccff00]">
          <div className="flex items-center justify-between text-[#ccff00] text-[11px] font-bold uppercase tracking-wider">
            <span>Disetujui / Terbit</span>
            <CheckCircle2 className="h-4 w-4 text-[#ccff00]" />
          </div>
          <div className="mt-3 text-3xl font-black font-serif italic text-[#ccff00]">
            {stats.approved}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#121212] p-5 shadow-[3px_3px_0px_#1c1c1c]">
        <div className="flex items-center justify-between text-[#888888] text-[11px] font-bold uppercase tracking-wider">
          <span>Naskah Saya</span>
          <Files className="h-4 w-4 text-[#777777]" />
        </div>
        <div className="mt-3 text-3xl font-black font-serif italic text-white">
          {stats.total}
        </div>
      </div>

      <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#121212] p-5 shadow-[3px_3px_0px_#1c1c1c]">
        <div className="flex items-center justify-between text-[#888888] text-[11px] font-bold uppercase tracking-wider">
          <span>Dalam Antrean / Review</span>
          <Clock className="h-4 w-4 text-[#777777]" />
        </div>
        <div className="mt-3 text-3xl font-black font-serif italic text-white">
          {stats.awaitingReview + stats.inReview}
        </div>
      </div>

      <div
        className={`rounded-xs border-2 p-5 ${
          stats.actionRequired > 0
            ? "border-[#ff3333] bg-[#121212] shadow-[3px_3px_0px_rgba(255,51,51,0.4)]"
            : "border-[#2b2b2b] bg-[#121212] shadow-[3px_3px_0px_#1c1c1c]"
        }`}
      >
        <div className="flex items-center justify-between text-[#ff5555] text-[11px] font-bold uppercase tracking-wider">
          <span>Perlu Revisi</span>
          <AlertCircle className="h-4 w-4 text-[#ff5555]" />
        </div>
        <div className="mt-3 text-3xl font-black font-serif italic text-[#ff5555]">
          {stats.actionRequired}
        </div>
      </div>

      <div className="rounded-xs border-2 border-[#ccff00] bg-[#121212] p-5 shadow-[3px_3px_0px_#ccff00]">
        <div className="flex items-center justify-between text-[#ccff00] text-[11px] font-bold uppercase tracking-wider">
          <span>Karya Diterbitkan</span>
          <CheckCircle2 className="h-4 w-4 text-[#ccff00]" />
        </div>
        <div className="mt-3 text-3xl font-black font-serif italic text-[#ccff00]">
          {stats.approved}
        </div>
      </div>
    </div>
  );
}

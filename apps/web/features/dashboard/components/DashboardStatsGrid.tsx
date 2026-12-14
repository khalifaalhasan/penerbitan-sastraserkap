import React from "react";
import Link from "next/link";
import type { Role } from "@/types";
import type { DashboardStats as SubmissionStats } from "@/services/dashboard.service";
import {
  Files,
  FileClock,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "@repo/ui/icons";

interface DashboardStatsGridProps {
  activeRole: Role;
  stats: SubmissionStats;
}

export function DashboardStatsGrid({ activeRole, stats }: DashboardStatsGridProps) {
  if (activeRole === "ADMIN") {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Naskah */}
        <div className="flex flex-col justify-between rounded-xs border-2 border-[#2b2b2b] bg-[#121212] p-5 shadow-[3px_3px_0px_#1c1c1c] transition-all hover:border-[#444444]">
          <div>
            <div className="flex items-center justify-between text-[#888888] text-[11px] font-bold uppercase tracking-wider">
              <span>Total Naskah Masuk</span>
              <Files className="h-4 w-4 text-[#777777]" />
            </div>
            <div className="mt-3 text-3xl font-black font-serif italic text-white">
              {stats.total}
            </div>
            <p className="mt-1 text-[11px] text-[#777777]">Seluruh pengajuan dari semua penulis</p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#222222]">
            <Link
              href="/dashboard/submissions"
              className="inline-flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-[#a0a0a0] hover:text-white transition-colors"
            >
              <span>Buka Daftar Naskah</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 2: Menunggu Review */}
        <div className="flex flex-col justify-between rounded-xs border-2 border-[#ffaa00] bg-[#121212] p-5 shadow-[3px_3px_0px_rgba(255,170,0,0.3)] transition-all hover:border-[#ffbb33]">
          <div>
            <div className="flex items-center justify-between text-[#ffaa00] text-[11px] font-bold uppercase tracking-wider">
              <span>Menunggu Review</span>
              <Clock className="h-4 w-4 text-[#ffaa00]" />
            </div>
            <div className="mt-3 text-3xl font-black font-serif italic text-[#ffaa00]">
              {stats.awaitingReview}
            </div>
            <p className="mt-1 text-[11px] text-[#888888]">Naskah baru belum ditinjau editor</p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#2a2415]">
            <Link
              href="/dashboard/submissions?status=AWAITING_REVIEW"
              className="inline-flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-[#ffaa00] hover:underline underline-offset-4 transition-all"
            >
              <span>Mulai Antrean Review</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 3: Sedang Ditelaah */}
        <div className="flex flex-col justify-between rounded-xs border-2 border-[#00f0ff] bg-[#121212] p-5 shadow-[3px_3px_0px_rgba(0,240,255,0.3)] transition-all hover:border-[#33f3ff]">
          <div>
            <div className="flex items-center justify-between text-[#00f0ff] text-[11px] font-bold uppercase tracking-wider">
              <span>Sedang Ditelaah</span>
              <FileClock className="h-4 w-4 text-[#00f0ff]" />
            </div>
            <div className="mt-3 text-3xl font-black font-serif italic text-[#00f0ff]">
              {stats.inReview}
            </div>
            <p className="mt-1 text-[11px] text-[#888888]">Dalam proses kurasi kurator/editor</p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#13282b]">
            <Link
              href="/dashboard/submissions?status=IN_REVIEW"
              className="inline-flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-[#00f0ff] hover:underline underline-offset-4 transition-all"
            >
              <span>Lihat Telaah Berjalan</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 4: Disetujui / Terbit */}
        <div className="flex flex-col justify-between rounded-xs border-2 border-[#ccff00] bg-[#121212] p-5 shadow-[3px_3px_0px_#ccff00] transition-all hover:border-[#ddff33]">
          <div>
            <div className="flex items-center justify-between text-[#ccff00] text-[11px] font-bold uppercase tracking-wider">
              <span>Disetujui / Terbit</span>
              <CheckCircle2 className="h-4 w-4 text-[#ccff00]" />
            </div>
            <div className="mt-3 text-3xl font-black font-serif italic text-[#ccff00]">
              {stats.approved}
            </div>
            <p className="mt-1 text-[11px] text-[#888888]">Karya lolos kurasi & publikasi</p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#232b10]">
            <Link
              href="/dashboard/submissions?status=APPROVED"
              className="inline-flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-[#ccff00] hover:underline underline-offset-4 transition-all"
            >
              <span>Buka Naskah Disetujui</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // USER (Penulis) Cards
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Card 1: Naskah Saya */}
      <div className="flex flex-col justify-between rounded-xs border-2 border-[#2b2b2b] bg-[#121212] p-5 shadow-[3px_3px_0px_#1c1c1c] transition-all hover:border-[#444444]">
        <div>
          <div className="flex items-center justify-between text-[#888888] text-[11px] font-bold uppercase tracking-wider">
            <span>Naskah Saya</span>
            <Files className="h-4 w-4 text-[#777777]" />
          </div>
          <div className="mt-3 text-3xl font-black font-serif italic text-white">
            {stats.total}
          </div>
          <p className="mt-1 text-[11px] text-[#777777]">Total pengajuan naskah karya Anda</p>
        </div>
        <div className="mt-4 pt-3 border-t border-[#222222]">
          <Link
            href="/dashboard/submissions"
            className="inline-flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-[#a0a0a0] hover:text-white transition-colors"
          >
            <span>Buka Semua Naskah</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Card 2: Dalam Antrean / Review */}
      <div className="flex flex-col justify-between rounded-xs border-2 border-[#2b2b2b] bg-[#121212] p-5 shadow-[3px_3px_0px_#1c1c1c] transition-all hover:border-[#444444]">
        <div>
          <div className="flex items-center justify-between text-[#888888] text-[11px] font-bold uppercase tracking-wider">
            <span>Dalam Antrean / Review</span>
            <Clock className="h-4 w-4 text-[#777777]" />
          </div>
          <div className="mt-3 text-3xl font-black font-serif italic text-white">
            {stats.awaitingReview + stats.inReview}
          </div>
          <p className="mt-1 text-[11px] text-[#777777]">Sedang menunggu atau diproses kurasi</p>
        </div>
        <div className="mt-4 pt-3 border-t border-[#222222]">
          <Link
            href="/dashboard/submissions?status=AWAITING_REVIEW"
            className="inline-flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-[#ccff00] hover:underline underline-offset-4 transition-all"
          >
            <span>Pantau Antrean Naskah</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Card 3: Perlu Revisi */}
      <div
        className={`flex flex-col justify-between rounded-xs border-2 p-5 ${
          stats.actionRequired > 0
            ? "border-[#ff3333] bg-[#121212] shadow-[3px_3px_0px_rgba(255,51,51,0.4)]"
            : "border-[#2b2b2b] bg-[#121212] shadow-[3px_3px_0px_#1c1c1c]"
        }`}
      >
        <div>
          <div className="flex items-center justify-between text-[#ff5555] text-[11px] font-bold uppercase tracking-wider">
            <span>Perlu Revisi</span>
            <AlertCircle className="h-4 w-4 text-[#ff5555]" />
          </div>
          <div className="mt-3 text-3xl font-black font-serif italic text-[#ff5555]">
            {stats.actionRequired}
          </div>
          <p className="mt-1 text-[11px] text-[#777777]">Catatan kurasi yang butuh perbaikan</p>
        </div>
        <div className="mt-4 pt-3 border-t border-[#2d1818]">
          <Link
            href="/dashboard/submissions?status=ACTION_REQUIRED"
            className="inline-flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-[#ff5555] hover:underline underline-offset-4 transition-all"
          >
            <span>Tinjau Catatan Revisi</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Card 4: Karya Diterbitkan */}
      <div className="flex flex-col justify-between rounded-xs border-2 border-[#ccff00] bg-[#121212] p-5 shadow-[3px_3px_0px_#ccff00]">
        <div>
          <div className="flex items-center justify-between text-[#ccff00] text-[11px] font-bold uppercase tracking-wider">
            <span>Karya Diterbitkan</span>
            <CheckCircle2 className="h-4 w-4 text-[#ccff00]" />
          </div>
          <div className="mt-3 text-3xl font-black font-serif italic text-[#ccff00]">
            {stats.approved}
          </div>
          <p className="mt-1 text-[11px] text-[#888888]">Karya disetujui redaksi</p>
        </div>
        <div className="mt-4 pt-3 border-t border-[#232b10]">
          <Link
            href="/dashboard/submissions?status=APPROVED"
            className="inline-flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-[#ccff00] hover:underline underline-offset-4 transition-all"
          >
            <span>Lihat Karya Terbit</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

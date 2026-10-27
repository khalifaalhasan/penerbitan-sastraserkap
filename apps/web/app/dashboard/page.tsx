"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../../contexts/auth-context";
import { submissionService, type SubmissionStats } from "../../services/submission-service";
import type { Submission } from "../../types";
import {
  Files,
  FileClock,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  ArrowRight,
  BookOpen,
  Sparkles,
  RotateCcw,
  Eye,
} from "@repo/ui/icons";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui/card";
import { Button } from "@repo/ui/button";
import { Badge } from "@repo/ui/badge";
import { STATUS_MAP, formatDate, formatType } from "../../lib/status-utils";

export default function DashboardOverviewPage() {
  const { activeRole, currentUser } = useAuth();
  const [stats, setStats] = useState<SubmissionStats | null>(null);
  const [recentSubmissions, setRecentSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    const dataStats = submissionService.getStats(activeRole, currentUser.id);
    setStats(dataStats);

    const list = submissionService.getSubmissions({
      role: activeRole,
      userId: currentUser.id,
      limit: 5,
    });
    setRecentSubmissions(list.data);
  }, [activeRole, currentUser.id]);

  if (!stats) return null;

  return (
    <div className="space-y-8 font-sans">
      {/* Top Banner / Welcome — Editorial Headline */}
      <div className="flex flex-col justify-between gap-4 rounded-xs border-2 border-[#2b2b2b] bg-[#111111] p-6 sm:p-8 shadow-[4px_4px_0px_#1f1f1f] sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-serif italic text-3xl sm:text-4xl font-black tracking-tight text-white">
              {activeRole === "ADMIN"
                ? "Meja Kurasi & Telaah Editorial."
                : `Ruang Kerja ${currentUser.name}.`}
            </h1>
            <Badge variant="default" className="text-[10px]">
              {activeRole === "ADMIN" ? "Editor" : "Penulis"}
            </Badge>
          </div>
          <p className="mt-2 text-xs sm:text-sm text-[#888888] leading-relaxed max-w-2xl">
            {activeRole === "ADMIN"
              ? "Pantau dan kurasi manuskrip sastra & puisi yang diajukan para penulis ke Penerbitan Sastra Serkap. Tinjau naskah, kirim masukan revisi, atau setujui karya untuk otomatis terbit."
              : "Kelola seluruh karya yang Anda ajukan, pantau status kurasi redaksi secara transparan, dan tanggapi catatan perbaikan editor."}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {activeRole === "USER" ? (
            <Link href="/dashboard/submissions/new">
              <Button className="gap-2 shadow-[3px_3px_0px_#ffffff]">
                <Plus className="h-4 w-4" />
                Ajukan Naskah Baru
              </Button>
            </Link>
          ) : (
            <Link href="/dashboard/submissions?status=AWAITING_REVIEW">
              <Button variant="default" className="gap-2 shadow-[3px_3px_0px_#ffffff]">
                <Clock className="h-4 w-4" />
                Antrean Masuk ({stats.awaitingReview})
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Metric Stat Cards — Brutalist High-Contrast */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {activeRole === "ADMIN" ? (
          <>
            <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#121212] p-5 shadow-[3px_3px_0px_#1c1c1c]">
              <div className="flex items-center justify-between text-[#888888] text-[11px] font-bold uppercase tracking-wider">
                <span>Total Naskah Masuk</span>
                <Files className="h-4 w-4 text-[#777777]" />
              </div>
              <div className="mt-3 text-3xl font-black font-serif italic text-white">
                {stats.total}
              </div>
              <p className="text-[11px] text-[#666666] mt-1">
                Seluruh arsip naskah dalam sistem
              </p>
            </div>

            <div className="rounded-xs border-2 border-[#ffaa00] bg-[#121212] p-5 shadow-[3px_3px_0px_rgba(255,170,0,0.3)]">
              <div className="flex items-center justify-between text-[#ffaa00] text-[11px] font-bold uppercase tracking-wider">
                <span>Menunggu Review</span>
                <Clock className="h-4 w-4 text-[#ffaa00]" />
              </div>
              <div className="mt-3 text-3xl font-black font-serif italic text-[#ffaa00]">
                {stats.awaitingReview}
              </div>
              <p className="text-[11px] text-[#888888] mt-1">
                Perlu ditinjau oleh tim redaksi
              </p>
            </div>

            <div className="rounded-xs border-2 border-[#00f0ff] bg-[#121212] p-5 shadow-[3px_3px_0px_rgba(0,240,255,0.3)]">
              <div className="flex items-center justify-between text-[#00f0ff] text-[11px] font-bold uppercase tracking-wider">
                <span>Sedang Ditelaah</span>
                <FileClock className="h-4 w-4 text-[#00f0ff]" />
              </div>
              <div className="mt-3 text-3xl font-black font-serif italic text-[#00f0ff]">
                {stats.inReview}
              </div>
              <p className="text-[11px] text-[#888888] mt-1">
                Dalam proses telaah mendalam
              </p>
            </div>

            <div className="rounded-xs border-2 border-[#ccff00] bg-[#121212] p-5 shadow-[3px_3px_0px_#ccff00]">
              <div className="flex items-center justify-between text-[#ccff00] text-[11px] font-bold uppercase tracking-wider">
                <span>Disetujui / Terbit</span>
                <CheckCircle2 className="h-4 w-4 text-[#ccff00]" />
              </div>
              <div className="mt-3 text-3xl font-black font-serif italic text-[#ccff00]">
                {stats.approved}
              </div>
              <p className="text-[11px] text-[#888888] mt-1">
                Karya live di katalog publik Serkap
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#121212] p-5 shadow-[3px_3px_0px_#1c1c1c]">
              <div className="flex items-center justify-between text-[#888888] text-[11px] font-bold uppercase tracking-wider">
                <span>Naskah Saya</span>
                <Files className="h-4 w-4 text-[#777777]" />
              </div>
              <div className="mt-3 text-3xl font-black font-serif italic text-white">
                {stats.total}
              </div>
              <p className="text-[11px] text-[#666666] mt-1">
                Total karya yang Anda ajukan
              </p>
            </div>

            <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#121212] p-5 shadow-[3px_3px_0px_#1c1c1c]">
              <div className="flex items-center justify-between text-[#888888] text-[11px] font-bold uppercase tracking-wider">
                <span>Dalam Antrean / Review</span>
                <Clock className="h-4 w-4 text-[#777777]" />
              </div>
              <div className="mt-3 text-3xl font-black font-serif italic text-white">
                {stats.awaitingReview + stats.inReview}
              </div>
              <p className="text-[11px] text-[#666666] mt-1">
                Sedang dievaluasi oleh editor
              </p>
            </div>

            <div className={`rounded-xs border-2 p-5 ${stats.actionRequired > 0 ? "border-[#ff3333] bg-[#121212] shadow-[3px_3px_0px_rgba(255,51,51,0.4)]" : "border-[#2b2b2b] bg-[#121212] shadow-[3px_3px_0px_#1c1c1c]"}`}>
              <div className="flex items-center justify-between text-[#ff5555] text-[11px] font-bold uppercase tracking-wider">
                <span>Perlu Revisi Anda</span>
                <AlertCircle className="h-4 w-4 text-[#ff5555]" />
              </div>
              <div className="mt-3 text-3xl font-black font-serif italic text-[#ff5555]">
                {stats.actionRequired}
              </div>
              <p className="text-[11px] text-[#888888] mt-1">
                Memerlukan unggahan perbaikan
              </p>
            </div>

            <div className="rounded-xs border-2 border-[#ccff00] bg-[#121212] p-5 shadow-[3px_3px_0px_#ccff00]">
              <div className="flex items-center justify-between text-[#ccff00] text-[11px] font-bold uppercase tracking-wider">
                <span>Naskah Diterima</span>
                <CheckCircle2 className="h-4 w-4 text-[#ccff00]" />
              </div>
              <div className="mt-3 text-3xl font-black font-serif italic text-[#ccff00]">
                {stats.approved}
              </div>
              <p className="text-[11px] text-[#888888] mt-1">
                Telah terbit ke katalog publik
              </p>
            </div>
          </>
        )}
      </div>

      {/* Action Required Banner for Author */}
      {activeRole === "USER" && stats.actionRequired > 0 && (
        <div className="flex flex-col gap-3 rounded-xs border-2 border-[#ff3333] bg-[#ff3333]/10 p-5 text-white shadow-[4px_4px_0px_#ff3333] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 text-[#ff5555] shrink-0" />
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-[#ff5555]">
                Tindakan Diperlukan: Ada {stats.actionRequired} naskah menunggu revisi Anda
              </p>
              <p className="text-xs text-[#dddddd] mt-0.5 leading-relaxed">
                Editor telah memberikan catatan kurasi. Buka naskah terkait untuk membaca masukan redaksi dan mengunggah berkas revisi terbaru.
              </p>
            </div>
          </div>
          <Link href="/dashboard/submissions?status=ACTION_REQUIRED">
            <Button size="sm" variant="destructive" className="shrink-0 gap-1.5">
              Tinjau Catatan Revisi
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      )}

      {/* Recent Submissions Section */}
      <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#111111] shadow-[4px_4px_0px_#1f1f1f]">
        <div className="flex flex-row items-center justify-between p-6 border-b-2 border-[#242424]">
          <div>
            <h2 className="font-serif italic text-xl font-bold text-white tracking-tight">
              {activeRole === "ADMIN" ? "Naskah Terkini Masuk" : "Pengajuan Terkini Saya"}
            </h2>
            <p className="text-xs text-[#888888] mt-0.5">
              {activeRole === "ADMIN"
                ? "Daftar naskah terbaru yang memerlukan perhatian atau baru saja diperbarui oleh penulis."
                : "Pantau perkembangan naskah yang baru-baru ini Anda ajukan."}
            </p>
          </div>
          <Link href="/dashboard/submissions">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              Lihat Semua
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <div className="p-6">
          {recentSubmissions.length === 0 ? (
            <div className="py-12 text-center">
              <Files className="mx-auto h-10 w-10 text-[#555555]" />
              <p className="mt-2 text-sm font-bold uppercase tracking-wider text-white">
                Belum ada naskah terdaftar
              </p>
              <p className="text-xs text-[#777777] mt-1">
                {activeRole === "USER"
                  ? "Mulailah dengan mengajukan naskah pertama Anda."
                  : "Belum ada submission masuk dari penulis."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#222222]">
              {recentSubmissions.map((sub) => {
                const meta = STATUS_MAP[sub.status];
                return (
                  <div
                    key={sub.id}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-[#161616] px-3 rounded-xs transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/dashboard/submissions/${sub.id}`}
                          className="font-serif italic font-bold text-base text-white hover:text-[#ccff00] underline-offset-4 hover:underline transition-colors"
                        >
                          {sub.title}
                        </Link>
                        <Badge variant="outline" className="text-[10px]">
                          {formatType(sub.type)}
                        </Badge>
                        <Badge variant={meta.badgeVariant} className="text-[10px]">
                          {meta.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#888888]">
                        {activeRole === "ADMIN" ? (
                          <>
                            Penulis:{" "}
                            <span className="font-bold text-[#e0e0e0]">
                              {sub.authorBio?.penName || sub.authorName}
                            </span>{" "}
                            • Diajukan {formatDate(sub.submittedAt || sub.createdAt)}
                          </>
                        ) : (
                          <>Terakhir diperbarui {formatDate(sub.updatedAt)}</>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link href={`/dashboard/submissions/${sub.id}`}>
                        <Button variant="outline" size="sm" className="gap-1 text-xs">
                          <Eye className="h-3.5 w-3.5" />
                          Detail & Riwayat
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

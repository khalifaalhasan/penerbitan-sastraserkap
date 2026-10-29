import React from "react";
import Link from "next/link";
import type { Submission } from "@/types";
import type { StatusMeta } from "@/constants/status.constants";
import { formatDate, formatType } from "@/utils/formatters";
import { ArrowLeft, Sparkles } from "@repo/ui/icons";
import { Badge } from "@repo/ui/badge";

interface SubmissionDetailHeaderProps {
  submission: Submission;
  meta: StatusMeta;
}

export function SubmissionDetailHeader({
  submission,
  meta,
}: SubmissionDetailHeaderProps) {
  return (
    <div className="space-y-6">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard/submissions"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Naskah
        </Link>
        <span className="text-xs text-muted-foreground font-mono">
          ID: {submission.id}
        </span>
      </div>

      {/* Header Banner */}
      <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#111111] p-6 sm:p-8 shadow-[4px_4px_0px_#1c1c1c]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{formatType(submission.type)}</Badge>
              <Badge variant={meta.badgeVariant} className="text-xs">
                {meta.label}
              </Badge>
              {submission.status === "APPROVED" && (
                <Badge variant="success" className="gap-1 text-xs">
                  <Sparkles className="h-3 w-3" />
                  Katalog Publik Live
                </Badge>
              )}
            </div>
            <h1 className="font-serif italic text-3xl sm:text-4xl font-black tracking-tight text-white">
              {submission.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#888888] leading-relaxed">
              Oleh:{" "}
              <span className="font-bold text-white">
                {submission.authorBio?.penName || submission.authorName}
              </span>{" "}
              ({submission.authorEmail}) • Diajukan pada{" "}
              {formatDate(submission.submittedAt || submission.createdAt)}
            </p>
          </div>

          {/* Quick status pill / current reviewer */}
          <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#161616] p-4 text-xs space-y-2 shrink-0 min-w-[240px]">
            <div className="flex items-center justify-between text-[#888888]">
              <span className="uppercase tracking-wider text-[10px] font-bold">
                Status Alur:
              </span>
              <span className="font-bold text-white">{meta.label}</span>
            </div>
            <div className="flex items-center justify-between text-[#888888]">
              <span className="uppercase tracking-wider text-[10px] font-bold">
                Editor Penelaah:
              </span>
              <span className="font-bold text-[#ccff00]">
                {submission.currentReviewerName || "Belum ditugaskan"}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#888888]">
              <span className="uppercase tracking-wider text-[10px] font-bold">
                Versi Naskah:
              </span>
              <span className="font-mono font-bold text-white">
                v{submission.files.length || 1}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

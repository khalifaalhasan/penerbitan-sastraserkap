import React from "react";
import Link from "next/link";
import type { Role, User } from "@/types";
import { Plus, Clock, BookMarked, Files } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";
import { Badge } from "@repo/ui/badge";

interface DashboardBannerProps {
  activeRole: Role;
  currentUser: User | null;
  awaitingReviewCount: number;
}

export function DashboardBanner({
  activeRole,
  currentUser,
  awaitingReviewCount,
}: DashboardBannerProps) {
  const displayName = currentUser?.name || (activeRole === "ADMIN" ? "Editor" : "Penulis");

  return (
    <div className="flex flex-col justify-between gap-4 rounded-xs border-2 border-[#2b2b2b] bg-[#111111] p-6 sm:p-8 shadow-[4px_4px_0px_#1f1f1f] sm:flex-row sm:items-center">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-serif italic text-2xl sm:text-4xl font-black tracking-tight text-white">
            {activeRole === "ADMIN"
              ? "Meja Kurasi & Telaah Editorial."
              : `Ruang Kerja ${displayName}.`}
          </h1>
          <Badge variant={activeRole === "ADMIN" ? "default" : "secondary"} className="text-[10px]">
            {activeRole === "ADMIN" ? "Admin Editor" : "Penulis Sastra"}
          </Badge>
        </div>
        <p className="mt-1 text-xs text-[#888888]">
          {activeRole === "ADMIN"
            ? "Kelola proses editorial naskah masuk, kurasi karya sastra & puisi, dan pantau penerbitan."
            : "Kelola pengajuan naskah karya mandiri Anda, pantau catatan kurasi redaksi, dan lihat status penerbitan."}
        </p>
      </div>

      <div className="flex flex-wrap shrink-0 items-center gap-3">
        {activeRole === "USER" ? (
          <>
            <Link href="/dashboard/submissions">
              <Button
                variant="outline"
                className="gap-2 text-xs border-2 border-[#333333] hover:border-[#ccff00] hover:text-[#ccff00]"
              >
                <Files className="h-3.5 w-3.5" />
                Naskah Saya
              </Button>
            </Link>
            <Link href="/dashboard/submissions/new">
              <Button className="gap-2 shadow-[3px_3px_0px_#ffffff] text-xs">
                <Plus className="h-4 w-4" />
                Ajukan Naskah Baru
              </Button>
            </Link>
          </>
        ) : (
          <>
            <Link href="/dashboard/katalog">
              <Button
                variant="outline"
                className="gap-2 text-xs border-2 border-[#333333] hover:border-[#ccff00] hover:text-[#ccff00]"
              >
                <BookMarked className="h-3.5 w-3.5" />
                Katalog Publik
              </Button>
            </Link>
            <Link href="/dashboard/submissions?status=AWAITING_REVIEW">
              <Button variant="default" className="gap-2 shadow-[3px_3px_0px_#ffffff] text-xs">
                <Clock className="h-4 w-4" />
                Antrean Masuk ({awaitingReviewCount})
              </Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

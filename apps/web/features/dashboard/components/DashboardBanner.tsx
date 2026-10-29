import React from "react";
import Link from "next/link";
import type { Role, User } from "@/types";
import { Plus, Clock } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";
import { Badge } from "@repo/ui/badge";

interface DashboardBannerProps {
  activeRole: Role;
  currentUser: User;
  awaitingReviewCount: number;
}

export function DashboardBanner({
  activeRole,
  currentUser,
  awaitingReviewCount,
}: DashboardBannerProps) {
  return (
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
              Antrean Masuk ({awaitingReviewCount})
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}

import React from "react";
import Link from "next/link";
import type { Role, Submission } from "@/types";
import { STATUS_MAP } from "@/constants/status.constants";
import { formatDate, formatType } from "@/utils/formatters";
import { Files, ArrowRight, Eye, AlertCircle } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";
import { Badge } from "@repo/ui/badge";

interface RecentSubmissionsTableProps {
  activeRole: Role;
  recentSubmissions: Submission[];
  actionRequiredCount: number;
}

export function RecentSubmissionsTable({
  activeRole,
  recentSubmissions,
  actionRequiredCount,
}: RecentSubmissionsTableProps) {
  return (
    <div className="space-y-6">
      {/* Action Required Banner for Author */}
      {activeRole === "USER" && actionRequiredCount > 0 && (
        <div className="flex flex-col gap-3 rounded-xs border-2 border-[#ff3333] bg-[#ff3333]/10 p-5 text-white shadow-[4px_4px_0px_#ff3333] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 text-[#ff5555] shrink-0" />
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-[#ff5555]">
                Tindakan Diperlukan: Ada {actionRequiredCount} naskah menunggu revisi Anda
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

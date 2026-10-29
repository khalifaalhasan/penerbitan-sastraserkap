import React from "react";
import Link from "next/link";
import type { Role, Submission } from "@/types";
import {
  Shield,
  User,
  Clock,
  CheckCircle2,
  RotateCcw,
  XCircle,
  UploadCloud,
  Send,
} from "@repo/ui/icons";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui/card";
import { Button } from "@repo/ui/button";

interface SubmissionEditorialActionsProps {
  submission: Submission;
  activeRole: Role;
  onStartReview: () => void;
  onOpenModal: (modal: "APPROVE" | "REVISE" | "REJECT" | "RESUBMIT") => void;
  onSubmitDraft: () => void;
}

export function SubmissionEditorialActions({
  submission,
  activeRole,
  onStartReview,
  onOpenModal,
  onSubmitDraft,
}: SubmissionEditorialActionsProps) {
  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          {activeRole === "ADMIN" ? (
            <>
              <Shield className="h-4 w-4 text-primary" />
              Keputusan Editorial Admin
            </>
          ) : (
            <>
              <User className="h-4 w-4 text-primary" />
              Aksi Penulis
            </>
          )}
        </CardTitle>
        <CardDescription>
          {activeRole === "ADMIN"
            ? "Tindak lanjuti tahapan telaah sesuai alur kurasi PRD Sastra Serkap."
            : "Tanggapan dan tindakan yang dapat Anda ambil untuk naskah ini."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* ADMIN ACTIONS */}
        {activeRole === "ADMIN" && (
          <>
            {(submission.status === "AWAITING_REVIEW" ||
              submission.status === "RESUBMITTED") && (
              <Button
                onClick={onStartReview}
                className="w-full gap-2"
                variant="default"
              >
                <Clock className="h-4 w-4" />
                Mulai Telaah Naskah
              </Button>
            )}

            {submission.status === "IN_REVIEW" && (
              <div className="space-y-2">
                <Button
                  onClick={() => onOpenModal("APPROVE")}
                  className="w-full gap-2 bg-emerald-700 hover:bg-emerald-800 text-white"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Setujui & Terbitkan Otomatis
                </Button>

                <Button
                  onClick={() => onOpenModal("REVISE")}
                  className="w-full gap-2 bg-amber-600 hover:bg-amber-700 text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                  Minta Revisi ke Penulis
                </Button>

                <Button
                  onClick={() => onOpenModal("REJECT")}
                  className="w-full gap-2"
                  variant="destructive"
                >
                  <XCircle className="h-4 w-4" />
                  Tolak Naskah
                </Button>
              </div>
            )}

            {submission.status === "APPROVED" && (
              <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                <p className="font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Naskah Berstatus Terbit
                </p>
                <p className="mt-1 text-muted-foreground">
                  Karya otomatis tayang di katalog publik penerbitan.
                </p>
                <Link
                  href="/dashboard/katalog"
                  className="mt-2 inline-block font-semibold underline"
                >
                  Lihat di Katalog Penerbit &rarr;
                </Link>
              </div>
            )}

            {submission.status === "REJECTED" && (
              <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
                Naskah ini telah ditolak dan arsip evaluasi tersimpan di riwayat.
              </div>
            )}

            {submission.status === "ACTION_REQUIRED" && (
              <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                Menunggu penulis mengunggah versi revisi naskah.
              </div>
            )}
          </>
        )}

        {/* USER / WRITER ACTIONS */}
        {activeRole === "USER" && (
          <>
            {submission.status === "ACTION_REQUIRED" && (
              <div className="space-y-2">
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                  <p className="font-semibold">Perbaikan Diperlukan</p>
                  <p className="mt-1">
                    Editor telah memberikan catatan revisi pada riwayat status di bawah. Silakan unggah versi perbaikan terbaru.
                  </p>
                </div>

                <Button
                  onClick={() => onOpenModal("RESUBMIT")}
                  className="w-full gap-2 shadow-xs"
                >
                  <UploadCloud className="h-4 w-4" />
                  Kirim Revisi Naskah
                </Button>
              </div>
            )}

            {submission.status === "DRAFT" && (
              <Button
                onClick={onSubmitDraft}
                className="w-full gap-2"
              >
                <Send className="h-4 w-4" />
                Ajukan Naskah ke Redaksi
              </Button>
            )}

            {submission.status !== "ACTION_REQUIRED" &&
              submission.status !== "DRAFT" && (
                <p className="text-xs text-muted-foreground text-center py-2">
                  Tidak ada tindakan tertunda yang diperlukan saat ini.
                </p>
              )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

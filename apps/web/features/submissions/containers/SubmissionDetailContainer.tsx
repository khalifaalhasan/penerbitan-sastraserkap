"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { submissionService } from "@/services/submission-service";
import type { Submission } from "@/types";
import { STATUS_MAP } from "@/constants/status.constants";
import { Clock, AlertCircle, ArrowLeft, CheckCircle2 } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";
import { SubmissionDetailHeader } from "../components/SubmissionDetailHeader";
import { SubmissionDetailOverview } from "../components/SubmissionDetailOverview";
import { SubmissionFilesCard } from "../components/SubmissionFilesCard";
import { SubmissionEditorialActions } from "../components/SubmissionEditorialActions";
import { SubmissionAuditTimeline } from "../components/SubmissionAuditTimeline";
import { SubmissionDecisionModal } from "../components/SubmissionDecisionModal";
import { ResendEmailNotificationCard } from "@/features/notifications/components/ResendEmailNotificationCard";

export function SubmissionDetailContainer() {
  const params = useParams();
  const { activeRole, currentUser } = useAuth();
  const submissionId = params.id as string;

  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);

  // Modal / Action State
  const [activeModal, setActiveModal] = useState<
    "APPROVE" | "REVISE" | "REJECT" | "RESUBMIT" | null
  >(null);
  const [actionNote, setActionNote] = useState("");
  const [resubmitFileName, setResubmitFileName] = useState("");
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState("");

  useEffect(() => {
    if (!submissionId || !currentUser) return;
    let active = true;
    setLoading(true);

    submissionService
      .getSubmissionById(submissionId)
      .then((found) => {
        if (!active) return;
        setSubmission(found);
      })
      .catch(() => {
        if (!active) return;
        setSubmission(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [submissionId, activeRole, currentUser]);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <Clock className="mx-auto h-8 w-8 animate-spin text-[#ccff00]" />
        <p className="mt-3 text-sm text-[#888888]">Memuat detail naskah...</p>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="py-20 text-center rounded-xs border-2 border-[#ff3333] bg-[#111111] p-8 max-w-xl mx-auto shadow-[6px_6px_0px_#ff3333]">
        <AlertCircle className="mx-auto h-12 w-12 text-[#ff5555]" />
        <h2 className="mt-3 text-lg font-serif italic font-bold text-white">Naskah Tidak Ditemukan</h2>
        <p className="mt-1 text-sm text-[#aaaaaa]">
          Naskah dengan ID <code className="text-[#ccff00] font-mono">{submissionId}</code> tidak ditemukan atau Anda tidak memiliki akses untuk membuka naskah ini.
        </p>
        <div className="mt-6">
          <Link href="/dashboard/submissions">
            <Button variant="outline" size="sm" className="gap-2 text-xs border-2 border-[#333333] hover:border-[#ccff00]">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Daftar Naskah
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const meta = STATUS_MAP[submission.status];

  // Action handlers
  const handleStartReview = async () => {
    if (!currentUser) return;
    try {
      const updated = await submissionService.updateSubmissionStatus(
        submission.id,
        "IN_REVIEW",
        "Editor memulai proses penelaahan naskah secara resmi."
      );
      setSubmission(updated);
      setActionSuccessMsg("Status berhasil diubah menjadi: Sedang Ditelaah.");
      setTimeout(() => setActionSuccessMsg(""), 4000);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal memulai review.";
      alert(message);
    }
  };

  const handleConfirmDecision = async (
    decision: "APPROVED" | "ACTION_REQUIRED" | "REJECTED"
  ) => {
    if (!currentUser) return;
    if (
      (decision === "ACTION_REQUIRED" || decision === "REJECTED") &&
      !actionNote.trim()
    ) {
      alert("Catatan evaluasi wajib diisi untuk tindakan ini!");
      return;
    }

    setIsSubmittingAction(true);
    try {
      const updated = await submissionService.updateSubmissionStatus(
        submission.id,
        decision,
        actionNote.trim() || undefined
      );
      setSubmission(updated);
      setActiveModal(null);
      setActionNote("");
      setActionSuccessMsg(
        decision === "APPROVED"
          ? "Naskah disetujui dan otomatis terbit ke katalog publik!"
          : decision === "ACTION_REQUIRED"
            ? "Permintaan revisi telah dikirimkan ke penulis."
            : "Naskah telah ditandai ditolak."
      );
      setTimeout(() => setActionSuccessMsg(""), 5000);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Gagal memproses keputusan editorial.";
      alert(message);
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const handleResubmit = async () => {
    if (!currentUser) return;
    if (!resubmitFileName.trim()) {
      alert("Silakan pilih berkas revisi yang akan diunggah!");
      return;
    }
    if (!actionNote.trim()) {
      alert("Berikan catatan tanggapan revisi untuk editor!");
      return;
    }

    setIsSubmittingAction(true);
    try {
      const updated = await submissionService.resubmitSubmission(
        submission.id,
        {
          fileName: resubmitFileName,
          fileUrl: `https://storage.sastraserkap.id/submissions/revisi-${Date.now()}-${encodeURIComponent(resubmitFileName)}`,
        },
        actionNote.trim()
      );
      setSubmission(updated);
      setActiveModal(null);
      setActionNote("");
      setResubmitFileName("");
      setActionSuccessMsg(
        "Revisi berhasil diunggah! Status kini menjadi: Revisi Terkirim."
      );
      setTimeout(() => setActionSuccessMsg(""), 5000);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal mengunggah naskah revisi.";
      alert(message);
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const handleSubmitDraft = async () => {
    if (!currentUser) return;
    try {
      const updated = await submissionService.updateDraft(submission.id, {
        isDraft: false,
      });
      setSubmission(updated);
      setActionSuccessMsg("Naskah berhasil diajukan untuk review editorial!");
      setTimeout(() => setActionSuccessMsg(""), 4000);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal mengajukan draf naskah.";
      alert(message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Detail Header & Breadcrumb */}
      <SubmissionDetailHeader submission={submission} meta={meta} />

      {/* Success banner */}
      {actionSuccessMsg && (
        <div className="flex items-center gap-2 rounded-xs border-2 border-[#ccff00] bg-[#ccff00]/10 p-4 text-xs font-semibold text-white shadow-[3px_3px_0px_#ccff00]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#ccff00]" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* Main Grid: Details (Left) + Actions & History (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Metadata, Synopsis, Attachments (2 cols) */}
        <div className="space-y-6 lg:col-span-2">
          <SubmissionDetailOverview submission={submission} />
          <SubmissionFilesCard files={submission.files} />
        </div>

        {/* Right Column: Actions Panel, Resend Email Notification & Status Timeline (1 col) */}
        <div className="space-y-6">
          <SubmissionEditorialActions
            submission={submission}
            activeRole={activeRole}
            onStartReview={handleStartReview}
            onOpenModal={setActiveModal}
            onSubmitDraft={handleSubmitDraft}
          />

          {/* Resend Email Notification Card */}
          <ResendEmailNotificationCard
            submissionId={submission.id}
            recipientEmail={submission.authorEmail}
            initialStatus="DELIVERED"
            lastSentAt={submission.updatedAt || submission.createdAt}
            notificationType="SUBMISSION_REVIEW"
            title="Notifikasi Email Penulis"
            description="Status pengiriman email konfirmasi dan instruksi kurasi kepada penulis."
          />

          <SubmissionAuditTimeline statusHistory={submission.statusHistory} />
        </div>
      </div>

      {/* Confirmation & Note Modals */}
      <SubmissionDecisionModal
        activeModal={activeModal}
        onClose={() => {
          setActiveModal(null);
          setActionNote("");
          setResubmitFileName("");
        }}
        actionNote={actionNote}
        onActionNoteChange={setActionNote}
        resubmitFileName={resubmitFileName}
        onResubmitFileNameChange={setResubmitFileName}
        isSubmittingAction={isSubmittingAction}
        onConfirmDecision={handleConfirmDecision}
        onConfirmResubmit={handleResubmit}
      />
    </div>
  );
}

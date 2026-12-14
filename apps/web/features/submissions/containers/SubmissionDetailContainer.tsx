"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { submissionService } from "@/services/submission-service";
import type { Submission } from "@/types";
import { STATUS_MAP } from "@/constants/status.constants";
import { Clock, AlertCircle, ArrowLeft, CheckCircle2, RotateCcw } from "@repo/ui/icons";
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal / Action State
  const [activeModal, setActiveModal] = useState<
    "APPROVE" | "REVISE" | "REJECT" | "RESUBMIT" | null
  >(null);
  const [actionNote, setActionNote] = useState("");
  const [resubmitFileName, setResubmitFileName] = useState("");
  const [resubmitFileUrl, setResubmitFileUrl] = useState("");
  const [isUploadingResubmit, setIsUploadingResubmit] = useState(false);
  const [resubmitUploadError, setResubmitUploadError] = useState<string | null>(null);
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState("");

  const loadData = useCallback(async () => {
    if (!submissionId || !currentUser) return;
    setLoading(true);
    setErrorMessage(null);

    try {
      // Mengambil detail naskah live dari endpoint GET /api/v1/submissions/:id
      const found = await submissionService.getSubmissionById(submissionId);
      setSubmission(found);
    } catch (err: any) {
      setErrorMessage(
        err.message || "Naskah tidak ditemukan atau Anda tidak memiliki akses ke naskah ini."
      );
      setSubmission(null);
    } finally {
      setLoading(false);
    }
  }, [submissionId, currentUser]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="py-24 text-center space-y-3 font-sans">
        <Clock className="mx-auto h-8 w-8 animate-spin text-[#ccff00]" />
        <p className="font-serif italic text-sm text-[#888888]">Memuat detail naskah dari server...</p>
      </div>
    );
  }

  if (errorMessage || !submission) {
    return (
      <div className="py-16 text-center rounded-xs border-2 border-[#ff3333] bg-[#111111] p-8 max-w-xl mx-auto shadow-[6px_6px_0px_#ff3333] space-y-4 font-sans">
        <AlertCircle className="mx-auto h-12 w-12 text-[#ff5555]" />
        <h2 className="font-serif italic text-lg font-bold text-white">Naskah Tidak Ditemukan</h2>
        <p className="text-xs text-[#aaaaaa] leading-relaxed">
          {errorMessage || `Naskah dengan ID "${submissionId}" tidak ditemukan atau Anda tidak memiliki izin untuk melihatnya.`}
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button
            onClick={loadData}
            variant="outline"
            size="sm"
            className="gap-2 text-xs border-2 border-[#333333]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Coba Lagi
          </Button>
          <Link href="/dashboard/submissions">
            <Button variant="default" size="sm" className="gap-2 text-xs">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Daftar Naskah
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const meta = STATUS_MAP[submission.status];

  // Action handlers terhubung ke Backend API
  const handleStartReview = async () => {
    if (!currentUser) return;
    try {
      // PATCH /api/v1/submissions/:id/status (IN_REVIEW)
      const updated = await submissionService.updateSubmissionStatus(
        submission.id,
        "IN_REVIEW",
        "Editor memulai proses penelaahan naskah secara resmi."
      );
      setSubmission(updated);
      setActionSuccessMsg("Status berhasil diubah menjadi: Sedang Ditelaah.");
      setTimeout(() => setActionSuccessMsg(""), 4000);
    } catch (err: any) {
      alert(err.message || "Gagal memulai review.");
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
      // PATCH /api/v1/submissions/:id/status (APPROVED / ACTION_REQUIRED / REJECTED)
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
    } catch (err: any) {
      alert(err.message || "Gagal memproses keputusan editorial.");
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const handleResubmitFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      setResubmitUploadError("Ukuran berkas melebihi batas maksimal 20 MB.");
      return;
    }

    setIsUploadingResubmit(true);
    setResubmitUploadError(null);
    try {
      const uploadRes = await submissionService.uploadFile(file);
      setResubmitFileName(uploadRes.fileName || file.name);
      setResubmitFileUrl(uploadRes.url);
    } catch (err: any) {
      setResubmitUploadError(
        err.message || "Gagal mengunggah berkas revisi ke server penyimpanan."
      );
    } finally {
      setIsUploadingResubmit(false);
    }
  };

  const handleResubmit = async () => {
    if (!currentUser) return;
    if (!resubmitFileName.trim() || !resubmitFileUrl.trim()) {
      alert("Silakan unggah berkas revisi terlebih dahulu!");
      return;
    }
    if (!actionNote.trim()) {
      alert("Berikan catatan tanggapan revisi untuk editor!");
      return;
    }

    setIsSubmittingAction(true);
    try {
      // POST /api/v1/submissions/:id/resubmit
      const updated = await submissionService.resubmitSubmission(
        submission.id,
        {
          fileName: resubmitFileName,
          fileUrl: resubmitFileUrl,
          note: actionNote.trim(),
        }
      );
      setSubmission(updated);
      setActiveModal(null);
      setActionNote("");
      setResubmitFileName("");
      setResubmitFileUrl("");
      setResubmitUploadError(null);
      setActionSuccessMsg(
        "Revisi berhasil diunggah! Status naskah kini menjadi: Revisi Terkirim."
      );
      setTimeout(() => setActionSuccessMsg(""), 5000);
    } catch (err: any) {
      alert(err.message || "Gagal mengunggah naskah revisi.");
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const handleSubmitDraft = async () => {
    if (!currentUser) return;
    try {
      // PATCH /api/v1/submissions/:id (USER mengajukan draf -> AWAITING_REVIEW)
      const updated = await submissionService.updateDraftSubmission(
        submission.id,
        { isDraft: false }
      );
      setSubmission(updated);
      setActionSuccessMsg("Naskah berhasil diajukan untuk review editorial!");
      setTimeout(() => setActionSuccessMsg(""), 4000);
    } catch (err: any) {
      alert(err.message || "Gagal mengajukan naskah draf.");
    }
  };

  return (
    <div className="space-y-6 font-sans">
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
          setResubmitFileUrl("");
          setResubmitUploadError(null);
        }}
        actionNote={actionNote}
        onActionNoteChange={setActionNote}
        resubmitFileName={resubmitFileName}
        isUploadingResubmit={isUploadingResubmit}
        resubmitUploadError={resubmitUploadError}
        onResubmitFileUpload={handleResubmitFileUpload}
        onClearResubmitFile={() => {
          setResubmitFileName("");
          setResubmitFileUrl("");
          setResubmitUploadError(null);
        }}
        isSubmittingAction={isSubmittingAction}
        onConfirmDecision={handleConfirmDecision}
        onConfirmResubmit={handleResubmit}
      />
    </div>
  );
}

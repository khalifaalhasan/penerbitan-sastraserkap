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

  const loadData = () => {
    if (!submissionId) return;
    // Data Dummy: Mengambil detail naskah dari local storage simulasi
    // Disini: Hubungkan dengan endpoint GET /submissions/:id sesuai docs/api-contract.md
    const found = submissionService.getSubmissionById(
      submissionId,
      activeRole,
      currentUser.id
    );
    setSubmission(found);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [submissionId, activeRole, currentUser.id]);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <Clock className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
        <p className="mt-2 text-sm text-muted-foreground">Memuat detail naskah...</p>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="py-20 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-destructive" />
        <h2 className="mt-3 text-lg font-bold">Naskah Tidak Ditemukan</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Naskah tidak ada atau Anda tidak memiliki akses untuk melihat naskah ini.
        </p>
        <Link href="/dashboard/submissions" className="mt-4 inline-block">
          <Button variant="outline" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar Naskah
          </Button>
        </Link>
      </div>
    );
  }

  const meta = STATUS_MAP[submission.status];

  // Action handlers
  const handleStartReview = () => {
    try {
      // Disini: Hubungkan aksi mulai review dengan endpoint PATCH /submissions/:id/status (status: IN_REVIEW)
      // Data Dummy: Memperbarui status ke IN_REVIEW secara lokal
      const updated = submissionService.updateSubmissionStatus(
        submission.id,
        "IN_REVIEW",
        "Editor memulai proses penelaahan naskah secara resmi.",
        { id: currentUser.id, name: currentUser.name, role: activeRole }
      );
      setSubmission(updated);
      setActionSuccessMsg("Status berhasil diubah menjadi: Sedang Ditelaah.");
      setTimeout(() => setActionSuccessMsg(""), 4000);
    } catch (err: any) {
      alert(err.message || "Gagal memulai review.");
    }
  };

  const handleConfirmDecision = (
    decision: "APPROVED" | "ACTION_REQUIRED" | "REJECTED"
  ) => {
    if (
      (decision === "ACTION_REQUIRED" || decision === "REJECTED") &&
      !actionNote.trim()
    ) {
      alert("Catatan evaluasi wajib diisi untuk tindakan ini!");
      return;
    }

    setIsSubmittingAction(true);
    try {
      // Disini: Hubungkan keputusan editor dengan endpoint PATCH /submissions/:id/status (status: APPROVED/ACTION_REQUIRED/REJECTED)
      // Data Dummy: Memperbarui status kurasi secara lokal
      const updated = submissionService.updateSubmissionStatus(
        submission.id,
        decision,
        actionNote.trim(),
        { id: currentUser.id, name: currentUser.name, role: activeRole }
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

  const handleResubmit = () => {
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
      // Disini: Hubungkan pengiriman revisi dengan endpoint POST /submissions/:id/resubmit sesuai docs/api-contract.md
      // Data Dummy: Menyimpan berkas revisi dan catatan ke local storage simulasi
      const updated = submissionService.resubmitSubmission(
        submission.id,
        {
          fileName: resubmitFileName,
          fileUrl: `https://storage.sastraserkap.id/submissions/revisi-${Date.now()}-${resubmitFileName}`,
          fileSize: "2.3 MB",
        },
        actionNote.trim(),
        { id: currentUser.id, name: currentUser.name }
      );
      setSubmission(updated);
      setActiveModal(null);
      setActionNote("");
      setResubmitFileName("");
      setActionSuccessMsg(
        "Revisi berhasil diunggah! Status kini menjadi: Revisi Terkirim."
      );
      setTimeout(() => setActionSuccessMsg(""), 5000);
    } catch (err: any) {
      alert(err.message || "Gagal mengunggah naskah revisi.");
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const handleSubmitDraft = () => {
    const updated = submissionService.updateSubmissionStatus(
      submission.id,
      "AWAITING_REVIEW",
      "Penulis mengajukan naskah draf ke antrean review.",
      { id: currentUser.id, name: currentUser.name, role: activeRole }
    );
    setSubmission(updated);
    setActionSuccessMsg("Naskah berhasil diajukan untuk review editorial!");
    setTimeout(() => setActionSuccessMsg(""), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Detail Header & Breadcrumb */}
      <SubmissionDetailHeader submission={submission} meta={meta} />

      {/* Success banner */}
      {actionSuccessMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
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

        {/* Right Column: Actions Panel & Status Timeline (1 col) */}
        <div className="space-y-6">
          <SubmissionEditorialActions
            submission={submission}
            activeRole={activeRole}
            onStartReview={handleStartReview}
            onOpenModal={setActiveModal}
            onSubmitDraft={handleSubmitDraft}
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

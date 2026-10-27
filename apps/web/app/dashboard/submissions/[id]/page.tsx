"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../../../contexts/auth-context";
import { submissionService } from "../../../../services/submission-service";
import type { Submission, SubmissionStatus } from "../../../../types";
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Download,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  RotateCcw,
  UploadCloud,
  Send,
  User,
  Shield,
  Tag,
  Hash,
  Calendar,
  Sparkles,
} from "@repo/ui/icons";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui/card";
import { Button } from "@repo/ui/button";
import { Badge } from "@repo/ui/badge";
import { Textarea } from "@repo/ui/textarea";
import { Input } from "@repo/ui/input";
import { STATUS_MAP, formatDate, formatType } from "../../../../lib/status-utils";

export default function SubmissionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { activeRole, currentUser } = useAuth();
  const submissionId = params.id as string;

  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);

  // Modal / Action State
  const [activeModal, setActiveModal] = useState<"APPROVE" | "REVISE" | "REJECT" | "RESUBMIT" | null>(null);
  const [actionNote, setActionNote] = useState("");
  const [resubmitFileName, setResubmitFileName] = useState("");
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState("");

  const loadData = () => {
    if (!submissionId) return;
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

  const handleConfirmDecision = (decision: "APPROVED" | "ACTION_REQUIRED" | "REJECTED") => {
    if ((decision === "ACTION_REQUIRED" || decision === "REJECTED") && !actionNote.trim()) {
      alert("Catatan evaluasi wajib diisi untuk tindakan ini!");
      return;
    }

    setIsSubmittingAction(true);
    try {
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
      setActionSuccessMsg("Revisi berhasil diunggah! Status kini menjadi: Revisi Terkirim.");
      setTimeout(() => setActionSuccessMsg(""), 5000);
    } catch (err: any) {
      alert(err.message || "Gagal mengunggah naskah revisi.");
    } finally {
      setIsSubmittingAction(false);
    }
  };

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

      {/* Success banner */}
      {actionSuccessMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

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
              <span className="uppercase tracking-wider text-[10px] font-bold">Status Alur:</span>
              <span className="font-bold text-white">{meta.label}</span>
            </div>
            <div className="flex items-center justify-between text-[#888888]">
              <span className="uppercase tracking-wider text-[10px] font-bold">Editor Penelaah:</span>
              <span className="font-bold text-[#ccff00]">
                {submission.currentReviewerName || "Belum ditugaskan"}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#888888]">
              <span className="uppercase tracking-wider text-[10px] font-bold">Versi Naskah:</span>
              <span className="font-mono font-bold text-white">
                v{submission.files.length || 1}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Details (Left) + Actions & History (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Metadata, Synopsis, Attachments (2 cols) */}
        <div className="space-y-6 lg:col-span-2">
          {/* Synopsis / Description — Paper Editorial Style */}
          <div className="rounded-xs border-2 border-[#d5cec2] bg-[#f0ede6] p-6 text-[#111111] shadow-[4px_4px_0px_#181818]">
            <div className="flex items-center justify-between border-b border-[#d5cec2] pb-3 mb-4">
              <h2 className="font-serif italic font-black text-lg text-[#111111] tracking-tight">
                Sinopsis & Deskripsi Karya.
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#777777] font-sans">
                Lembar Kurasi Cetak
              </span>
            </div>
            <p className="font-serif text-sm sm:text-base leading-relaxed text-[#1a1a1a] whitespace-pre-line">
              {submission.description}
            </p>
          </div>

          {/* Metadata Spesifik (ERD SastraDetail / PuisiDetail) */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                Spesifikasi Teknis Karya
              </CardTitle>
              <CardDescription>
                Informasi detail format naskah berdasarkan entitas data kurasi.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 text-xs">
                {submission.type === "SASTRA" && submission.sastraDetail && (
                  <>
                    <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Tag className="h-3.5 w-3.5" /> Genre Sastra
                      </span>
                      <p className="font-semibold text-sm text-foreground">
                        {submission.sastraDetail.genre}
                      </p>
                    </div>
                    <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" /> Estimasi Halaman
                      </span>
                      <p className="font-semibold text-sm text-foreground">
                        {submission.sastraDetail.pageCount} Halaman
                      </p>
                    </div>
                    <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5" /> Bahasa Pengantar
                      </span>
                      <p className="font-semibold text-sm text-foreground">
                        {submission.sastraDetail.language || "Indonesia"}
                      </p>
                    </div>
                    {submission.sastraDetail.isbn && (
                      <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                        <span className="text-muted-foreground flex items-center gap-1">
                          <Hash className="h-3.5 w-3.5" /> Alokasi ISBN
                        </span>
                        <p className="font-semibold text-sm text-foreground">
                          {submission.sastraDetail.isbn}
                        </p>
                      </div>
                    )}
                  </>
                )}

                {submission.type === "PUISI" && submission.puisiDetail && (
                  <>
                    <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Tag className="h-3.5 w-3.5" /> Tema Puisi
                      </span>
                      <p className="font-semibold text-sm text-foreground">
                        {submission.puisiDetail.theme}
                      </p>
                    </div>
                    <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Hash className="h-3.5 w-3.5" /> Jumlah Bait (Stanza)
                      </span>
                      <p className="font-semibold text-sm text-foreground">
                        {submission.puisiDetail.stanzaCount || 0} Bait
                      </p>
                    </div>
                    <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" /> Estimasi Kata
                      </span>
                      <p className="font-semibold text-sm text-foreground">
                        {submission.puisiDetail.wordCount || 0} Kata
                      </p>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Profil Penulis & Kontak */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                Profil & Kontak Penulis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-foreground">
                    {submission.authorName}
                  </span>
                  <span className="text-muted-foreground font-mono">
                    {submission.authorEmail}
                  </span>
                </div>
                {submission.authorBio && (
                  <>
                    <p className="text-muted-foreground leading-relaxed">
                      {submission.authorBio.bio}
                    </p>
                    <div className="flex items-center gap-4 pt-1 text-muted-foreground">
                      <span>Nama Pena: <strong>{submission.authorBio.penName}</strong></span>
                      <span>No. Kontak: <strong>{submission.authorBio.phone}</strong></span>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Lampiran Berkas Naskah */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                Lampiran Berkas Manuskrip
              </CardTitle>
              <CardDescription>
                Arsip file naskah yang diunggah ke storage sistem.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {submission.files.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">
                  Belum ada berkas naskah yang diunggah (masih dalam status draf).
                </p>
              ) : (
                <div className="space-y-3">
                  {submission.files.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/40 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-foreground">
                              {file.fileName}
                            </p>
                            <Badge variant="outline" className="text-[10px]">
                              v{file.version}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Ukuran: {file.fileSize || "2.1 MB"} • Diunggah {formatDate(file.uploadedAt)}
                          </p>
                        </div>
                      </div>

                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          alert(`Simulasi unduh berkas: ${file.fileName}`);
                        }}
                      >
                        <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                          <Download className="h-3.5 w-3.5" />
                          Unduh
                        </Button>
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Actions Panel & Status Timeline (1 col) */}
        <div className="space-y-6">
          {/* Action Decision Panel */}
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
                      onClick={handleStartReview}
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
                        onClick={() => setActiveModal("APPROVE")}
                        className="w-full gap-2 bg-emerald-700 hover:bg-emerald-800 text-white"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Setujui & Terbitkan Otomatis
                      </Button>

                      <Button
                        onClick={() => setActiveModal("REVISE")}
                        className="w-full gap-2 bg-amber-600 hover:bg-amber-700 text-white"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Minta Revisi ke Penulis
                      </Button>

                      <Button
                        onClick={() => setActiveModal("REJECT")}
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
                      <Link href="/dashboard/katalog" className="mt-2 inline-block font-semibold underline">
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
                        onClick={() => setActiveModal("RESUBMIT")}
                        className="w-full gap-2 shadow-xs"
                      >
                        <UploadCloud className="h-4 w-4" />
                        Kirim Revisi Naskah
                      </Button>
                    </div>
                  )}

                  {submission.status === "DRAFT" && (
                    <Button
                      onClick={() => {
                        const updated = submissionService.updateSubmissionStatus(
                          submission.id,
                          "AWAITING_REVIEW",
                          "Penulis mengajukan naskah draf ke antrean review.",
                          { id: currentUser.id, name: currentUser.name, role: activeRole }
                        );
                        setSubmission(updated);
                        setActionSuccessMsg("Naskah berhasil diajukan untuk review editorial!");
                      }}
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

          {/* Audit Trail & Riwayat Status Timeline */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                Riwayat Status & Catatan Editorial
              </CardTitle>
              <CardDescription>
                Jejak audit alur keputusan sesuai PRD FR4.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                {submission.statusHistory.map((item, idx) => {
                  const targetMeta = STATUS_MAP[item.toStatus];
                  return (
                    <div key={item.id} className="relative text-xs space-y-1">
                      {/* Timeline Dot */}
                      <span className="absolute -left-6 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-background border-2 border-primary" />

                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <Badge variant={targetMeta.badgeVariant} className="text-[10px]">
                          {targetMeta.label}
                        </Badge>
                        <span className="text-[11px] text-muted-foreground">
                          {formatDate(item.createdAt)}
                        </span>
                      </div>

                      <p className="font-semibold text-foreground">
                        {item.actorName}{" "}
                        <span className="font-normal text-muted-foreground">
                          ({item.actorRole})
                        </span>
                      </p>

                      {item.note && (
                        <div className="rounded-md bg-muted/60 p-2.5 text-foreground/90 mt-1.5 text-xs leading-relaxed border">
                          "{item.note}"
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Confirmation & Note Modals */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-lg rounded-xs border-2 border-[#333333] bg-[#121212] p-6 shadow-[10px_10px_0px_rgba(0,0,0,0.8)] space-y-4">
            <h3 className="font-serif italic text-xl font-bold text-white">
              {activeModal === "APPROVE" && "Konfirmasi Persetujuan & Penerbitan"}
              {activeModal === "REVISE" && "Minta Perbaikan / Revisi Naskah"}
              {activeModal === "REJECT" && "Konfirmasi Penolakan Naskah"}
              {activeModal === "RESUBMIT" && "Unggah Berkas Revisi Naskah"}
            </h3>

            <p className="font-mono text-xs text-[#888888] leading-relaxed">
              {activeModal === "APPROVE" &&
                "Naskah yang disetujui akan langsung dibuatkan entri katalog publik (CatalogEntry) dengan status isPublished = true sesuai PRD v1.0 Section 4.1."}
              {activeModal === "REVISE" &&
                "Tuliskan catatan evaluasi dan poin-poin yang wajib diperbaiki oleh penulis. Status naskah akan berubah menjadi 'Perlu Revisi'."}
              {activeModal === "REJECT" &&
                "Berikan alasan penolakan yang membangun. Penulis akan menerima notifikasi status penolakan ini."}
              {activeModal === "RESUBMIT" &&
                "Unggah berkas naskah terbaru yang telah Anda perbaiki sesuai catatan editor."}
            </p>

            {/* Resubmit Specific File Input */}
            {activeModal === "RESUBMIT" && (
              <div className="space-y-2">
                <label className="font-mono text-xs uppercase tracking-wider font-bold text-[#aaaaaa]">
                  Pilih Berkas Revisi
                </label>
                <Input
                  type="text"
                  placeholder="Contoh: Naskah_Revisi_Final_v2.pdf"
                  value={resubmitFileName}
                  onChange={(e) => setResubmitFileName(e.target.value)}
                  className="bg-[#181818] border-2 border-[#333333] text-white"
                />
                <p className="font-mono text-[11px] text-[#666666]">
                  (Simulasi mock unggah berkas PDF/DOCX)
                </p>
              </div>
            )}

            {/* Note Textarea */}
            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider font-bold text-[#aaaaaa]">
                {activeModal === "RESUBMIT"
                  ? "Catatan Penulis untuk Editor (Wajib)"
                  : activeModal === "APPROVE"
                  ? "Catatan Apresiasi / Pengantar Terbit (Opsional)"
                  : "Catatan Evaluasi / Alasan (Wajib)"}
              </label>
              <Textarea
                rows={4}
                placeholder={
                  activeModal === "APPROVE"
                    ? "Contoh: Naskah sangat layak terbit dengan bahasa yang mengalir indah..."
                    : activeModal === "REVISE"
                    ? "Tuliskan halaman atau bab yang perlu disunting ritme dan diksinya..."
                    : activeModal === "REJECT"
                    ? "Jelaskan alasan penolakan secara lugas dan etis..."
                    : "Jelaskan bagian apa saja yang telah Anda perbaiki pada naskah ini..."
                }
                value={actionNote}
                onChange={(e) => setActionNote(e.target.value)}
                className="bg-[#181818] border-2 border-[#333333] text-white font-serif text-sm"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#222222]">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveModal(null);
                  setActionNote("");
                  setResubmitFileName("");
                }}
                disabled={isSubmittingAction}
                className="border-2 border-[#333333] bg-[#161616] text-[#aaaaaa] hover:text-white font-mono uppercase text-xs"
              >
                Batal
              </Button>

              {activeModal === "APPROVE" && (
                <Button
                  size="sm"
                  onClick={() => handleConfirmDecision("APPROVED")}
                  disabled={isSubmittingAction}
                  className="bg-[#ccff00] text-[#0a0a0a] hover:bg-[#b8e600] font-mono uppercase text-xs font-black shadow-[3px_3px_0px_#ffffff]"
                >
                  Setujui & Publikasikan
                </Button>
              )}

              {activeModal === "REVISE" && (
                <Button
                  size="sm"
                  onClick={() => handleConfirmDecision("ACTION_REQUIRED")}
                  disabled={isSubmittingAction}
                  className="border-2 border-amber-500 bg-amber-500 text-black hover:bg-amber-400 font-mono uppercase text-xs font-bold"
                >
                  Kirim Catatan Revisi
                </Button>
              )}

              {activeModal === "REJECT" && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleConfirmDecision("REJECTED")}
                  disabled={isSubmittingAction}
                  className="border-2 border-red-600 bg-red-600 text-white font-mono uppercase text-xs font-bold"
                >
                  Tolak Naskah
                </Button>
              )}

              {activeModal === "RESUBMIT" && (
                <Button
                  size="sm"
                  onClick={handleResubmit}
                  disabled={isSubmittingAction}
                  className="bg-[#ccff00] text-[#0a0a0a] hover:bg-[#b8e600] font-mono uppercase text-xs font-black shadow-[3px_3px_0px_#ffffff]"
                >
                  Kirim Revisi Sekarang
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

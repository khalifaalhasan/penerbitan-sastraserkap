import React from "react";
import { Button } from "@repo/ui/button";
import { Textarea } from "@repo/ui/textarea";
import { UploadCloud, FileText } from "@repo/ui/icons";

interface SubmissionDecisionModalProps {
  activeModal: "APPROVE" | "REVISE" | "REJECT" | "RESUBMIT" | null;
  onClose: () => void;
  actionNote: string;
  onActionNoteChange: (note: string) => void;
  resubmitFileName: string;
  isUploadingResubmit: boolean;
  resubmitUploadError: string | null;
  onResubmitFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearResubmitFile: () => void;
  isSubmittingAction: boolean;
  onConfirmDecision: (decision: "APPROVED" | "ACTION_REQUIRED" | "REJECTED") => void;
  onConfirmResubmit: () => void;
}

export function SubmissionDecisionModal({
  activeModal,
  onClose,
  actionNote,
  onActionNoteChange,
  resubmitFileName,
  isUploadingResubmit,
  resubmitUploadError,
  onResubmitFileUpload,
  onClearResubmitFile,
  isSubmittingAction,
  onConfirmDecision,
  onConfirmResubmit,
}: SubmissionDecisionModalProps) {
  if (!activeModal) return null;

  return (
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

        {/* Resubmit Specific File Upload */}
        {activeModal === "RESUBMIT" && (
          <div className="space-y-2">
            <label className="font-mono text-xs uppercase tracking-wider font-bold text-[#aaaaaa]">
              Unggah Berkas Revisi (PDF / DOCX, Maks. 20 MB)
            </label>
            {resubmitFileName ? (
              <div className="flex items-center justify-between gap-3 rounded-xs border-2 border-[#ccff00] bg-[#141d14] p-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="h-4 w-4 shrink-0 text-[#ccff00]" />
                  <span className="font-mono text-xs font-bold text-white truncate">
                    {resubmitFileName}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onClearResubmitFile}
                  disabled={isUploadingResubmit || isSubmittingAction}
                  className="text-[11px] font-mono uppercase shrink-0"
                >
                  Ganti
                </Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center rounded-xs border-2 border-dashed border-[#333333] bg-[#141414] p-5 text-center cursor-pointer hover:border-[#ccff00] hover:bg-[#181818] transition-colors">
                <UploadCloud className="h-7 w-7 text-[#666666]" />
                <span className="mt-2 font-mono text-xs font-bold uppercase tracking-wider text-white">
                  {isUploadingResubmit
                    ? "Mengunggah berkas revisi..."
                    : "Klik untuk memilih berkas revisi"}
                </span>
                <span className="mt-1 font-mono text-[11px] text-[#666666]">
                  PDF, DOC, atau DOCX hingga 20 MB
                </span>
                <input
                  type="file"
                  accept=".pdf,.docx,.doc"
                  className="hidden"
                  onChange={onResubmitFileUpload}
                  disabled={isUploadingResubmit || isSubmittingAction}
                />
              </label>
            )}
            {resubmitUploadError && (
              <p className="font-mono text-xs text-[#ff5555]">{resubmitUploadError}</p>
            )}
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
            onChange={(e) => onActionNoteChange(e.target.value)}
            className="bg-[#181818] border-2 border-[#333333] text-white font-serif text-sm"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#222222]">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmittingAction}
            className="border-2 border-[#333333] bg-[#161616] text-[#aaaaaa] hover:text-white font-mono uppercase text-xs"
          >
            Batal
          </Button>

          {activeModal === "APPROVE" && (
            <Button
              size="sm"
              onClick={() => onConfirmDecision("APPROVED")}
              disabled={isSubmittingAction}
              className="bg-[#ccff00] text-[#0a0a0a] hover:bg-[#b8e600] font-mono uppercase text-xs font-black shadow-[3px_3px_0px_#ffffff]"
            >
              Setujui & Publikasikan
            </Button>
          )}

          {activeModal === "REVISE" && (
            <Button
              size="sm"
              onClick={() => onConfirmDecision("ACTION_REQUIRED")}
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
              onClick={() => onConfirmDecision("REJECTED")}
              disabled={isSubmittingAction}
              className="border-2 border-red-600 bg-red-600 text-white font-mono uppercase text-xs font-bold"
            >
              Tolak Naskah
            </Button>
          )}

          {activeModal === "RESUBMIT" && (
            <Button
              size="sm"
              onClick={onConfirmResubmit}
              disabled={isSubmittingAction || isUploadingResubmit || !resubmitFileName}
              className="bg-[#ccff00] text-[#0a0a0a] hover:bg-[#b8e600] font-mono uppercase text-xs font-black shadow-[3px_3px_0px_#ffffff]"
            >
              Kirim Revisi Sekarang
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

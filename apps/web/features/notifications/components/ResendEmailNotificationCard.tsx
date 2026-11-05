"use client";

import React, { useState } from "react";
import { Mail, Clock, CheckCircle2, AlertCircle, Loader2, RotateCcw } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";
import { Badge } from "@repo/ui/badge";
import { formatDate } from "@/utils/formatters";
import { notificationService } from "@/services/notification-service";

interface ResendEmailNotificationCardProps {
  submissionId?: string;
  recipientEmail: string;
  initialStatus?: "DELIVERED" | "PENDING" | "FAILED";
  lastSentAt?: string | null;
  notificationType?: "SUBMISSION_REVIEW" | "SUBMISSION_REVISED" | "SUBMISSION_APPROVED" | "SUBMISSION_REJECTED" | "GENERAL";
  title?: string;
  description?: string;
}

export function ResendEmailNotificationCard({
  submissionId,
  recipientEmail,
  initialStatus = "DELIVERED",
  lastSentAt,
  notificationType = "SUBMISSION_REVIEW",
  title = "Notifikasi Email Korespondensi",
  description = "Status pengiriman email pemberitahuan resmi kurasi kepada penulis terkait pembaruan naskah ini.",
}: ResendEmailNotificationCardProps) {
  const [deliveryStatus, setDeliveryStatus] = useState<"DELIVERED" | "PENDING" | "FAILED">(
    initialStatus
  );
  const [currentLastSentAt, setCurrentLastSentAt] = useState<string | null>(lastSentAt || null);
  const [isSending, setIsSending] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Mulai cooldown timer untuk mencegah accidental repeated clicks
  const startCooldown = (seconds: number) => {
    setCooldownSeconds(seconds);
    const interval = setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleResend = async () => {
    if (isSending || cooldownSeconds > 0) return;

    setIsSending(true);
    setFeedback(null);

    try {
      // Panggil backend API nyata melalui notificationService
      const result = await notificationService.resendEmail({
        submissionId,
        recipientEmail,
        type: notificationType,
      });

      setDeliveryStatus(result.deliveryStatus || "DELIVERED");
      setCurrentLastSentAt(result.lastSentAt || new Date().toISOString());
      setFeedback({
        type: "success",
        message: result.message || "Permintaan pengiriman ulang email berhasil diajukan ke antrean backend.",
      });
      startCooldown(30);
    } catch (err: any) {
      setDeliveryStatus("FAILED");
      setFeedback({
        type: "error",
        message:
          err.message ||
          "Gagal memicu pengiriman ulang email. Pastikan backend worker email aktif.",
      });
      startCooldown(10);
    } finally {
      setIsSending(false);
    }
  };

  const getStatusBadge = () => {
    switch (deliveryStatus) {
      case "DELIVERED":
        return (
          <Badge variant="default" className="gap-1 text-[10px] bg-[#ccff00] text-[#0a0a0a]">
            <CheckCircle2 className="h-3 w-3" />
            Terkirim ke Server Email
          </Badge>
        );
      case "PENDING":
        return (
          <Badge variant="outline" className="gap-1 text-[10px] text-[#ffaa00] border-[#ffaa00]">
            <Clock className="h-3 w-3" />
            Dalam Antrean (Pending)
          </Badge>
        );
      case "FAILED":
        return (
          <Badge variant="destructive" className="gap-1 text-[10px]">
            <AlertCircle className="h-3 w-3" />
            Gagal Terkirim
          </Badge>
        );
    }
  };

  return (
    <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#111111] p-5 shadow-[3px_3px_0px_#1f1f1f] space-y-4 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#222222] pb-3">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-[#ccff00]" />
          <h3 className="font-serif italic font-bold text-sm text-white">{title}</h3>
        </div>
        <div>{getStatusBadge()}</div>
      </div>

      <p className="text-xs text-[#888888] leading-relaxed">{description}</p>

      {/* Info Status Email */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#161616] border border-[#2b2b2b] p-3 rounded-xs text-xs">
        <div>
          <span className="text-[10px] uppercase font-bold text-[#777777] block">
            Email Penerima
          </span>
          <span className="text-white font-mono text-xs break-all">{recipientEmail}</span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-[#777777] block">
            Waktu Terakhir Dikirim
          </span>
          <span className="text-[#cccccc] text-xs">
            {currentLastSentAt ? formatDate(currentLastSentAt) : "Belum pernah dikirim"}
          </span>
        </div>
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`flex items-start gap-2.5 p-3 rounded-xs border text-xs leading-relaxed ${
            feedback.type === "success"
              ? "border-[#ccff00] bg-[#ccff00]/10 text-white"
              : "border-[#ff3333] bg-[#ff3333]/10 text-[#ff7777]"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-[#ccff00] shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-4 w-4 text-[#ff5555] shrink-0 mt-0.5" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Action Button dengan Pencegahan Accidental Double-click */}
      <div className="flex items-center justify-between pt-1">
        <span className="text-[11px] text-[#666666]">
          {cooldownSeconds > 0
            ? `Dapat dikirim ulang dalam ${cooldownSeconds} detik`
            : "Kirim ulang jika email tidak kunjung masuk di kotak masuk/spam."}
        </span>

        <Button
          type="button"
          onClick={handleResend}
          disabled={isSending || cooldownSeconds > 0}
          variant="outline"
          size="sm"
          className="gap-2 text-xs border-2 border-[#333333] hover:border-[#ccff00] hover:text-[#ccff00] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSending ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Memproses...
            </>
          ) : cooldownSeconds > 0 ? (
            <>
              <Clock className="h-3.5 w-3.5" />
              Tunggu ({cooldownSeconds}s)
            </>
          ) : (
            <>
              <RotateCcw className="h-3.5 w-3.5" />
              Kirim Ulang Notifikasi Email
            </>
          )}
        </Button>
      </div>
    </div>
  );
}


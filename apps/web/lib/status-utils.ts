import type { SubmissionStatus, SubmissionType } from "../types";

export interface StatusMeta {
  label: string;
  badgeVariant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info" | "purple";
  description: string;
}

export const STATUS_MAP: Record<SubmissionStatus, StatusMeta> = {
  DRAFT: {
    label: "Draf Mandiri",
    badgeVariant: "outline",
    description: "Naskah tersimpan di perangkat penulis dan belum diajukan ke dewan redaksi.",
  },
  AWAITING_REVIEW: {
    label: "Menunggu Review",
    badgeVariant: "warning",
    description: "Naskah telah dikirimkan dan berada dalam antrean kurasi dewan redaksi.",
  },
  IN_REVIEW: {
    label: "Sedang Ditelaah",
    badgeVariant: "info",
    description: "Editor sedang membaca dan menelaah naskah secara mendalam.",
  },
  ACTION_REQUIRED: {
    label: "Perlu Revisi",
    badgeVariant: "destructive",
    description: "Editor memberikan catatan evaluasi dan meminta perbaikan dari penulis.",
  },
  RESUBMITTED: {
    label: "Revisi Terkirim",
    badgeVariant: "purple",
    description: "Penulis telah mengirimkan berkas revisi dan menunggu peninjauan ulang.",
  },
  APPROVED: {
    label: "Disetujui & Terbit",
    badgeVariant: "success",
    description: "Naskah lolos kurasi redaksi dan otomatis terbit ke katalog publik.",
  },
  REJECTED: {
    label: "Tidak Diterima",
    badgeVariant: "secondary",
    description: "Naskah belum memenuhi kriteria penerbitan kurasi periode ini.",
  },
};

export function formatDate(isoString?: string | null): string {
  if (!isoString) return "-";
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(date);
  } catch {
    return isoString;
  }
}

export function formatType(type: SubmissionType): string {
  return type === "SASTRA" ? "Prosa / Sastra" : "Kumpulan Puisi";
}

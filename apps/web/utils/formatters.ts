import type { SubmissionType } from "../types";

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

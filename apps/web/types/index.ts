export type Role = "ADMIN" | "USER";

export type SubmissionType = "SASTRA" | "PUISI";

export type SubmissionStatus =
  | "DRAFT"
  | "AWAITING_REVIEW"
  | "IN_REVIEW"
  | "ACTION_REQUIRED"
  | "RESUBMITTED"
  | "APPROVED"
  | "REJECTED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  penName?: string;
  emailVerified?: boolean;
  createdAt?: string;
}

export interface SastraDetail {
  id: string;
  submissionId: string;
  genre: string; // Novel, Cerpen, Roman, Antologi
  pageCount: number;
  language?: string;
  isbn?: string | null;
}

export interface PuisiDetail {
  id: string;
  submissionId: string;
  theme: string; // Cinta, Alam, Religi, Protes Sosial
  stanzaCount?: number;
  wordCount?: number;
}

export interface SubmissionFile {
  id: string;
  submissionId: string;
  fileUrl: string;
  fileName: string;
  fileSize?: string;
  version: number;
  uploadedById: string;
  uploadedAt: string;
}

export interface SubmissionStatusHistory {
  id: string;
  submissionId: string;
  fromStatus: SubmissionStatus | null;
  toStatus: SubmissionStatus;
  actorId: string;
  actorName: string;
  actorRole: Role;
  note?: string | null;
  createdAt: string;
}

export interface AuthorBio {
  penName: string;
  bio: string;
  phone: string;
}

export interface Submission {
  id: string;
  userId: string;
  authorName: string;
  authorEmail: string;
  authorBio?: AuthorBio;
  type: SubmissionType;
  title: string;
  description: string;
  status: SubmissionStatus;
  currentReviewerId?: string | null;
  currentReviewerName?: string | null;
  sastraDetail?: SastraDetail | null;
  puisiDetail?: PuisiDetail | null;
  files: SubmissionFile[];
  statusHistory: SubmissionStatusHistory[];
  submittedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogEntry {
  id: string;
  submissionId?: string | null;
  title: string;
  type: SubmissionType;
  slug: string;
  coverImageUrl?: string | null;
  authorName: string;
  isPublished: boolean;
  publishedAt: string;
  detailSummary: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: "STATUS_CHANGE" | "NEW_SUBMISSION" | "RESUBMISSION";
  title: string;
  message: string;
  relatedSubmissionId?: string;
  isRead: boolean;
  createdAt: string;
}

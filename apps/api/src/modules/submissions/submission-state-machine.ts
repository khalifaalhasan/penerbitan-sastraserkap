import { BadRequestException } from "@nestjs/common"

import { SubmissionStatus } from "../../generated/prisma/client"

export const ADMIN_ALLOWED_TRANSITIONS: Record<
  SubmissionStatus,
  SubmissionStatus[]
> = {
  DRAFT: [],
  AWAITING_REVIEW: [SubmissionStatus.IN_REVIEW],
  IN_REVIEW: [
    SubmissionStatus.APPROVED,
    SubmissionStatus.ACTION_REQUIRED,
    SubmissionStatus.REJECTED
  ],
  ACTION_REQUIRED: [],
  RESUBMITTED: [SubmissionStatus.IN_REVIEW, SubmissionStatus.REJECTED],
  APPROVED: [],
  REJECTED: []
}

export const NOTE_REQUIRED_STATUSES = new Set<SubmissionStatus>([
  SubmissionStatus.ACTION_REQUIRED,
  SubmissionStatus.REJECTED
])

export function assertAdminTransition(
  fromStatus: SubmissionStatus,
  toStatus: SubmissionStatus
) {
  const allowed = ADMIN_ALLOWED_TRANSITIONS[fromStatus] ?? []

  if (!allowed.includes(toStatus)) {
    throw new BadRequestException(
      `Invalid status transition: ${fromStatus} -> ${toStatus}`
    )
  }
}

export function assertNoteRequirement(
  toStatus: SubmissionStatus,
  note?: string
) {
  if (NOTE_REQUIRED_STATUSES.has(toStatus) && !note?.trim()) {
    throw new BadRequestException(
      "note is required when changing status to ACTION_REQUIRED or REJECTED"
    )
  }
}

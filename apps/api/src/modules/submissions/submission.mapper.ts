import type { Prisma } from "../../generated/prisma/client"

const userSelect = {
  id: true,
  name: true,
  email: true
} satisfies Prisma.UserSelect

export const submissionSummaryInclude = {
  author: {
    select: userSelect
  },
  currentReviewer: {
    select: userSelect
  },
  sastraDetail: true,
  puisiDetail: true,
  files: {
    orderBy: {
      version: "desc" as const
    },
    take: 1
  },
  catalogEntry: true
} satisfies Prisma.SubmissionInclude

export const submissionDetailInclude = {
  ...submissionSummaryInclude,
  files: {
    orderBy: {
      version: "desc" as const
    }
  },
  histories: {
    orderBy: {
      createdAt: "asc" as const
    },
    include: {
      actor: {
        select: userSelect
      }
    }
  }
} satisfies Prisma.SubmissionInclude

export type SubmissionSummaryRecord = Prisma.SubmissionGetPayload<{
  include: typeof submissionSummaryInclude
}>

export type SubmissionDetailRecord = Prisma.SubmissionGetPayload<{
  include: typeof submissionDetailInclude
}>

export function authorName(submission: {
  penName: string | null
  author: { name: string }
}) {
  return submission.penName ?? submission.author.name
}

export function typeDetail(submission: {
  type: string
  sastraDetail: {
    genre: string
    pageCount: number
    language: string | null
    isbn: string | null
  } | null
  puisiDetail: {
    theme: string
    stanzaCount: number | null
    wordCount: number | null
  } | null
}) {
  if (submission.type === "SASTRA" && submission.sastraDetail) {
    return {
      genre: submission.sastraDetail.genre,
      pageCount: submission.sastraDetail.pageCount,
      language: submission.sastraDetail.language,
      isbn: submission.sastraDetail.isbn
    }
  }

  if (submission.type === "PUISI" && submission.puisiDetail) {
    return {
      theme: submission.puisiDetail.theme,
      stanzaCount: submission.puisiDetail.stanzaCount,
      wordCount: submission.puisiDetail.wordCount
    }
  }

  return null
}

export function latestFile(
  files: Array<{
    id: string
    fileUrl: string
    fileName: string
    version: number
    uploadedAt: Date
  }>
) {
  const file = files[0]

  if (!file) {
    return null
  }

  return {
    id: file.id,
    fileUrl: file.fileUrl,
    fileName: file.fileName,
    version: file.version,
    uploadedAt: file.uploadedAt
  }
}

export function toSubmissionSummary(submission: SubmissionSummaryRecord) {
  return {
    id: submission.id,
    title: submission.title,
    type: submission.type,
    status: submission.status,
    description: submission.description,
    authorName: authorName(submission),
    penName: submission.penName,
    authorBio: submission.authorBio,
    authorPhone: submission.authorPhone,
    userId: submission.userId,
    currentReviewer: submission.currentReviewer,
    submittedAt: submission.submittedAt,
    createdAt: submission.createdAt,
    updatedAt: submission.updatedAt,
    detail: typeDetail(submission),
    file: latestFile(submission.files),
    catalogEntry: submission.catalogEntry
  }
}

export function toSubmissionDetail(submission: SubmissionDetailRecord) {
  return {
    ...toSubmissionSummary(submission),
    files: submission.files.map((file) => ({
      id: file.id,
      fileUrl: file.fileUrl,
      fileName: file.fileName,
      version: file.version,
      uploadedById: file.uploadedById,
      uploadedAt: file.uploadedAt
    })),
    histories: submission.histories.map((history) => ({
      id: history.id,
      fromStatus: history.fromStatus,
      toStatus: history.toStatus,
      note: history.note,
      actor: history.actor,
      createdAt: history.createdAt
    }))
  }
}

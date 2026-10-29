import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException
} from "@nestjs/common"
import slugify from "slugify"

import type {
  Prisma,
  SastraDetail,
  PuisiDetail
} from "../../generated/prisma/client"
import { SubmissionStatus, SubmissionType } from "../../generated/prisma/client"
import { prisma } from "../../prisma/client"
import type { EmailJobData } from "../mail/mail.constants"
import { NotificationsService } from "../notifications/notifications.service"
import { ListSubmissionsQueryDto } from "./dto/list-submissions-query.dto"
import {
  CreateSubmissionDto,
  ResubmitSubmissionDto,
  UpdateDraftSubmissionDto
} from "./dto/submission.dto"
import { UpdateSubmissionStatusDto } from "./dto/update-status.dto"
import {
  submissionDetailInclude,
  submissionSummaryInclude,
  toSubmissionDetail,
  toSubmissionSummary
} from "./submission.mapper"
import {
  assertAdminTransition,
  assertNoteRequirement
} from "./submission-state-machine"

export interface CurrentUser {
  id: string
  name: string
  role: string
}

const STATUS_LABELS: Record<SubmissionStatus, string> = {
  DRAFT: "Draft",
  AWAITING_REVIEW: "Menunggu Review",
  IN_REVIEW: "Sedang Direview",
  ACTION_REQUIRED: "Perlu Revisi",
  RESUBMITTED: "Revisi Dikirim",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak"
}

@Injectable()
export class SubmissionsService {
  constructor(private readonly notifications: NotificationsService) {}

  async list(currentUser: CurrentUser, query: ListSubmissionsQueryDto) {
    const page = query.page ?? 1
    const limit = query.limit ?? 10
    const isAdmin = currentUser.role === "ADMIN"

    const where: Prisma.SubmissionWhereInput = {
      ...(isAdmin
        ? query.userId
          ? { userId: query.userId }
          : {}
        : { userId: currentUser.id }),
      ...(query.status ? { status: query.status } : {}),
      ...(query.type ? { type: query.type } : {}),
      ...(query.q
        ? {
            title: {
              contains: query.q,
              mode: "insensitive"
            }
          }
        : {})
    }

    const [records, total] = await prisma.$transaction([
      prisma.submission.findMany({
        where,
        include: submissionSummaryInclude,
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.submission.count({ where })
    ])

    return {
      data: records.map(toSubmissionSummary),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  async findOne(currentUser: CurrentUser, id: string) {
    const submission = await prisma.submission.findUnique({
      where: { id },
      include: submissionDetailInclude
    })

    if (!submission) {
      throw new NotFoundException("Submission not found")
    }

    if (currentUser.role !== "ADMIN" && submission.userId !== currentUser.id) {
      throw new NotFoundException("Submission not found")
    }

    return toSubmissionDetail(submission)
  }

  async create(currentUser: CurrentUser, dto: CreateSubmissionDto) {
    this.assertDetailMatchesType(dto)

    if ((dto.fileUrl && !dto.fileName) || (!dto.fileUrl && dto.fileName)) {
      throw new BadRequestException("fileUrl and fileName must be sent together")
    }

    const isDraft = dto.isDraft === true
    const status = isDraft
      ? SubmissionStatus.DRAFT
      : SubmissionStatus.AWAITING_REVIEW

    if (!isDraft) {
      this.assertReadyToSubmit(dto)
    }

    const pendingEmails: EmailJobData[] = []
    const submissionId = await prisma.$transaction(async (tx) => {
      const submission = await tx.submission.create({
        data: {
          userId: currentUser.id,
          type: dto.type,
          title: dto.title,
          description: dto.description,
          status,
          submittedAt: isDraft ? null : new Date(),
          penName: dto.authorBio?.penName,
          authorBio: dto.authorBio?.bio,
          authorPhone: dto.authorBio?.phone,
          ...(dto.type === SubmissionType.SASTRA && dto.sastraDetail
            ? {
                sastraDetail: {
                  create: {
                    genre: dto.sastraDetail.genre,
                    pageCount: dto.sastraDetail.pageCount,
                    language: dto.sastraDetail.language,
                    isbn: dto.sastraDetail.isbn
                  }
                }
              }
            : {}),
          ...(dto.type === SubmissionType.PUISI && dto.puisiDetail
            ? {
                puisiDetail: {
                  create: {
                    theme: dto.puisiDetail.theme,
                    stanzaCount: dto.puisiDetail.stanzaCount,
                    wordCount: dto.puisiDetail.wordCount
                  }
                }
              }
            : {}),
          ...(dto.fileUrl && dto.fileName
            ? {
                files: {
                  create: {
                    fileUrl: dto.fileUrl,
                    fileName: dto.fileName,
                    version: 1,
                    uploadedById: currentUser.id
                  }
                }
              }
            : {})
        }
      })

      await tx.submissionStatusHistory.create({
        data: {
          submissionId: submission.id,
          fromStatus: null,
          toStatus: status,
          actorId: currentUser.id,
          note: isDraft
            ? "Submission dibuat sebagai draft"
            : "Submission diajukan untuk review"
        }
      })

      if (!isDraft) {
        await this.notifications.notifyAdmins(tx, pendingEmails, {
          type: "NEW_SUBMISSION",
          title: `Naskah baru: ${submission.title}`,
          message: `Penulis ${currentUser.name} mengirim naskah "${submission.title}" (${submission.type}).`,
          relatedSubmissionId: submission.id
        })
      }

      return submission.id
    })

    await this.notifications.dispatch(pendingEmails)

    return this.findOne(currentUser, submissionId)
  }

  async updateDraft(
    currentUser: CurrentUser,
    id: string,
    dto: UpdateDraftSubmissionDto
  ) {
    this.assertDetailMatchesType(dto)

    const existing = await prisma.submission.findUnique({
      where: { id },
      include: {
        sastraDetail: true,
        puisiDetail: true,
        files: {
          orderBy: { version: "desc" }
        }
      }
    })

    if (!existing) {
      throw new NotFoundException("Submission not found")
    }

    if (existing.userId !== currentUser.id) {
      throw new NotFoundException("Submission not found")
    }

    if (existing.status !== SubmissionStatus.DRAFT) {
      throw new BadRequestException("Only DRAFT submissions can be edited")
    }

    if (dto.type && dto.type !== existing.type) {
      throw new BadRequestException("Submission type cannot be changed")
    }

    if (
      existing.type === SubmissionType.SASTRA &&
      dto.puisiDetail !== undefined
    ) {
      throw new BadRequestException(
        "puisiDetail is not valid for SASTRA submissions"
      )
    }

    if (
      existing.type === SubmissionType.PUISI &&
      dto.sastraDetail !== undefined
    ) {
      throw new BadRequestException(
        "sastraDetail is not valid for PUISI submissions"
      )
    }

    const willSubmit = dto.isDraft === false
    const nextType = existing.type

    if (willSubmit) {
      this.assertReadyToSubmit({
        type: nextType,
        fileUrl: dto.fileUrl ?? existing.files[0]?.fileUrl,
        fileName: dto.fileName ?? existing.files[0]?.fileName,
        sastraDetail:
          dto.sastraDetail ??
          (existing.sastraDetail ? { ...existing.sastraDetail } : undefined),
        puisiDetail:
          dto.puisiDetail ??
          (existing.puisiDetail ? { ...existing.puisiDetail } : undefined)
      })
    }

    if ((dto.fileUrl && !dto.fileName) || (!dto.fileUrl && dto.fileName)) {
      throw new BadRequestException("fileUrl and fileName must be sent together")
    }

    const pendingEmails: EmailJobData[] = []

    await prisma.$transaction(async (tx) => {
      const nextFileVersion =
        dto.fileUrl && dto.fileName
          ? (existing.files[0]?.version ?? 0) + 1
          : null

      const updated = await tx.submission.updateMany({
        where: {
          id,
          userId: currentUser.id,
          status: SubmissionStatus.DRAFT
        },
        data: {
          ...(dto.title !== undefined ? { title: dto.title } : {}),
          ...(dto.description !== undefined
            ? { description: dto.description }
            : {}),
          ...(dto.authorBio?.penName !== undefined
            ? { penName: dto.authorBio.penName }
            : {}),
          ...(dto.authorBio?.bio !== undefined
            ? { authorBio: dto.authorBio.bio }
            : {}),
          ...(dto.authorBio?.phone !== undefined
            ? { authorPhone: dto.authorBio.phone }
            : {}),
          ...(willSubmit
            ? {
                status: SubmissionStatus.AWAITING_REVIEW,
                submittedAt: existing.submittedAt ?? new Date()
              }
            : {})
        }
      })

      if (updated.count === 0) {
        throw new ConflictException(
          "Submission is no longer an editable draft; refresh and retry"
        )
      }

      if (nextFileVersion && dto.fileUrl && dto.fileName) {
        await tx.submissionFile.create({
          data: {
            submissionId: id,
            fileUrl: dto.fileUrl,
            fileName: dto.fileName,
            version: nextFileVersion,
            uploadedById: currentUser.id
          }
        })
      }

      if (dto.sastraDetail) {
        await tx.sastraDetail.upsert({
          where: { submissionId: id },
          create: {
            submissionId: id,
            genre: dto.sastraDetail.genre,
            pageCount: dto.sastraDetail.pageCount,
            language: dto.sastraDetail.language,
            isbn: dto.sastraDetail.isbn
          },
          update: {
            genre: dto.sastraDetail.genre,
            pageCount: dto.sastraDetail.pageCount,
            language: dto.sastraDetail.language,
            isbn: dto.sastraDetail.isbn
          }
        })
      }

      if (dto.puisiDetail) {
        await tx.puisiDetail.upsert({
          where: { submissionId: id },
          create: {
            submissionId: id,
            theme: dto.puisiDetail.theme,
            stanzaCount: dto.puisiDetail.stanzaCount,
            wordCount: dto.puisiDetail.wordCount
          },
          update: {
            theme: dto.puisiDetail.theme,
            stanzaCount: dto.puisiDetail.stanzaCount,
            wordCount: dto.puisiDetail.wordCount
          }
        })
      }

      if (willSubmit) {
        await tx.submissionStatusHistory.create({
          data: {
            submissionId: id,
            fromStatus: SubmissionStatus.DRAFT,
            toStatus: SubmissionStatus.AWAITING_REVIEW,
            actorId: currentUser.id,
            note: "Draft diajukan untuk review"
          }
        })

        await this.notifications.notifyAdmins(tx, pendingEmails, {
          type: "NEW_SUBMISSION",
          title: `Naskah baru: ${dto.title ?? existing.title}`,
          message: `Penulis ${currentUser.name} mengirim naskah "${
            dto.title ?? existing.title
          }" (${nextType}).`,
          relatedSubmissionId: id
        })
      }
    })

    await this.notifications.dispatch(pendingEmails)

    return this.findOne(currentUser, id)
  }

  async resubmit(
    currentUser: CurrentUser,
    id: string,
    dto: ResubmitSubmissionDto
  ) {
    const existing = await prisma.submission.findUnique({
      where: { id },
      include: {
        files: {
          orderBy: { version: "desc" }
        }
      }
    })

    if (!existing) {
      throw new NotFoundException("Submission not found")
    }

    if (existing.userId !== currentUser.id) {
      throw new NotFoundException("Submission not found")
    }

    if (existing.status !== SubmissionStatus.ACTION_REQUIRED) {
      throw new BadRequestException(
        "Only ACTION_REQUIRED submissions can be resubmitted"
      )
    }

    const pendingEmails: EmailJobData[] = []
    const nextVersion = (existing.files[0]?.version ?? 0) + 1

    await prisma.$transaction(async (tx) => {
      const updated = await tx.submission.updateMany({
        where: {
          id,
          userId: currentUser.id,
          status: SubmissionStatus.ACTION_REQUIRED
        },
        data: {
          status: SubmissionStatus.RESUBMITTED,
          currentReviewerId: null
        }
      })

      if (updated.count === 0) {
        throw new ConflictException(
          "Submission is no longer eligible for resubmission; refresh and retry"
        )
      }

      await tx.submissionFile.create({
        data: {
          submissionId: id,
          fileUrl: dto.fileUrl,
          fileName: dto.fileName,
          version: nextVersion,
          uploadedById: currentUser.id
        }
      })

      await tx.submissionStatusHistory.create({
        data: {
          submissionId: id,
          fromStatus: SubmissionStatus.ACTION_REQUIRED,
          toStatus: SubmissionStatus.RESUBMITTED,
          actorId: currentUser.id,
          note: dto.note?.trim() || "Penulis mengirim revisi"
        }
      })

      await this.notifications.notifyAdmins(tx, pendingEmails, {
        type: "RESUBMISSION",
        title: `Revisi naskah: ${existing.title}`,
        message: `Penulis ${currentUser.name} mengirim revisi untuk naskah "${existing.title}".`,
        relatedSubmissionId: id
      })
    })

    await this.notifications.dispatch(pendingEmails)

    return this.findOne(currentUser, id)
  }

  async updateStatus(
    currentUser: CurrentUser,
    id: string,
    dto: UpdateSubmissionStatusDto
  ) {
    const existing = await prisma.submission.findUnique({
      where: { id },
      include: { author: true }
    })

    if (!existing) {
      throw new NotFoundException("Submission not found")
    }

    assertAdminTransition(existing.status, dto.status)
    assertNoteRequirement(dto.status, dto.note)

    const pendingEmails: EmailJobData[] = []

    await prisma.$transaction(async (tx) => {
      const updated = await tx.submission.updateMany({
        where: {
          id,
          status: existing.status
        },
        data: {
          status: dto.status,
          currentReviewerId:
            dto.status === SubmissionStatus.IN_REVIEW ? currentUser.id : null
        }
      })

      if (updated.count === 0) {
        throw new ConflictException(
          "Submission status changed while processing; refresh and retry"
        )
      }

      await tx.submissionStatusHistory.create({
        data: {
          submissionId: id,
          fromStatus: existing.status,
          toStatus: dto.status,
          actorId: currentUser.id,
          note: dto.note?.trim()
        }
      })

      if (dto.status === SubmissionStatus.APPROVED) {
        const slug = await this.generateUniqueSlug(
          tx,
          existing.title,
          existing.id
        )

        await tx.catalogEntry.upsert({
          where: { submissionId: id },
          create: {
            submissionId: id,
            slug,
            isPublished: true,
            publishedAt: new Date()
          },
          update: {
            isPublished: true,
            publishedAt: new Date()
          }
        })
      }

      const label = STATUS_LABELS[dto.status]
      let message = `Status naskah "${existing.title}" berubah menjadi ${label}.`

      if (dto.note) {
        message += ` Catatan editor: ${dto.note}`
      }

      if (dto.status === SubmissionStatus.APPROVED) {
        message +=
          " Karya sudah otomatis diterbitkan dan dapat dilihat di katalog publik."
      }

      await this.notifications.notifyUser(tx, pendingEmails, existing.userId, {
        type: "STATUS_CHANGE",
        title: `Status naskah: ${existing.title}`,
        message,
        relatedSubmissionId: id
      })
    })

    await this.notifications.dispatch(pendingEmails)

    return this.findOne(currentUser, id)
  }

  private assertDetailMatchesType(dto: {
    type?: SubmissionType
    sastraDetail?: unknown
    puisiDetail?: unknown
  }) {
    if (dto.type === SubmissionType.SASTRA && dto.puisiDetail !== undefined) {
      throw new BadRequestException(
        "puisiDetail is not valid for SASTRA submissions"
      )
    }

    if (dto.type === SubmissionType.PUISI && dto.sastraDetail !== undefined) {
      throw new BadRequestException(
        "sastraDetail is not valid for PUISI submissions"
      )
    }
  }

  private assertReadyToSubmit(dto: {
    type: SubmissionType
    fileUrl?: string
    fileName?: string
    sastraDetail?: Partial<SastraDetail> | object
    puisiDetail?: Partial<PuisiDetail> | object
  }) {
    if (!dto.fileUrl || !dto.fileName) {
      throw new BadRequestException(
        "fileUrl and fileName are required when submitting for review"
      )
    }

    if (dto.type === SubmissionType.SASTRA && !dto.sastraDetail) {
      throw new BadRequestException(
        "sastraDetail is required for SASTRA submissions"
      )
    }

    if (dto.type === SubmissionType.PUISI && !dto.puisiDetail) {
      throw new BadRequestException(
        "puisiDetail is required for PUISI submissions"
      )
    }
  }

  private async generateUniqueSlug(
    tx: Prisma.TransactionClient,
    title: string,
    submissionId: string
  ) {
    const base =
      slugify(title, {
        lower: true,
        strict: true,
        trim: true
      }) || `karya-${submissionId.slice(0, 8)}`

    let candidate = base
    let suffix = 2

    while (
      await tx.catalogEntry.findUnique({
        where: { slug: candidate },
        select: { id: true }
      })
    ) {
      candidate = `${base}-${suffix}`
      suffix += 1
    }

    return candidate
  }
}

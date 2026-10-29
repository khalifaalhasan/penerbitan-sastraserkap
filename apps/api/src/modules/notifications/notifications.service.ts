import { Injectable } from "@nestjs/common"

import type { NotificationType, Prisma } from "../../generated/prisma/client"
import { prisma } from "../../prisma/client"
import { MailService } from "../mail/mail.service"
import type { EmailJobData } from "../mail/mail.constants"

export interface NotificationContext {
  type: NotificationType
  title: string
  message: string
  relatedSubmissionId?: string
}

@Injectable()
export class NotificationsService {
  constructor(private readonly mailService: MailService) {}

  async notifyAdmins(
    tx: Prisma.TransactionClient,
    pendingEmails: EmailJobData[],
    context: NotificationContext
  ) {
    const admins = await tx.user.findMany({
      where: {
        role: "ADMIN",
        banned: false
      },
      select: {
        id: true,
        email: true
      }
    })

    for (const admin of admins) {
      await tx.notification.create({
        data: {
          userId: admin.id,
          type: context.type,
          title: context.title,
          message: context.message,
          relatedSubmissionId: context.relatedSubmissionId
        }
      })

      pendingEmails.push({
        to: admin.email,
        subject: context.title,
        text: context.message
      })
    }
  }

  async notifyUser(
    tx: Prisma.TransactionClient,
    pendingEmails: EmailJobData[],
    userId: string,
    context: NotificationContext
  ) {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { email: true }
    })

    if (!user) {
      return
    }

    await tx.notification.create({
      data: {
        userId,
        type: context.type,
        title: context.title,
        message: context.message,
        relatedSubmissionId: context.relatedSubmissionId
      }
    })

    pendingEmails.push({
      to: user.email,
      subject: context.title,
      text: context.message
    })
  }

  async dispatch(pendingEmails: EmailJobData[]) {
    if (pendingEmails.length > 0) {
      await this.mailService.enqueueMany(pendingEmails)
    }
  }

  async list(
    userId: string,
    options: { page: number; limit: number; skip: number; take: number },
    isRead?: boolean
  ) {
    const where = {
      userId,
      ...(typeof isRead === "boolean" ? { isRead } : {})
    }

    const [data, total] = await prisma.$transaction([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: options.skip,
        take: options.take
      }),
      prisma.notification.count({ where })
    ])

    return {
      data,
      meta: {
        total,
        page: options.page,
        limit: options.limit,
        totalPages: Math.ceil(total / options.limit)
      }
    }
  }

  async markAsRead(userId: string, notificationId: string) {
    const notification = await prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId
      }
    })

    if (!notification) {
      return null
    }

    return prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true }
    })
  }
}

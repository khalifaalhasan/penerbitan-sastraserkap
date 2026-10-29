import { Processor, WorkerHost } from "@nestjs/bullmq"
import { Logger } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import type { Job } from "bullmq"
import nodemailer, { type Transporter } from "nodemailer"

import { EMAIL_QUEUE, type EmailJobData } from "./mail.constants"

@Processor(EMAIL_QUEUE)
export class MailProcessor extends WorkerHost {
  private readonly logger = new Logger(MailProcessor.name)
  private readonly transporter: Transporter | null
  private readonly from: string

  constructor(private readonly config: ConfigService) {
    super()

    const host = this.config.get<string>("SMTP_HOST")
    const port = Number(this.config.get<string>("SMTP_PORT") ?? 1025)
    const user = this.config.get<string>("SMTP_USER")
    const password = this.config.get<string>("SMTP_PASSWORD")

    this.from =
      this.config.get<string>("MAIL_FROM") ?? "Serkap <no-reply@serkap.local>"
    this.transporter = host
      ? nodemailer.createTransport({
          host,
          port,
          secure: this.config.get<string>("SMTP_SECURE") === "true",
          auth: user
            ? {
                user,
                pass: password
              }
            : undefined
        })
      : null

    if (!this.transporter) {
      this.logger.warn("SMTP_HOST is not set. Emails will only be logged.")
    }
  }

  async process(job: Job<EmailJobData>) {
    if (!this.transporter) {
      this.logger.log(
        `[email skipped] to=${job.data.to} subject=${job.data.subject}`
      )
      return
    }

    await this.transporter.sendMail({
      from: this.from,
      to: job.data.to,
      subject: job.data.subject,
      text: job.data.text,
      html: job.data.html
    })
  }
}

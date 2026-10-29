import { InjectQueue } from "@nestjs/bullmq"
import { Injectable, Logger } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import type { Queue } from "bullmq"

import { EMAIL_QUEUE, type EmailJobData } from "./mail.constants"

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name)

  private readonly enabled: boolean

  constructor(
    @InjectQueue(EMAIL_QUEUE)
    private readonly emailQueue: Queue<EmailJobData>,
    config: ConfigService
  ) {
    this.enabled = config.get<string>("MAIL_QUEUE_ENABLED") !== "false"
  }

  async enqueue(data: EmailJobData) {
    if (!this.enabled) {
      this.logger.debug(`MAIL_QUEUE_ENABLED=false, skipped email to ${data.to}`)
      return
    }

    try {
      await this.emailQueue.add("send-email", data, {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5_000
        },
        removeOnComplete: 200,
        removeOnFail: 1_000
      })
    } catch (error) {
      this.logger.error(
        `Failed to enqueue email to ${data.to}`,
        error instanceof Error ? error.stack : undefined
      )
    }
  }

  async enqueueMany(jobs: EmailJobData[]) {
    await Promise.all(jobs.map((job) => this.enqueue(job)))
  }
}

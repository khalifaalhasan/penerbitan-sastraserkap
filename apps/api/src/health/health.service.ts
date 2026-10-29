import { Inject, Injectable, OnModuleDestroy } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import Redis from "ioredis"

import type { PrismaClient } from "../generated/prisma/client"
import { PRISMA_CLIENT } from "../prisma/prisma.module"
import { S3Service } from "../modules/files/s3.service"

@Injectable()
export class HealthService implements OnModuleDestroy {
  private readonly redis: Redis

  constructor(
    @Inject(PRISMA_CLIENT)
    private readonly prisma: PrismaClient,
    private readonly config: ConfigService,
    private readonly s3: S3Service
  ) {
    this.redis = new Redis({
      host: this.config.get<string>("REDIS_HOST") ?? "localhost",
      port: Number(this.config.get<string>("REDIS_PORT") ?? 6379),
      password: this.config.get<string>("REDIS_PASSWORD") || undefined,
      lazyConnect: true,
      maxRetriesPerRequest: 1
    })
  }

  async check() {
    const services = {
      database: "down",
      redis: "down",
      storage: "down"
    }

    let databaseError: unknown

    try {
      await this.prisma.$queryRaw`SELECT 1`
      services.database = "up"
    } catch (error) {
      databaseError = error
    }

    try {
      if (this.redis.status !== "ready") {
        await this.redis.connect()
      }

      await this.redis.ping()
      services.redis = "up"
    } catch {
      services.redis = "down"
    }

    try {
      await this.s3.check()
      services.storage = "up"
    } catch {
      services.storage = "down"
    }

    return {
      status:
        services.database === "up" &&
        services.redis === "up" &&
        services.storage === "up"
          ? "ok"
          : "degraded",
      services,
      ...(databaseError instanceof Error
        ? { databaseError: databaseError.message }
        : {})
    }
  }

  async onModuleDestroy() {
    if (this.redis.status !== "end") {
      await this.redis.quit()
    }
  }
}

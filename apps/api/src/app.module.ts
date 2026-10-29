import { randomUUID } from "node:crypto"

import { BullModule } from "@nestjs/bullmq"
import { Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { APP_GUARD } from "@nestjs/core"
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler"
import { AuthModule } from "@thallesp/nestjs-better-auth"
import { LoggerModule } from "nestjs-pino"

import { auth } from "./auth/auth"
import { TrustedOriginGuard } from "./common/guards/trusted-origin.guard"
import { validateEnv } from "./config/env.validation"
import { HealthModule } from "./health/health.module"
import { CatalogModule } from "./modules/catalog/catalog.module"
import { ContentModule } from "./modules/content/content.module"
import { FilesModule } from "./modules/files/files.module"
import { NotificationsModule } from "./modules/notifications/notifications.module"
import { PublisherProfileModule } from "./modules/publisher-profile/publisher-profile.module"
import { SubmissionsModule } from "./modules/submissions/submissions.module"
import { UploadGuidesModule } from "./modules/upload-guides/upload-guides.module"
import { PrismaModule } from "./prisma/prisma.module"

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env"],
      validate: validateEnv
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV === "production" ? "info" : "debug",
        genReqId: (request, response) => {
          const existing = request.headers["x-request-id"]
          const id =
            typeof existing === "string" && existing.length > 0
              ? existing
              : randomUUID()

          response.setHeader("x-request-id", id)
          return id
        },
        transport:
          process.env.NODE_ENV === "production"
            ? undefined
            : {
                target: "pino-pretty",
                options: {
                  singleLine: true,
                  translateTime: "SYS:standard"
                }
              },
        redact: {
          paths: [
            "req.headers.authorization",
            "req.headers.cookie",
            "res.headers['set-cookie']"
          ],
          censor: "[redacted]"
        }
      }
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 120
      }
    ]),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>("REDIS_HOST") ?? "localhost",
          port: Number(config.get<string>("REDIS_PORT") ?? 6379),
          password: config.get<string>("REDIS_PASSWORD") || undefined,
          maxRetriesPerRequest: null
        }
      })
    }),
    AuthModule.forRoot({
      auth,
      bodyParser: {
        json: { limit: "10mb" },
        urlencoded: { limit: "10mb", extended: true }
      }
    }),
    PrismaModule,
    HealthModule,
    FilesModule,
    NotificationsModule,
    SubmissionsModule,
    CatalogModule,
    ContentModule,
    PublisherProfileModule,
    UploadGuidesModule
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard
    },
    {
      provide: APP_GUARD,
      useClass: TrustedOriginGuard
    }
  ]
})
export class AppModule {}

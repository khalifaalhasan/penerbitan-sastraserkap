import { ValidationPipe } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { NestFactory } from "@nestjs/core"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"
import helmet from "helmet"
import { Logger } from "nestjs-pino"

import { AppModule } from "./app.module"
import { HttpExceptionFilter } from "./common/filters/http-exception.filter"

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
    bufferLogs: true
  })

  app.useLogger(app.get(Logger))
  app.enableShutdownHooks()

  const config = app.get(ConfigService)
  const trustedOrigins = (
    config.get<string>("TRUSTED_ORIGINS") ??
    "http://localhost:3001,http://localhost:3000"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)

  app.enableCors({
    origin: trustedOrigins,
    credentials: true,
    methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Accept",
      "Content-Type",
      "Authorization",
      "Origin",
      "X-CSRF-Token",
      "X-Requested-With",
      "x-request-id"
    ],
    exposedHeaders: ["x-request-id"]
  })

  const trustProxy = config.get<string>("TRUST_PROXY")
  if (trustProxy === "true") {
    app.getHttpAdapter().getInstance().set("trust proxy", 1)
  } else if (trustProxy && /^\d+$/.test(trustProxy)) {
    app.getHttpAdapter().getInstance().set("trust proxy", Number(trustProxy))
  }

  app.use(
    helmet({
      contentSecurityPolicy: false
    })
  )

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: false
      }
    })
  )

  app.useGlobalFilters(new HttpExceptionFilter())

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Serkap API")
    .setDescription(
      "Platform Penerbitan Sastra & Puisi API. Auth endpoints are served at /api/auth."
    )
    .setVersion("1.0")
    .addBearerAuth()
    .build()

  const document = SwaggerModule.createDocument(app, swaggerConfig)
  SwaggerModule.setup("api/docs", app, document)

  const port = config.get<number>("PORT") ?? 4000
  await app.listen(port, "0.0.0.0")
}

void bootstrap()

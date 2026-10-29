import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger
} from "@nestjs/common"
import type { Request, Response } from "express"

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name)

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request & { id?: string }>()

    const multerError = this.toMulterError(exception)

    if (multerError) {
      response.status(multerError.status).json({
        statusCode: multerError.status,
        error: multerError.error,
        message: multerError.message,
        path: request.originalUrl,
        timestamp: new Date().toISOString(),
        requestId: request.id ?? null
      })
      return
    }

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR

    let message: string | string[] = "Internal server error"
    let error = HttpStatus[status] ?? "Error"

    if (exception instanceof HttpException) {
      const payload = exception.getResponse()

      if (typeof payload === "string") {
        message = payload
      } else if (typeof payload === "object" && payload !== null) {
        const body = payload as {
          message?: string | string[]
          error?: string
        }

        message = body.message ?? message
        error = body.error ?? error
      }
    } else if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack)
    }

    response.status(status).json({
      statusCode: status,
      error,
      message,
      path: request.originalUrl,
      timestamp: new Date().toISOString(),
      requestId: request.id ?? null
    })
  }

  private toMulterError(exception: unknown) {
    if (
      typeof exception !== "object" ||
      exception === null ||
      (exception as { name?: string }).name !== "MulterError"
    ) {
      return null
    }

    const code = (exception as { code?: string }).code

    if (code === "LIMIT_FILE_SIZE") {
      return {
        status: HttpStatus.PAYLOAD_TOO_LARGE,
        error: "Payload Too Large",
        message: "File is too large. Maximum size is 20 MB."
      }
    }

    return {
      status: HttpStatus.BAD_REQUEST,
      error: "Bad Request",
      message: (exception as { message?: string }).message ?? "File upload failed"
    }
  }
}

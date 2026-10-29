import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable
} from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import type { Request } from "express"

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"])

@Injectable()
export class TrustedOriginGuard implements CanActivate {
  private readonly allowedOrigins: Set<string>

  constructor(config: ConfigService) {
    const origins =
      config.get<string>("TRUSTED_ORIGINS") ?? "http://localhost:3001"
    this.allowedOrigins = new Set(
      origins
        .split(",")
        .map((origin) => this.normalize(origin))
        .filter(Boolean)
    )
  }

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>()
    const method = request.method.toUpperCase()

    if (!UNSAFE_METHODS.has(method)) {
      return true
    }

    const path = (request.originalUrl ?? request.url).split("?")[0] ?? ""

    // Better Auth applies its own origin/CSRF checks to /api/auth/*.
    if (path.startsWith("/api/auth")) {
      return true
    }

    // Bearer tokens are not sent automatically by browsers, so they are not
    // vulnerable to CSRF in the same way as cookie-based sessions.
    if (request.headers.authorization?.startsWith("Bearer ")) {
      return true
    }

    const origin = this.normalize(request.headers.origin)
    const referer = this.normalize(this.refererOrigin(request.headers.referer))

    if (
      (origin && this.allowedOrigins.has(origin)) ||
      (referer && this.allowedOrigins.has(referer))
    ) {
      return true
    }

    throw new ForbiddenException(
      "Origin is not allowed. Send a trusted Origin header or use a Bearer token."
    )
  }

  private refererOrigin(referer?: string) {
    if (!referer) {
      return ""
    }

    try {
      return new URL(referer).origin
    } catch {
      return ""
    }
  }

  private normalize(value?: string) {
    return (value ?? "").trim().replace(/\/$/, "")
  }
}

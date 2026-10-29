import { ForbiddenException } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import type { ExecutionContext } from "@nestjs/common"

import { TrustedOriginGuard } from "../src/common/guards/trusted-origin.guard"

interface RequestLike {
  method: string
  originalUrl: string
  headers: Record<string, string | undefined>
}

function context(request: RequestLike): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => request
    })
  } as unknown as ExecutionContext
}

function request(overrides: Partial<RequestLike> = {}): RequestLike {
  return {
    method: "POST",
    originalUrl: "/api/v1/submissions",
    headers: {},
    ...overrides
  }
}

describe("TrustedOriginGuard", () => {
  const guard = new TrustedOriginGuard(
    new ConfigService({
      TRUSTED_ORIGINS: "http://localhost:3001,https://app.example.com/"
    })
  )

  it("allows safe methods without an origin", () => {
    expect(
      guard.canActivate(context(request({ method: "GET", headers: {} })))
    ).toBe(true)
  })

  it("rejects unsafe requests without Origin/Referer", () => {
    expect(() => guard.canActivate(context(request()))).toThrow(
      ForbiddenException
    )
  })

  it("allows a trusted Origin", () => {
    expect(
      guard.canActivate(
        context(request({ headers: { origin: "http://localhost:3001" } }))
      )
    ).toBe(true)
  })

  it("allows a trusted Referer origin", () => {
    expect(
      guard.canActivate(
        context(
          request({
            headers: {
              referer: "https://app.example.com/submissions/123"
            }
          })
        )
      )
    ).toBe(true)
  })

  it("rejects an untrusted Origin", () => {
    expect(() =>
      guard.canActivate(
        context(request({ headers: { origin: "https://evil.example" } }))
      )
    ).toThrow(ForbiddenException)
  })

  it("allows Bearer token requests without Origin", () => {
    expect(
      guard.canActivate(
        context(
          request({ headers: { authorization: "Bearer test-token" } })
        )
      )
    ).toBe(true)
  })

  it("leaves Better Auth routes to its own origin checks", () => {
    expect(
      guard.canActivate(
        context(request({ originalUrl: "/api/auth/sign-in/email" }))
      )
    ).toBe(true)
  })
})

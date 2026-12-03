import "dotenv/config"

import { randomUUID } from "node:crypto"
import { dash } from "@better-auth/infra"
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { admin } from "better-auth/plugins"

import { prisma } from "../prisma/client"
import { ac, roles } from "./permissions"

const secret = process.env.BETTER_AUTH_SECRET

if (!secret || secret.length < 16) {
  throw new Error(
    "BETTER_AUTH_SECRET must be set to a random value with at least 16 characters"
  )
}

if (secret.includes("change-me") || secret.includes("dev-only-secret")) {
  throw new Error(
    "BETTER_AUTH_SECRET still uses a placeholder value. Generate a random secret."
  )
}

const trustedOrigins = (
  process.env.TRUSTED_ORIGINS ?? "http://localhost:3001,http://localhost:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)

const infraApiKey = process.env.BETTER_AUTH_API_KEY

export const auth = betterAuth({
  appName: "Serkap",
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:4000",
  basePath: "/api/auth",
  secret,
  database: prismaAdapter(prisma, {
    provider: "postgresql"
  }),
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 8
  },
  advanced: {
    database: {
      generateId: () => randomUUID(),
      joins: true
    }
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            emailVerified: true
          }
        })
      }
    }
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 120
  },
  plugins: [
    admin({
      ac,
      roles,
      defaultRole: "USER",
      adminRoles: ["ADMIN"]
    }),
    ...(infraApiKey ? [dash({ apiKey: infraApiKey })] : [])
  ]
})

export type Auth = typeof auth

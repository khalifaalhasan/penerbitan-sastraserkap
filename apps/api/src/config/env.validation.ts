import { z } from "zod"

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z
    .string()
    .min(16)
    .refine(
      (value) =>
        !value.includes("change-me") && !value.includes("dev-only-secret"),
      "BETTER_AUTH_SECRET must not use a placeholder value"
    ),
  BETTER_AUTH_URL: z.string().url().optional(),
  BETTER_AUTH_API_KEY: z.string().min(1).optional(),
  TRUSTED_ORIGINS: z.string().optional(),
  TRUST_PROXY: z.string().optional(),
  REDIS_HOST: z.string().default("localhost"),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_PASSWORD: z.string().optional(),
  S3_ENDPOINT: z.string().url(),
  S3_REGION: z.string().default("us-east-1"),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY: z.string().min(1),
  S3_SECRET_KEY: z.string().min(1),
  S3_PUBLIC_URL: z.string().url().optional(),
  S3_FORCE_PATH_STYLE: z.string().optional(),
  MAIL_QUEUE_ENABLED: z.enum(["true", "false"]).default("true"),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_SECURE: z.string().optional(),
  MAIL_FROM: z.string().optional(),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().min(8).optional(),
  ADMIN_NAME: z.string().min(1).optional(),
  SEED_DEMO_USER_EMAIL: z.string().email().optional(),
  SEED_DEMO_USER_PASSWORD: z.string().min(8).optional(),
  SEED_DEMO_USER_NAME: z.string().min(1).optional(),
  RUN_SEED: z.enum(["true", "false"]).optional()
})

export function validateEnv(config: Record<string, unknown>) {
  const result = envSchema.safeParse(config)

  if (!result.success) {
    const message = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ")

    throw new Error(`Invalid environment configuration: ${message}`)
  }

  return {
    ...config,
    ...result.data
  }
}

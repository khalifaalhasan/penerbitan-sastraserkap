FROM node:24-alpine AS build

RUN corepack enable && apk add --no-cache openssl

WORKDIR /app

COPY . .

RUN corepack pnpm install --frozen-lockfile
RUN corepack pnpm --filter api prisma:generate
RUN corepack pnpm --filter api build

FROM node:24-alpine AS runner

RUN corepack enable && apk add --no-cache openssl

WORKDIR /app

ENV NODE_ENV=production

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
COPY --from=build /app/apps/api/prisma.config.ts ./apps/api/prisma.config.ts
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/package.json /app/pnpm-workspace.yaml /app/pnpm-lock.yaml ./

WORKDIR /app/apps/api

EXPOSE 3000

CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && if [ \"$RUN_SEED\" = \"true\" ]; then node dist/seed.js; fi && node dist/main.js"]

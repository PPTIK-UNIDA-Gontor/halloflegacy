FROM oven/bun:1.5-alpine AS builder

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --ignore-scripts

COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Placeholder URL for prisma.config.ts during client generation; real DATABASE_URL is injected at runtime
RUN DATABASE_URL="mysql://root:root@localhost:3306/placeholder" bun x prisma generate
RUN DATABASE_URL="mysql://root:root@localhost:3306/placeholder" bun run build

FROM oven/bun:1.5-alpine AS runner

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/build/seed.js ./

EXPOSE 3000

CMD ["bun", "server.js"]

import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const rawDatabaseUrl = process.env.DATABASE_URL;
const dbUrl = rawDatabaseUrl ? new URL(rawDatabaseUrl) : null;

const adapter = new PrismaMariaDb({
  host: dbUrl?.hostname || undefined,
  port: dbUrl?.port ? Number(dbUrl.port) : 3306,
  user: dbUrl?.username ? decodeURIComponent(dbUrl.username) : undefined,
  password: dbUrl?.password ? decodeURIComponent(dbUrl.password) : undefined,
  database: dbUrl?.pathname ? dbUrl.pathname.replace(/^\//, "") : undefined,
  // Hindari prepared statement cache & koneksi idle basi yang memicu
  // error 45009 ("socket has unexpectedly been closed") dan EPIPE di production.
  prepareCacheLength: 0,
  minDelayValidation: 0,
  idleTimeout: 60,
  minimumIdle: 0,
  keepAliveDelay: 30_000,
  connectTimeout: 5_000,
  acquireTimeout: 10_000,
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

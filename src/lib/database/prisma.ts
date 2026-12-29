import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import mariadb from "mariadb";
import { parse as parseUrl } from "node:url";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const dbUrl = parseUrl(process.env.DATABASE_URL!);
const authParts = dbUrl.auth ? dbUrl.auth.split(":") : [];
const dbUser = authParts[0];
const dbPassword = authParts[1];

const pool = mariadb.createPool({
  host: dbUrl.hostname ?? undefined,
  port: dbUrl.port ? Number(dbUrl.port) : 3306,
  user: dbUser,
  password: dbPassword,
  database: dbUrl.pathname?.replace(/^\//, ""),
});

const adapter = new PrismaMariaDb(pool);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

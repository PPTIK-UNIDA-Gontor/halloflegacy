// src/lib/auth.ts
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";

function normalizeOptionalString(value: unknown): string | null | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "STUDENT",
        input: false,
      },
      nimOrNidn: {
        type: "string",
        required: false,
      },
      angkatan: {
        type: "number",
        required: false,
      },
      githubUsername: {
        type: "string",
        required: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const nimOrNidn = normalizeOptionalString(user.nimOrNidn);
          const githubRaw = normalizeOptionalString(user.githubUsername);
          const githubUsername = githubRaw ? githubRaw.replace(/^@+/, "") : githubRaw;

          let angkatan: number | null | undefined = undefined;
          if (typeof user.angkatan === "number") {
            angkatan = Number.isInteger(user.angkatan) ? user.angkatan : null;
          }

          if (nimOrNidn) {
            const existing = await prisma.user.findUnique({
              where: { nimOrNidn },
              select: { id: true },
            });
            if (existing) {
              throw new APIError("CONFLICT", {
                message: "NIM / NIDN sudah terdaftar.",
              });
            }
          }

          return {
            data: {
              ...user,
              ...(nimOrNidn !== undefined ? { nimOrNidn } : {}),
              ...(githubUsername !== undefined ? { githubUsername } : {}),
              ...(angkatan !== undefined ? { angkatan } : {}),
            },
          };
        },
      },
    },
  },
  plugins: [nextCookies()],
});

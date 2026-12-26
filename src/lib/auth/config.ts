import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/database/prisma";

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

          let angkatan: number | null | undefined;
          if (user.angkatan !== undefined && user.angkatan !== null) {
            if (
              typeof user.angkatan !== "number" ||
              !Number.isInteger(user.angkatan)
            ) {
              throw new APIError("BAD_REQUEST", {
                message: "Angkatan tidak valid.",
              });
            }
            angkatan = user.angkatan;

            const registeredAngkatan = await prisma.angkatan.findUnique({
              where: { id: angkatan },
              select: { id: true },
            });
            if (!registeredAngkatan) {
              throw new APIError("BAD_REQUEST", {
                message: "Angkatan yang dipilih tidak tersedia.",
              });
            }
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

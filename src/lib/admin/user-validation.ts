import type { UserRole } from "@prisma/client";
import { parseUserRole } from "@/lib/auth/server";

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type AdminUserDto = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: UserRole;
  nimOrNidn: string | null;
  angkatan: number | null;
  graduationYear: number | null;
  githubUsername: string | null;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
};

export const adminUserSelect = {
  id: true,
  name: true,
  email: true,
  emailVerified: true,
  role: true,
  nimOrNidn: true,
  angkatan: true,
  graduationYear: true,
  githubUsername: true,
  bio: true,
  createdAt: true,
  updatedAt: true,
} as const;

export function parseOptionalYear(
  value: unknown,
): { valid: true; value: number | null | undefined } | { valid: false } {
  if (value === undefined) return { valid: true, value: undefined };
  if (value === null || value === "") return { valid: true, value: null };
  const parsed =
    typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isInteger(parsed) || parsed < 1990 || parsed > 2100) {
    return { valid: false };
  }
  return { valid: true, value: parsed };
}

export function normalizeNullableText(
  value: unknown,
  stripAt = false,
): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== "string") return undefined;
  let trimmed = value.trim();
  if (stripAt) {
    trimmed = trimmed.replace(/^@+/, "");
  }
  return trimmed.length > 0 ? trimmed : null;
}

export type ParsedUserInput = {
  name?: string;
  email?: string;
  role?: UserRole;
  nimOrNidn?: string | null;
  angkatan?: number | null;
  graduationYear?: number | null;
  githubUsername?: string | null;
  bio?: string | null;
  emailVerified?: boolean;
  password?: string;
};

export function validateAdminUserPayload(
  raw: Record<string, unknown>,
  mode: "create" | "update",
): { ok: true; data: ParsedUserInput } | { ok: false; message: string } {
  const data: ParsedUserInput = {};

  if (mode === "create" || raw.name !== undefined) {
    const name = typeof raw.name === "string" ? raw.name.trim() : "";
    if (name.length < 2) {
      return { ok: false, message: "Nama lengkap minimal 2 karakter." };
    }
    data.name = name;
  }

  if (mode === "create" || raw.email !== undefined) {
    const email =
      typeof raw.email === "string" ? raw.email.trim().toLowerCase() : "";
    if (!email || !EMAIL_PATTERN.test(email)) {
      return { ok: false, message: "Alamat email tidak valid." };
    }
    data.email = email;
  }

  if (mode === "create" || raw.role !== undefined) {
    const role = parseUserRole(raw.role);
    if (!role) {
      return {
        ok: false,
        message: "Role harus berupa STUDENT, LECTURER, MODERATOR, atau ADMIN.",
      };
    }
    data.role = role;
  }

  const passwordInput =
    mode === "create" ? raw.password : (raw.newPassword ?? raw.password);
  if (mode === "create") {
    const password = typeof passwordInput === "string" ? passwordInput : "";
    if (password.length < 8) {
      return { ok: false, message: "Kata sandi minimal 8 karakter." };
    }
    data.password = password;
  } else if (
    passwordInput !== undefined &&
    passwordInput !== null &&
    passwordInput !== ""
  ) {
    const password = typeof passwordInput === "string" ? passwordInput : "";
    if (password.length < 8) {
      return { ok: false, message: "Kata sandi baru minimal 8 karakter." };
    }
    data.password = password;
  }

  const nimOrNidn = normalizeNullableText(raw.nimOrNidn);
  if (nimOrNidn !== undefined) data.nimOrNidn = nimOrNidn;

  const githubUsername = normalizeNullableText(raw.githubUsername, true);
  if (githubUsername !== undefined) data.githubUsername = githubUsername;

  const bio = normalizeNullableText(raw.bio);
  if (bio !== undefined) data.bio = bio;

  const angkatan = parseOptionalYear(raw.angkatan);
  if (!angkatan.valid) {
    return {
      ok: false,
      message: "Angkatan harus berupa tahun yang valid (1990-2100).",
    };
  }
  if (
    mode === "create" &&
    (angkatan.value === undefined || angkatan.value === null)
  ) {
    return { ok: false, message: "Angkatan wajib dipilih." };
  }
  if (angkatan.value !== undefined) data.angkatan = angkatan.value;

  const graduationYear = parseOptionalYear(raw.graduationYear);
  if (!graduationYear.valid) {
    return {
      ok: false,
      message: "Tahun lulus harus berupa tahun yang valid (1990-2100).",
    };
  }
  if (graduationYear.value !== undefined) {
    data.graduationYear = graduationYear.value;
  }

  if (typeof raw.emailVerified === "boolean") {
    data.emailVerified = raw.emailVerified;
  } else if (mode === "create") {
    data.emailVerified = true;
  }

  return { ok: true, data };
}

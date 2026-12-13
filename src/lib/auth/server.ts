import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/database/prisma";

export type AdminActor = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type AdminApiAuthResult =
  | { ok: true; actor: AdminActor }
  | { ok: false; response: NextResponse };

export const VALID_USER_ROLES = [
  UserRole.STUDENT,
  UserRole.LECTURER,
  UserRole.MODERATOR,
  UserRole.ADMIN,
] as const;

export function parseUserRole(value: unknown): UserRole | null {
  if (typeof value !== "string") return null;
  const upper = value.trim().toUpperCase();
  return VALID_USER_ROLES.includes(upper as UserRole)
    ? (upper as UserRole)
    : null;
}

export async function getServerSessionFromHeaders(requestHeaders?: Headers) {
  const hdrs = requestHeaders ?? (await headers());
  return auth.api.getSession({ headers: hdrs });
}

export async function getAuthoritativeUser(userId: string): Promise<AdminActor | null> {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });
}

export async function requireAdminApi(
  request: Request,
): Promise<AdminApiAuthResult> {
  return requireRoleApi(request, [UserRole.ADMIN], {
    unauthenticatedMessage:
      "Autentikasi diperlukan. Silakan masuk terlebih dahulu.",
    forbiddenMessage: "Akses ditolak. Hanya Admin yang memiliki izin ini.",
  });
}

export async function requireRoleApi(
  request: Request,
  allowedRoles: readonly UserRole[],
  messages: {
    unauthenticatedMessage: string;
    forbiddenMessage: string;
  },
  deps?: {
    getSession?: (requestHeaders: Headers) => Promise<{ user?: { id?: string } } | null>;
    findActor?: (userId: string) => Promise<AdminActor | null>;
  },
): Promise<AdminApiAuthResult> {
  const resolveSession =
    deps?.getSession ??
    ((requestHeaders: Headers) => auth.api.getSession({ headers: requestHeaders }));
  const resolveActor = deps?.findActor ?? getAuthoritativeUser;

  const session = await resolveSession(request.headers);
  if (!session?.user?.id) {
    return {
      ok: false,
      response: NextResponse.json(
        { message: messages.unauthenticatedMessage },
        { status: 401 },
      ),
    };
  }

  const actor = await resolveActor(session.user.id);
  if (!actor) {
    return {
      ok: false,
      response: NextResponse.json({ message: "Akun sesi tidak ditemukan." }, {
        status: 401,
      }),
    };
  }

  if (!allowedRoles.includes(actor.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { message: messages.forbiddenMessage },
        { status: 403 },
      ),
    };
  }

  return { ok: true, actor };
}

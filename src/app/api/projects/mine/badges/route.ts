import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import {
  createStudentGitBadge,
  getStudentBadges,
} from "@/lib/badges/service";

const STUDENT_BADGE_AUTH = {
  unauthenticatedMessage: "Masuk ke akun mahasiswa untuk mengelola GitBadge.",
  forbiddenMessage: "Pengelolaan GitBadge proyek hanya tersedia untuk mahasiswa.",
};

export async function GET(request: Request) {
  const authResult = await requireRoleApi(
    request,
    [UserRole.STUDENT],
    STUDENT_BADGE_AUTH,
  );
  if (!authResult.ok) return authResult.response;

  try {
    return NextResponse.json(await getStudentBadges(authResult.actor.id));
  } catch (error) {
    console.error("[GET /api/projects/mine/badges] Failed:", error);
    return NextResponse.json(
      { message: "Gagal memuat daftar GitBadge Anda." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const authResult = await requireRoleApi(
    request,
    [UserRole.STUDENT],
    STUDENT_BADGE_AUTH,
  );
  if (!authResult.ok) return authResult.response;

  let rawPayload: unknown;
  try {
    rawPayload = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Format JSON tidak valid." },
      { status: 400 },
    );
  }

  try {
    const result = await createStudentGitBadge(rawPayload, authResult.actor.id);
    if (!result.ok) {
      if (result.reason === "not-found") {
        return NextResponse.json({ message: result.message }, { status: 404 });
      }
      return NextResponse.json({ message: result.message }, { status: 400 });
    }

    return NextResponse.json({ badge: result.badge }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/projects/mine/badges] Failed:", error);
    return NextResponse.json(
      { message: "Gagal membuat GitBadge." },
      { status: 500 },
    );
  }
}

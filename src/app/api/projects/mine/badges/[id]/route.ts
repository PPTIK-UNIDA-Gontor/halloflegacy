import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { updateStudentGitBadge } from "@/lib/badges/service";

const STUDENT_BADGE_AUTH = {
  unauthenticatedMessage: "Masuk ke akun mahasiswa untuk mengelola GitBadge.",
  forbiddenMessage: "Pengelolaan GitBadge proyek hanya tersedia untuk mahasiswa.",
};

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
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

  const { id } = await context.params;
  try {
    const result = await updateStudentGitBadge(
      id,
      rawPayload,
      authResult.actor.id,
    );
    if (!result.ok) {
      if (result.reason === "not-found") {
        return NextResponse.json({ message: result.message }, { status: 404 });
      }
      if (result.reason === "forbidden") {
        return NextResponse.json({ message: result.message }, { status: 403 });
      }
      return NextResponse.json({ message: result.message }, { status: 400 });
    }

    return NextResponse.json({ badge: result.badge });
  } catch (error) {
    console.error("[PATCH /api/projects/mine/badges/[id]] Failed:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui GitBadge." },
      { status: 500 },
    );
  }
}

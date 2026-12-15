import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { createStudentProjectAchievement } from "@/lib/projects/server/achievements";
import { validateProjectAchievementInput } from "@/lib/projects/validation";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireRoleApi(request, [UserRole.STUDENT], {
    unauthenticatedMessage: "Masuk ke akun mahasiswa untuk mengajukan penghargaan.",
    forbiddenMessage: "Pengajuan penghargaan hanya tersedia untuk mahasiswa.",
  });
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

  const validation = validateProjectAchievementInput(rawPayload);
  if (!validation.ok) {
    return NextResponse.json(
      { message: validation.message },
      { status: 400 },
    );
  }

  const { id } = await context.params;
  try {
    const result = await createStudentProjectAchievement(
      authResult.actor,
      id,
      validation.data,
    );
    if (!result.ok) {
      return NextResponse.json(
        { message: result.message },
        { status: result.status },
      );
    }

    return NextResponse.json(
      {
        achievement: result.achievement,
        message: "Penghargaan diajukan dan menunggu verifikasi dosen.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(
      "[POST /api/projects/mine/[id]/achievements] Failed:",
      error,
    );
    return NextResponse.json(
      { message: "Gagal mengajukan penghargaan." },
      { status: 500 },
    );
  }
}

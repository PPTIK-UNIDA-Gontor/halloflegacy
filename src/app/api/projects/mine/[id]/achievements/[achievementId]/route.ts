import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import {
  deleteStudentProjectAchievement,
  updateStudentProjectAchievement,
} from "@/lib/projects/server/achievements";
import { validateProjectAchievementInput } from "@/lib/projects/validation";

type AchievementContext = {
  params: Promise<{ id: string; achievementId: string }>;
};

export async function PATCH(request: Request, context: AchievementContext) {
  const authResult = await requireRoleApi(request, [UserRole.STUDENT], {
    unauthenticatedMessage: "Masuk ke akun mahasiswa untuk memperbarui penghargaan.",
    forbiddenMessage: "Pembaruan penghargaan hanya tersedia untuk mahasiswa.",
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

  const { id, achievementId } = await context.params;
  try {
    const result = await updateStudentProjectAchievement(
      authResult.actor,
      id,
      achievementId,
      validation.data,
    );
    if (!result.ok) {
      return NextResponse.json(
        { message: result.message },
        { status: result.status },
      );
    }

    return NextResponse.json({
      achievement: result.achievement,
      message: "Penghargaan diperbarui dan menunggu verifikasi dosen.",
    });
  } catch (error) {
    console.error(
      "[PATCH /api/projects/mine/[id]/achievements/[achievementId]] Failed:",
      error,
    );
    return NextResponse.json(
      { message: "Gagal memperbarui penghargaan." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request, context: AchievementContext) {
  const authResult = await requireRoleApi(request, [UserRole.STUDENT], {
    unauthenticatedMessage: "Masuk ke akun mahasiswa untuk menghapus penghargaan.",
    forbiddenMessage: "Penghapusan penghargaan hanya tersedia untuk mahasiswa.",
  });
  if (!authResult.ok) return authResult.response;

  const { id, achievementId } = await context.params;
  try {
    const result = await deleteStudentProjectAchievement(
      authResult.actor,
      id,
      achievementId,
    );
    if (!result.ok) {
      return NextResponse.json(
        { message: result.message },
        { status: result.status },
      );
    }

    return NextResponse.json({
      message: "Penghargaan berhasil dihapus.",
    });
  } catch (error) {
    console.error(
      "[DELETE /api/projects/mine/[id]/achievements/[achievementId]] Failed:",
      error,
    );
    return NextResponse.json(
      { message: "Gagal menghapus penghargaan." },
      { status: 500 },
    );
  }
}

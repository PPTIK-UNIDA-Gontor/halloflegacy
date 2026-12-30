import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { mapPrismaMutationError } from "@/lib/database/prisma-errors";
import { validateLecturerAchievementReview } from "@/lib/lecturer/validation";
import { reviewProjectAchievement } from "@/lib/projects/server/achievements";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ achievementId: string }> },
) {
  const authResult = await requireRoleApi(request, [UserRole.LECTURER], {
    unauthenticatedMessage: "Masuk ke akun dosen untuk memverifikasi penghargaan.",
    forbiddenMessage: "Hanya dosen yang dapat memverifikasi penghargaan.",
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

  if (!rawPayload || typeof rawPayload !== "object" || Array.isArray(rawPayload)) {
    return NextResponse.json(
      { message: "Data keputusan penghargaan tidak valid." },
      { status: 400 },
    );
  }

  const validation = validateLecturerAchievementReview(
    rawPayload as Record<string, unknown>,
  );
  if (!validation.ok) {
    return NextResponse.json(
      { message: validation.message },
      { status: 400 },
    );
  }

  const { achievementId } = await context.params;
  try {
    const result = await reviewProjectAchievement(
      authResult.actor,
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
      achievementId,
      message: "Keputusan penghargaan berhasil disimpan.",
    });
  } catch (error) {
    console.error(
      "[PATCH /api/lecturer/achievements/[achievementId]] Failed:",
      error,
    );
    const mapped = mapPrismaMutationError(
      error,
      "Gagal menyimpan keputusan penghargaan.",
    );
    return NextResponse.json(
      { message: mapped.message },
      { status: mapped.status },
    );
  }
}

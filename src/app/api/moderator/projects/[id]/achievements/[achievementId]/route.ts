import { NextResponse } from "next/server";
import { requireRoleApi } from "@/lib/auth/server";
import { MODERATOR_ALLOWED_ROLES } from "@/lib/moderator/validation";
import { updateModeratorProjectAchievement } from "@/lib/projects/server/achievements";
import { validateProjectAchievementInput } from "@/lib/projects/validation";

type ModeratorAchievementContext = {
  params: Promise<{ id: string; achievementId: string }>;
};

export async function PATCH(
  request: Request,
  context: ModeratorAchievementContext,
) {
  const authResult = await requireRoleApi(request, MODERATOR_ALLOWED_ROLES, {
    unauthenticatedMessage:
      "Masuk untuk mengedit metadata penghargaan proyek.",
    forbiddenMessage:
      "Hanya moderator atau admin yang dapat mengedit metadata penghargaan proyek.",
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
    const result = await updateModeratorProjectAchievement(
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
      message: "Metadata penghargaan berhasil diperbarui.",
    });
  } catch (error) {
    console.error(
      "[PATCH /api/moderator/projects/[id]/achievements/[achievementId]] Failed:",
      error,
    );
    return NextResponse.json(
      { message: "Gagal menyimpan perubahan metadata penghargaan." },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { requireRoleApi } from "@/lib/auth/server";
import { mapPrismaMutationError } from "@/lib/database/prisma-errors";
import { updateModeratorProject } from "@/lib/moderator/service";
import { MODERATOR_ALLOWED_ROLES } from "@/lib/moderator/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireRoleApi(
    request,
    MODERATOR_ALLOWED_ROLES,
    {
      unauthenticatedMessage: "Masuk untuk mengedit metadata proyek.",
      forbiddenMessage: "Hanya moderator yang dapat mengedit metadata proyek.",
    },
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
  if (!rawPayload || typeof rawPayload !== "object" || Array.isArray(rawPayload)) {
    return NextResponse.json(
      { message: "Data perubahan proyek tidak valid." },
      { status: 400 },
    );
  }

  const { id } = await context.params;
  try {
    const result = await updateModeratorProject(
      id,
      rawPayload as Record<string, unknown>,
      authResult.actor,
    );
    if (!result.ok) {
      if (result.reason === "not-found") {
        return NextResponse.json(
          { message: "Proyek tidak ditemukan." },
          { status: 404 },
        );
      }
      return NextResponse.json(
        { message: result.message },
        { status: 400 },
      );
    }

    return NextResponse.json({ projectId: id });
  } catch (error) {
    console.error("[PATCH /api/moderator/projects/[id]] Failed:", error);
    const mapped = mapPrismaMutationError(
      error,
      "Gagal menyimpan perubahan metadata proyek.",
    );
    return NextResponse.json(
      { message: mapped.message },
      { status: mapped.status },
    );
  }
}

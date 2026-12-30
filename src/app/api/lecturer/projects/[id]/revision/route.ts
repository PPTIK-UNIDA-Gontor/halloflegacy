import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { mapPrismaMutationError } from "@/lib/database/prisma-errors";
import { validateLecturerPublishedRevisionReview } from "@/lib/lecturer/validation";
import { reviewPublishedProjectRevision } from "@/lib/projects/server/published-revision";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireRoleApi(request, [UserRole.LECTURER], {
    unauthenticatedMessage:
      "Masuk ke akun dosen untuk memutuskan perubahan proyek.",
    forbiddenMessage:
      "Hanya dosen yang dapat memutuskan perubahan proyek terbit.",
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

  if (
    !rawPayload ||
    typeof rawPayload !== "object" ||
    Array.isArray(rawPayload)
  ) {
    return NextResponse.json(
      { message: "Data keputusan perubahan proyek tidak valid." },
      { status: 400 },
    );
  }

  const validation = validateLecturerPublishedRevisionReview(
    rawPayload as Record<string, unknown>,
  );
  if (!validation.ok) {
    return NextResponse.json(
      { message: validation.message },
      { status: 400 },
    );
  }

  const { id } = await context.params;
  try {
    const result = await reviewPublishedProjectRevision(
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

    return NextResponse.json({
      projectId: id,
      message: "Keputusan perubahan proyek berhasil disimpan.",
    });
  } catch (error) {
    console.error(
      "[PATCH /api/lecturer/projects/[id]/revision] Failed:",
      error,
    );
    const mapped = mapPrismaMutationError(
      error,
      "Gagal menyimpan keputusan perubahan proyek.",
    );
    return NextResponse.json(
      { message: mapped.message },
      { status: mapped.status },
    );
  }
}

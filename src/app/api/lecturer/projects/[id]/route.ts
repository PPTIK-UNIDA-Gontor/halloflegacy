import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { mapPrismaMutationError } from "@/lib/database/prisma-errors";
import { reviewProject } from "@/lib/lecturer/service";
import { validateLecturerReview } from "@/lib/lecturer/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireRoleApi(request, [UserRole.LECTURER], {
    unauthenticatedMessage: "Masuk ke akun dosen untuk memverifikasi proyek.",
    forbiddenMessage: "Hanya dosen yang dapat memverifikasi proyek.",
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
      { message: "Data verifikasi tidak valid." },
      { status: 400 },
    );
  }

  const validation = validateLecturerReview(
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
    const result = await reviewProject(id, validation.data, authResult.actor);
    if (!result.ok) {
      if (result.reason === "not-found") {
        return NextResponse.json(
          { message: "Proyek tidak ditemukan." },
          { status: 404 },
        );
      }
      if (result.reason === "note-required") {
        return NextResponse.json(
          {
            message:
              "Catatan dosen wajib diisi saat membatalkan penerbitan atau meminta revisi.",
          },
          { status: 400 },
        );
      }
      if (result.reason === "pending-revision") {
        return NextResponse.json(
          {
            message:
              "Selesaikan pengajuan perubahan proyek terbit terlebih dahulu sebelum mengubah status publikasi.",
          },
          { status: 409 },
        );
      }
      return NextResponse.json(
        {
          message:
            result.fromStatus === "REVISION_REQUESTED"
              ? "Proyek sedang menunggu perbaikan pemilik proyek dan belum dapat diputuskan lagi."
              : "Transisi status ini tidak tersedia untuk status proyek saat ini. Muat ulang panel dosen lalu coba lagi.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json({ projectId: id });
  } catch (error) {
    console.error("[PATCH /api/lecturer/projects/[id]] Failed:", error);
    const mapped = mapPrismaMutationError(
      error,
      "Gagal menyimpan keputusan verifikasi.",
    );
    return NextResponse.json(
      { message: mapped.message },
      { status: mapped.status },
    );
  }
}

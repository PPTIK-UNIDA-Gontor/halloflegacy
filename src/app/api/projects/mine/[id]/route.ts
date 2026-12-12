import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { resubmitStudentProject } from "@/lib/projects/service";
import { validateProjectSubmission } from "@/lib/projects/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireRoleApi(request, [UserRole.STUDENT], {
    unauthenticatedMessage: "Masuk ke akun mahasiswa untuk mengirim revisi.",
    forbiddenMessage: "Pengiriman revisi hanya tersedia untuk mahasiswa.",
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
      { message: "Payload revisi proyek tidak valid." },
      { status: 400 },
    );
  }

  const validation = validateProjectSubmission(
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
    const result = await resubmitStudentProject(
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
      project: result.project,
      invitations: result.invitations,
      message: "Revisi berhasil dikirim dan menunggu verifikasi dosen.",
    });
  } catch (error) {
    console.error("[PATCH /api/projects/mine/[id]] Failed to resubmit project:", error);
    return NextResponse.json(
      { message: "Gagal mengirim revisi proyek." },
      { status: 500 },
    );
  }
}

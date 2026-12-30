import { NextResponse } from "next/server";
import { mapPrismaMutationError } from "@/lib/database/prisma-errors";
import { submitProject } from "@/lib/projects/service";
import { validateProjectSubmission } from "@/lib/projects/validation";

export async function POST(request: Request) {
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
      { message: "Payload proyek tidak valid." },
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

  try {
    const result = await submitProject(request, validation.data);
    if (!result.ok) {
      return NextResponse.json(
        { message: result.message },
        { status: result.status },
      );
    }

    return NextResponse.json(
      {
        project: result.project,
        invitations: result.invitations,
        message: "Proyek berhasil diajukan dan menunggu verifikasi dosen.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[POST /api/projects] Failed to submit project:", error);
    const mapped = mapPrismaMutationError(
      error,
      "Gagal menyimpan pengajuan proyek.",
    );
    return NextResponse.json(
      { message: mapped.message },
      { status: mapped.status },
    );
  }
}

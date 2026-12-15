import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAdminApi } from "@/lib/auth/server";
import { prisma } from "@/lib/database/prisma";
import { validateAcademicTerm } from "@/lib/admin/academic-terms/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireAdminApi(request);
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
      { message: "Payload term akademik tidak valid." },
      { status: 400 },
    );
  }

  const validation = validateAcademicTerm(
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
    const academicTerm = await prisma.academicTerm.update({
      where: { id },
      data: validation.data,
      include: { _count: { select: { projects: true } } },
    });
    return NextResponse.json({ academicTerm });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "Term dengan tahun, jenis, dan nomor semester tersebut sudah ada." },
        { status: 409 },
      );
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { message: "Term akademik tidak ditemukan." },
        { status: 404 },
      );
    }

    console.error("[PATCH /api/admin/academic-terms/[id]] Failed:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui term akademik." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  try {
    await prisma.academicTerm.delete({ where: { id } });
    return NextResponse.json({ deletedId: id });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { message: "Term akademik tidak ditemukan." },
        { status: 404 },
      );
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return NextResponse.json(
        {
          message:
            "Term tidak dapat dihapus karena sudah digunakan oleh proyek.",
        },
        { status: 409 },
      );
    }

    console.error("[DELETE /api/admin/academic-terms/[id]] Failed:", error);
    return NextResponse.json(
      { message: "Gagal menghapus term akademik." },
      { status: 500 },
    );
  }
}

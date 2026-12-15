import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAdminApi } from "@/lib/auth/server";
import { prisma } from "@/lib/database/prisma";
import { validateSupervisor } from "@/lib/admin/supervisors/validation";

const DUPLICATE_MESSAGE =
  "Supervisor dengan nama, NIDN, atau email tersebut sudah ada.";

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
      { message: "Payload supervisor tidak valid." },
      { status: 400 },
    );
  }

  const validation = validateSupervisor(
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
    const supervisor = await prisma.$transaction(async (tx) => {
      const updated = await tx.supervisor.update({
        where: { id },
        data: validation.data,
        include: { _count: { select: { projects: true } } },
      });

      if (updated.name !== undefined) {
        await tx.project.updateMany({
          where: { supervisorId: id },
          data: { supervisorName: updated.name },
        });
      }

      return updated;
    });
    return NextResponse.json({ supervisor });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json({ message: DUPLICATE_MESSAGE }, { status: 409 });
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { message: "Supervisor tidak ditemukan." },
        { status: 404 },
      );
    }

    console.error("[PATCH /api/admin/supervisors/[id]] Failed:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui supervisor." },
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
    await prisma.supervisor.delete({ where: { id } });
    return NextResponse.json({ deletedId: id });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { message: "Supervisor tidak ditemukan." },
        { status: 404 },
      );
    }

    console.error("[DELETE /api/admin/supervisors/[id]] Failed:", error);
    return NextResponse.json(
      { message: "Gagal menghapus supervisor." },
      { status: 500 },
    );
  }
}

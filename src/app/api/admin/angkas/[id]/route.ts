import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAdminApi } from "@/lib/auth/server";
import { prisma } from "@/lib/database/prisma";
import { parseAngkatanId } from "@/lib/admin/angkatan-validation";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { id: rawId } = await context.params;
  const id = parseAngkatanId(rawId);
  if (id === null) {
    return NextResponse.json(
      { message: "ID angkatan tidak valid." },
      { status: 400 },
    );
  }

  try {
    await prisma.angkatan.delete({ where: { id } });
    return NextResponse.json({ deletedId: id });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { message: "Angkatan tidak ditemukan." },
        { status: 404 },
      );
    }

    console.error("[DELETE /api/admin/angkas/[id]] Failed:", error);
    return NextResponse.json(
      { message: "Gagal menghapus angkatan." },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAdminApi } from "@/lib/auth/server";
import { prisma } from "@/lib/database/prisma";
import { validateAngkatanPayload } from "@/lib/admin/angkatan-validation";

const DUPLICATE_MESSAGE = "Angkatan tersebut sudah tersedia.";

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  try {
    const angkatas = await prisma.angkatan.findMany({
      orderBy: { id: "asc" },
      select: { id: true },
    });
    return NextResponse.json({ angkatas: angkatas.map((item) => item.id) });
  } catch (error) {
    console.error("[GET /api/admin/angkas] Failed to load:", error);
    return NextResponse.json(
      { message: "Gagal memuat daftar angkatan." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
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
  if (
    !rawPayload ||
    typeof rawPayload !== "object" ||
    Array.isArray(rawPayload)
  ) {
    return NextResponse.json(
      { message: "Payload angkatan tidak valid." },
      { status: 400 },
    );
  }

  const validation = validateAngkatanPayload(
    rawPayload as Record<string, unknown>,
  );
  if (!validation.ok) {
    return NextResponse.json(
      { message: validation.message },
      { status: 400 },
    );
  }

  try {
    const angkatan = await prisma.angkatan.create({
      data: validation.data,
      select: { id: true },
    });
    return NextResponse.json({ angkatan: angkatan.id }, { status: 201 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json({ message: DUPLICATE_MESSAGE }, { status: 409 });
    }

    console.error("[POST /api/admin/angkas] Failed to create:", error);
    return NextResponse.json(
      { message: "Gagal membuat angkatan." },
      { status: 500 },
    );
  }
}

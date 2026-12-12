import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAdminApi } from "@/lib/auth/server";
import { prisma } from "@/lib/database/prisma";
import { validateAcademicTerm } from "@/lib/admin/academic-term-validation";

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  try {
    const academicTerms = await prisma.academicTerm.findMany({
      orderBy: [{ startDate: "desc" }, { semesterNumber: "desc" }],
      include: { _count: { select: { projects: true } } },
    });
    return NextResponse.json({ academicTerms });
  } catch (error) {
    console.error("[GET /api/admin/academic-terms] Failed to load terms:", error);
    return NextResponse.json(
      { message: "Gagal memuat term akademik." },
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

  try {
    const academicTerm = await prisma.academicTerm.create({
      data: validation.data,
      include: { _count: { select: { projects: true } } },
    });
    return NextResponse.json({ academicTerm }, { status: 201 });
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

    console.error("[POST /api/admin/academic-terms] Failed to create term:", error);
    return NextResponse.json(
      { message: "Gagal membuat term akademik." },
      { status: 500 },
    );
  }
}

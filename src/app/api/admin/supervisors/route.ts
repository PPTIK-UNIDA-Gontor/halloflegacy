import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAdminApi } from "@/lib/auth/server";
import { prisma } from "@/lib/database/prisma";
import { validateSupervisor } from "@/lib/admin/supervisors/validation";

const DUPLICATE_MESSAGE =
  "Supervisor dengan nama, NIDN, atau email tersebut sudah ada.";

function isDuplicateError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  try {
    const supervisors = await prisma.supervisor.findMany({
      orderBy: [{ isActive: "desc" }, { name: "asc" }],
      include: { _count: { select: { projectSupervisors: true } } },
    });
    return NextResponse.json({ supervisors });
  } catch (error) {
    console.error("[GET /api/admin/supervisors] Failed to load:", error);
    return NextResponse.json(
      { message: "Gagal memuat daftar supervisor." },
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

  try {
    const supervisor = await prisma.supervisor.create({
      data: validation.data,
      include: { _count: { select: { projectSupervisors: true } } },
    });
    return NextResponse.json({ supervisor }, { status: 201 });
  } catch (error) {
    if (isDuplicateError(error)) {
      return NextResponse.json({ message: DUPLICATE_MESSAGE }, { status: 409 });
    }

    console.error("[POST /api/admin/supervisors] Failed to create:", error);
    return NextResponse.json(
      { message: "Gagal membuat supervisor." },
      { status: 500 },
    );
  }
}

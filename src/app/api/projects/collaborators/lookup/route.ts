import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { findStudentCollaboratorByEmail } from "@/lib/projects/service";

export async function POST(request: Request) {
  const authResult = await requireRoleApi(request, [UserRole.STUDENT], {
    unauthenticatedMessage: "Masuk ke akun mahasiswa untuk mencari collaborator.",
    forbiddenMessage: "Pencarian collaborator hanya tersedia untuk mahasiswa.",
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

  if (!rawPayload || typeof rawPayload !== "object" || Array.isArray(rawPayload)) {
    return NextResponse.json(
      { message: "Email collaborator tidak valid." },
      { status: 400 },
    );
  }

  const emailValue = (rawPayload as Record<string, unknown>).email;
  if (
    typeof emailValue !== "string" ||
    emailValue.trim().length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue.trim())
  ) {
    return NextResponse.json(
      { message: "Masukkan email akun mahasiswa yang valid." },
      { status: 400 },
    );
  }

  try {
    const collaborator = await findStudentCollaboratorByEmail(
      emailValue.trim().toLowerCase(),
      authResult.actor.id,
    );
    if (!collaborator) {
      return NextResponse.json(
        { message: "Akun mahasiswa dengan email tersebut tidak ditemukan." },
        { status: 404 },
      );
    }

    return NextResponse.json({ collaborator });
  } catch (error) {
    console.error(
      "[POST /api/projects/collaborators/lookup] Failed to find collaborator:",
      error,
    );
    return NextResponse.json(
      { message: "Gagal mencari akun collaborator." },
      { status: 500 },
    );
  }
}

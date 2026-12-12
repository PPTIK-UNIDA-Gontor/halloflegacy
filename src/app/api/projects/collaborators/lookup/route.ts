import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { searchStudentCollaborators } from "@/lib/projects/service";

export async function GET(request: Request) {
  const authResult = await requireRoleApi(request, [UserRole.STUDENT], {
    unauthenticatedMessage: "Masuk ke akun mahasiswa untuk mencari collaborator.",
    forbiddenMessage: "Pencarian collaborator hanya tersedia untuk mahasiswa.",
  });
  if (!authResult.ok) return authResult.response;

  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (query.length < 2 || query.length > 254) {
    return NextResponse.json(
      { message: "Masukkan minimal 2 karakter untuk mencari collaborator." },
      { status: 400 },
    );
  }

  try {
    const collaborators = await searchStudentCollaborators(
      query,
      authResult.actor.id,
    );
    return NextResponse.json({ collaborators });
  } catch (error) {
    console.error(
      "[GET /api/projects/collaborators/lookup] Failed to search collaborators:",
      error,
    );
    return NextResponse.json(
      { message: "Gagal mencari akun collaborator." },
      { status: 500 },
    );
  }
}

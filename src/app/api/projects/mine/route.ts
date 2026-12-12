import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { getStudentProjects } from "@/lib/projects/service";

export async function GET(request: Request) {
  const authResult = await requireRoleApi(request, [UserRole.STUDENT], {
    unauthenticatedMessage: "Masuk ke akun mahasiswa untuk melihat proyek.",
    forbiddenMessage: "Daftar proyek pribadi hanya tersedia untuk mahasiswa.",
  });
  if (!authResult.ok) return authResult.response;

  try {
    return NextResponse.json(await getStudentProjects(authResult.actor.id));
  } catch (error) {
    console.error("[GET /api/projects/mine] Failed to load student projects:", error);
    return NextResponse.json(
      { message: "Gagal memuat daftar proyek Anda." },
      { status: 500 },
    );
  }
}

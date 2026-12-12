import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { getLecturerProjects } from "@/lib/lecturer/service";

export async function GET(request: Request) {
  const authResult = await requireRoleApi(
    request,
    [UserRole.LECTURER],
    {
      unauthenticatedMessage: "Masuk ke akun dosen untuk memverifikasi proyek.",
      forbiddenMessage: "Panel verifikasi proyek hanya tersedia untuk dosen.",
    },
  );
  if (!authResult.ok) return authResult.response;

  try {
    return NextResponse.json(
      await getLecturerProjects(),
    );
  } catch (error) {
    console.error("[GET /api/lecturer/projects] Failed to load projects:", error);
    return NextResponse.json(
      { message: "Gagal memuat daftar proyek." },
      { status: 500 },
    );
  }
}

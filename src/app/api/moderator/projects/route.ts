import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { getModeratorProjects } from "@/lib/moderator/service";

export async function GET(request: Request) {
  const authResult = await requireRoleApi(
    request,
    [UserRole.MODERATOR, UserRole.ADMIN],
    {
      unauthenticatedMessage: "Masuk untuk membuka panel moderator.",
      forbiddenMessage: "Panel proyek hanya tersedia untuk moderator.",
    },
  );
  if (!authResult.ok) return authResult.response;

  try {
    return NextResponse.json(await getModeratorProjects());
  } catch (error) {
    console.error("[GET /api/moderator/projects] Failed to load projects:", error);
    return NextResponse.json(
      { message: "Gagal memuat daftar proyek untuk moderator." },
      { status: 500 },
    );
  }
}

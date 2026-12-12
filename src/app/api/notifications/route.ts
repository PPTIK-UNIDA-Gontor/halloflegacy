import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { getStudentNotifications } from "@/lib/notifications/service";

export async function GET(request: Request) {
  const authResult = await requireRoleApi(request, [UserRole.STUDENT], {
    unauthenticatedMessage: "Masuk ke akun mahasiswa untuk melihat notifikasi.",
    forbiddenMessage: "Notifikasi proyek hanya tersedia untuk mahasiswa.",
  });
  if (!authResult.ok) return authResult.response;

  try {
    return NextResponse.json(
      await getStudentNotifications(authResult.actor.id),
    );
  } catch (error) {
    console.error("[GET /api/notifications] Failed to load notifications:", error);
    return NextResponse.json(
      { message: "Gagal memuat notifikasi." },
      { status: 500 },
    );
  }
}

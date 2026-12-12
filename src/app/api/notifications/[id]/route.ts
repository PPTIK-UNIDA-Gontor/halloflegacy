import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { markStudentNotificationRead } from "@/lib/notifications/service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireRoleApi(request, [UserRole.STUDENT], {
    unauthenticatedMessage: "Masuk ke akun mahasiswa untuk memperbarui notifikasi.",
    forbiddenMessage: "Notifikasi proyek hanya tersedia untuk mahasiswa.",
  });
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  try {
    const updated = await markStudentNotificationRead(authResult.actor.id, id);
    if (!updated) {
      return NextResponse.json(
        { message: "Notifikasi tidak ditemukan." },
        { status: 404 },
      );
    }

    return NextResponse.json({ notificationId: id, read: true });
  } catch (error) {
    console.error("[PATCH /api/notifications/[id]] Failed:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui notifikasi." },
      { status: 500 },
    );
  }
}

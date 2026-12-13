import { NextResponse } from "next/server";
import { requireRoleApi } from "@/lib/auth/server";
import { deleteModeratorNomination } from "@/lib/moderator/nominations";
import { MODERATOR_ALLOWED_ROLES } from "@/lib/moderator/validation";

const AUTH_MESSAGES = {
  unauthenticatedMessage: "Masuk untuk menghapus penghargaan proyek.",
  forbiddenMessage: "Hanya moderator atau admin yang dapat menghapus penghargaan.",
};

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireRoleApi(
    request,
    MODERATOR_ALLOWED_ROLES,
    AUTH_MESSAGES,
  );
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  try {
    const result = await deleteModeratorNomination(id);
    if (!result.ok) {
      return NextResponse.json(
        { message: "Penghargaan tidak ditemukan." },
        { status: 404 },
      );
    }

    return NextResponse.json({ deletedId: id });
  } catch (error) {
    console.error("[DELETE /api/moderator/nominations/[id]] Failed:", error);
    return NextResponse.json(
      { message: "Gagal menghapus penghargaan kurasi." },
      { status: 500 },
    );
  }
}

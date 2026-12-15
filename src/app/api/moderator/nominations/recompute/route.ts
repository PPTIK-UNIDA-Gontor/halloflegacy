import { NextResponse } from "next/server";
import { requireRoleApi } from "@/lib/auth/server";
import { recomputeModeratorNominations } from "@/lib/moderator/nominations";
import { MODERATOR_ALLOWED_ROLES } from "@/lib/moderator/validation";

const AUTH_MESSAGES = {
  unauthenticatedMessage: "Masuk untuk menghitung ulang nominasi proyek.",
  forbiddenMessage:
    "Hanya moderator atau admin yang dapat menghitung ulang nominasi.",
};

export async function POST(request: Request) {
  const authResult = await requireRoleApi(
    request,
    MODERATOR_ALLOWED_ROLES,
    AUTH_MESSAGES,
  );
  if (!authResult.ok) return authResult.response;

  try {
    const result = await recomputeModeratorNominations();
    return NextResponse.json({
      recomputed: result.count,
      message: "Nominasi sistem berhasil dihitung ulang dari penilaian pengguna.",
    });
  } catch (error) {
    console.error("[POST /api/moderator/nominations/recompute] Failed:", error);
    return NextResponse.json(
      { message: "Gagal menghitung ulang nominasi." },
      { status: 500 },
    );
  }
}

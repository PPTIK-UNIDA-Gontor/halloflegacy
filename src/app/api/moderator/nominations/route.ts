import { NextResponse } from "next/server";
import { requireRoleApi } from "@/lib/auth/server";
import { getModeratorNominations } from "@/lib/moderator/nominations";
import { MODERATOR_ALLOWED_ROLES } from "@/lib/moderator/validation";

const AUTH_MESSAGES = {
  unauthenticatedMessage: "Masuk untuk melihat nominasi proyek.",
  forbiddenMessage: "Hanya moderator atau admin yang dapat melihat nominasi.",
};

export async function GET(request: Request) {
  const authResult = await requireRoleApi(
    request,
    MODERATOR_ALLOWED_ROLES,
    AUTH_MESSAGES,
  );
  if (!authResult.ok) return authResult.response;

  try {
    const nominations = await getModeratorNominations();
    return NextResponse.json({ nominations });
  } catch (error) {
    console.error("[GET /api/moderator/nominations] Failed:", error);
    return NextResponse.json(
      { message: "Gagal memuat daftar nominasi." },
      { status: 500 },
    );
  }
}

/**
 * Pembuatan nominasi manual oleh moderator ditutup: nominasi dihasilkan
 * sistem dari penilaian pengguna (ProjectAssessment) dan vote tervalidasi.
 */
export async function POST() {
  return NextResponse.json(
    {
      message:
        "Nominasi tidak lagi dipilih manual oleh moderator. Nominasi dihasilkan otomatis dari penilaian pengguna dan vote tervalidasi.",
    },
    { status: 410 },
  );
}

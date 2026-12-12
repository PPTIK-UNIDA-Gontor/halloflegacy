import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { acceptProjectInvitation } from "@/lib/projects/service";

export async function POST(request: Request) {
  const authResult = await requireRoleApi(request, [UserRole.STUDENT], {
    unauthenticatedMessage: "Masuk ke akun mahasiswa untuk menerima undangan.",
    forbiddenMessage: "Undangan proyek hanya dapat diterima oleh mahasiswa.",
  });
  if (!authResult.ok) return authResult.response;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Format JSON tidak valid." },
      { status: 400 },
    );
  }

  const token =
    payload &&
    typeof payload === "object" &&
    !Array.isArray(payload) &&
    "token" in payload &&
    typeof payload.token === "string"
      ? payload.token.trim()
      : "";
  if (!/^[A-Za-z0-9_-]{40,64}$/.test(token)) {
    return NextResponse.json(
      { message: "Tautan undangan tidak valid." },
      { status: 400 },
    );
  }

  try {
    const result = await acceptProjectInvitation(authResult.actor, token);
    if (!result.ok) {
      return NextResponse.json(
        { message: result.message },
        { status: result.status },
      );
    }

    return NextResponse.json({
      message: "Undangan diterima. Anda sekarang terdaftar sebagai collaborator.",
    });
  } catch (error) {
    console.error(
      "[POST /api/projects/invitations/accept] Failed to accept invitation:",
      error,
    );
    return NextResponse.json(
      { message: "Gagal memproses undangan proyek." },
      { status: 500 },
    );
  }
}

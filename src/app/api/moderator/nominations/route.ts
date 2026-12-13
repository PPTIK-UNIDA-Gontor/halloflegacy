import { NextResponse } from "next/server";
import { requireRoleApi } from "@/lib/auth/server";
import {
  createModeratorNomination,
  getModeratorNominations,
} from "@/lib/moderator/nominations";
import { MODERATOR_ALLOWED_ROLES } from "@/lib/moderator/validation";

const AUTH_MESSAGES = {
  unauthenticatedMessage: "Masuk untuk mengelola penghargaan proyek.",
  forbiddenMessage: "Hanya moderator atau admin yang dapat mengelola penghargaan.",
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
      { message: "Gagal memuat daftar penghargaan kurasi." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const authResult = await requireRoleApi(
    request,
    MODERATOR_ALLOWED_ROLES,
    AUTH_MESSAGES,
  );
  if (!authResult.ok) return authResult.response;

  let rawPayload: unknown;
  try {
    rawPayload = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Format JSON tidak valid." },
      { status: 400 },
    );
  }

  try {
    const result = await createModeratorNomination(rawPayload, authResult.actor);
    if (!result.ok) {
      if (result.reason === "not-found") {
        return NextResponse.json({ message: result.message }, { status: 404 });
      }
      return NextResponse.json({ message: result.message }, { status: 400 });
    }

    return NextResponse.json(
      { nomination: result.nomination },
      { status: 201 },
    );
  } catch (error) {
    console.error("[POST /api/moderator/nominations] Failed:", error);
    return NextResponse.json(
      { message: "Gagal menyimpan penghargaan kurasi." },
      { status: 500 },
    );
  }
}

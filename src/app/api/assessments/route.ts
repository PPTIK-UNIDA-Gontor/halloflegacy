import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import {
  getAuthoritativeUser,
  getServerSessionFromHeaders,
  requireRoleApi,
} from "@/lib/auth/server";
import {
  getProjectAssessmentSummary,
  submitProjectAssessment,
} from "@/lib/assessments/service";

export async function GET(request: Request) {
  const projectId = new URL(request.url).searchParams.get("projectId")?.trim();
  if (!projectId) {
    return NextResponse.json(
      { message: "Parameter projectId wajib disertakan." },
      { status: 400 },
    );
  }

  let userId: string | null = null;
  let userRole: UserRole | null = null;
  try {
    const session = await getServerSessionFromHeaders(request.headers);
    if (session?.user?.id) {
      const actor = await getAuthoritativeUser(session.user.id);
      userId = actor?.id ?? null;
      userRole = actor?.role ?? null;
    }
  } catch {
    userId = null;
    userRole = null;
  }

  const isModeratorOrAdmin = userRole === UserRole.MODERATOR || userRole === UserRole.ADMIN;

  try {
    const summary = await getProjectAssessmentSummary(projectId, userId, isModeratorOrAdmin);
    if (!summary) {
      return NextResponse.json(
        { message: "Proyek terbit tidak ditemukan." },
        { status: 404 },
      );
    }
    return NextResponse.json({ summary });
  } catch (error) {
    console.error("[GET /api/assessments] Failed:", error);
    return NextResponse.json(
      { message: "Gagal memuat ringkasan penilaian proyek." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const authResult = await requireRoleApi(
    request,
    [
      UserRole.STUDENT,
      UserRole.LECTURER,
      UserRole.MODERATOR,
      UserRole.ADMIN,
    ],
    {
      unauthenticatedMessage:
        "Masuk terlebih dahulu untuk menilai proyek.",
      forbiddenMessage: "Akun ini tidak memiliki izin menilai proyek.",
    },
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
    const result = await submitProjectAssessment({
      rawInput: rawPayload,
      userId: authResult.actor.id,
    });
    if (!result.ok) {
      const status =
        result.reason === "not-found"
          ? 404
          : result.reason === "forbidden"
            ? 403
            : 400;
      return NextResponse.json({ message: result.message }, { status });
    }

    return NextResponse.json(
      { summary: result.summary, nominations: result.nominations },
      { status: 201 },
    );
  } catch (error) {
    console.error("[POST /api/assessments] Failed:", error);
    return NextResponse.json(
      { message: "Gagal menyimpan penilaian proyek." },
      { status: 500 },
    );
  }
}

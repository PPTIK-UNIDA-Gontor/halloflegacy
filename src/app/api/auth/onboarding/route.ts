import { NextResponse } from "next/server";
import { getServerSessionFromHeaders } from "@/lib/auth/server";
import { validateOnboardingPatch } from "@/lib/auth/onboarding";
import { prisma } from "@/lib/database/prisma";

export async function PATCH(request: Request) {
  const session = await getServerSessionFromHeaders(request.headers);
  if (!session?.user?.id) {
    return NextResponse.json(
      { message: "Masuk terlebih dahulu untuk melengkapi profil." },
      { status: 401 },
    );
  }

  let rawPayload: unknown;
  try {
    rawPayload = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Format JSON tidak valid." },
      { status: 400 },
    );
  }

  const validation = validateOnboardingPatch(rawPayload);
  if (!validation.ok) {
    return NextResponse.json(
      { message: validation.message },
      { status: 400 },
    );
  }

  const { data } = validation;

  try {
    if (data.angkatan !== undefined) {
      const angkatanRecord = await prisma.angkatan.findUnique({
        where: { id: data.angkatan },
        select: { id: true },
      });
      if (!angkatanRecord) {
        return NextResponse.json(
          { message: "Angkatan yang dipilih tidak tersedia." },
          { status: 400 },
        );
      }
    }

    if (data.nimOrNidn) {
      const existing = await prisma.user.findFirst({
        where: {
          nimOrNidn: data.nimOrNidn,
          id: { not: session.user.id },
        },
        select: { id: true },
      });
      if (existing) {
        return NextResponse.json(
          { message: "NIM / NIDN sudah terdaftar pada akun lain." },
          { status: 409 },
        );
      }
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(data.angkatan !== undefined ? { angkatan: data.angkatan } : {}),
        ...(data.nimOrNidn !== undefined ? { nimOrNidn: data.nimOrNidn } : {}),
        ...(data.githubUsername !== undefined
          ? { githubUsername: data.githubUsername }
          : {}),
      },
      select: {
        id: true,
        angkatan: true,
        nimOrNidn: true,
        githubUsername: true,
      },
    });

    return NextResponse.json({ user });
  } catch (error) {
    console.error("[PATCH /api/auth/onboarding] Failed:", error);
    return NextResponse.json(
      { message: "Gagal menyimpan data profil." },
      { status: 500 },
    );
  }
}

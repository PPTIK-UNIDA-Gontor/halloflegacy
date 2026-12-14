import { NextResponse } from "next/server";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/database/prisma";

type RegisterPayload = {
  name?: unknown;
  email?: unknown;
  password?: unknown;
  nimOrNidn?: unknown;
  angkatan?: unknown;
  githubUsername?: unknown;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseAngkatan(value: unknown): number | undefined | null {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }
  const parsed = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isInteger(parsed) || parsed < 1990 || parsed > 2100) {
    return null;
  }
  return parsed;
}

export async function POST(request: Request) {
  let payload: RegisterPayload;
  try {
    payload = (await request.json()) as RegisterPayload;
  } catch {
    return NextResponse.json(
      { message: "Format JSON tidak valid." },
      { status: 400 },
    );
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const password = typeof payload.password === "string" ? payload.password : "";
  const nimOrNidn =
    typeof payload.nimOrNidn === "string" ? payload.nimOrNidn.trim() : "";
  const githubUsername =
    typeof payload.githubUsername === "string"
      ? payload.githubUsername.trim().replace(/^@+/, "")
      : "";
  const angkatan = parseAngkatan(payload.angkatan);

  if (name.length < 2) {
    return NextResponse.json(
      { message: "Nama lengkap minimal 2 karakter." },
      { status: 400 },
    );
  }

  if (!email || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { message: "Alamat email tidak valid." },
      { status: 400 },
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { message: "Kata sandi minimal 8 karakter." },
      { status: 400 },
    );
  }

  if (angkatan === undefined) {
    return NextResponse.json(
      { message: "Angkatan wajib dipilih." },
      { status: 400 },
    );
  }

  if (angkatan === null) {
    return NextResponse.json(
      { message: "Angkatan harus berupa tahun yang valid (1990-2100)." },
      { status: 400 },
    );
  }

  const angkatanRecord = await prisma.angkatan.findUnique({
    where: { id: angkatan },
    select: { id: true },
  });
  if (!angkatanRecord) {
    return NextResponse.json(
      { message: "Angkatan yang dipilih tidak tersedia." },
      { status: 400 },
    );
  }

  try {
    return await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        ...(nimOrNidn ? { nimOrNidn } : {}),
        angkatan,
        ...(githubUsername ? { githubUsername } : {}),
      },
      headers: request.headers,
      asResponse: true,
    });
  } catch (error) {
    if (error instanceof APIError) {
      return NextResponse.json(
        {
          message: error.body?.message ?? error.message,
          code: error.body?.code,
        },
        { status: error.statusCode || 400 },
      );
    }

    console.error("[POST /api/auth/register] Unexpected error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server saat pendaftaran." },
      { status: 500 },
    );
  }
}

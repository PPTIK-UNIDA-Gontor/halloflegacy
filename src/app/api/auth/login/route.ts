import { NextResponse } from "next/server";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth/config";

type LoginPayload = {
  email?: unknown;
  password?: unknown;
  rememberMe?: unknown;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let payload: LoginPayload;
  try {
    payload = (await request.json()) as LoginPayload;
  } catch {
    return NextResponse.json(
      { message: "Format JSON tidak valid." },
      { status: 400 },
    );
  }

  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const password = typeof payload.password === "string" ? payload.password : "";
  const rememberMe =
    typeof payload.rememberMe === "boolean" ? payload.rememberMe : true;

  if (!email || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { message: "Alamat email tidak valid." },
      { status: 400 },
    );
  }

  if (!password) {
    return NextResponse.json(
      { message: "Kata sandi wajib diisi." },
      { status: 400 },
    );
  }

  try {
    return await auth.api.signInEmail({
      body: {
        email,
        password,
        rememberMe,
      },
      headers: request.headers,
      asResponse: true,
    });
  } catch (error) {
    if (error instanceof APIError) {
      return NextResponse.json(
        {
          message:
            error.statusCode === 401
              ? "Email atau kata sandi tidak sesuai."
              : (error.body?.message ?? error.message),
          code: error.body?.code,
        },
        { status: error.statusCode || 401 },
      );
    }

    console.error("[POST /api/auth/login] Unexpected error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server saat proses masuk." },
      { status: 500 },
    );
  }
}

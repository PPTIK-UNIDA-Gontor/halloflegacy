import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { submitProject } from "@/lib/projects/service";
import { validateProjectSubmission } from "@/lib/projects/validation";

function mapSubmitProjectError(error: unknown): {
  status: number;
  message: string;
} {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2000") {
      const column =
        typeof error.meta?.column_name === "string"
          ? error.meta.column_name
          : null;
      return {
        status: 400,
        message: column
          ? `Teks pada kolom "${column}" terlalu panjang untuk batas database saat ini (maksimal 191 karakter). Persingkat teks lalu coba lagi.`
          : "Salah satu kolom teks terlalu panjang untuk batas database saat ini (maksimal 191 karakter). Persingkat deskripsi atau URL lalu coba lagi.",
      };
    }

    if (error.code === "P2002") {
      return {
        status: 409,
        message:
          "Data proyek yang serupa sudah tercatat di database (duplikat). Coba ubah judul proyek atau muat ulang halaman.",
      };
    }

    if (error.code === "P2003") {
      return {
        status: 400,
        message:
          "Referensi data (term akademik, supervisor, kolaborator, atau tech stack) tidak ditemukan. Muat ulang halaman lalu coba lagi.",
      };
    }

    return {
      status: 500,
      message: `Gagal menyimpan pengajuan proyek (kode database: ${error.code}).`,
    };
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return {
      status: 400,
      message: "Format data pengajuan proyek tidak sesuai dengan skema database.",
    };
  }

  return {
    status: 500,
    message: "Gagal menyimpan pengajuan proyek.",
  };
}

export async function POST(request: Request) {
  let rawPayload: unknown;
  try {
    rawPayload = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Format JSON tidak valid." },
      { status: 400 },
    );
  }

  if (!rawPayload || typeof rawPayload !== "object" || Array.isArray(rawPayload)) {
    return NextResponse.json(
      { message: "Payload proyek tidak valid." },
      { status: 400 },
    );
  }

  const validation = validateProjectSubmission(
    rawPayload as Record<string, unknown>,
  );
  if (!validation.ok) {
    return NextResponse.json(
      { message: validation.message },
      { status: 400 },
    );
  }

  try {
    const result = await submitProject(request, validation.data);
    if (!result.ok) {
      return NextResponse.json(
        { message: result.message },
        { status: result.status },
      );
    }

    return NextResponse.json(
      {
        project: result.project,
        invitations: result.invitations,
        message: "Proyek berhasil diajukan dan menunggu verifikasi dosen.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[POST /api/projects] Failed to submit project:", error);
    const mapped = mapSubmitProjectError(error);
    return NextResponse.json(
      { message: mapped.message },
      { status: mapped.status },
    );
  }
}

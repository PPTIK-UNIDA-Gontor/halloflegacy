import { Prisma } from "@prisma/client";

export function mapPrismaMutationError(
  error: unknown,
  fallbackMessage: string,
): { status: number; message: string } {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2000") {
      const column =
        typeof error.meta?.column_name === "string"
          ? error.meta.column_name
          : null;
      return {
        status: 400,
        message: column
          ? `Teks pada kolom "${column}" terlalu panjang untuk batas database. Persingkat teks lalu coba lagi.`
          : "Salah satu kolom teks terlalu panjang untuk batas database. Persingkat catatan atau teks lalu coba lagi.",
      };
    }

    if (error.code === "P2002") {
      return {
        status: 409,
        message:
          "Data yang serupa sudah tercatat di database (duplikat). Muat ulang halaman lalu coba lagi.",
      };
    }

    if (error.code === "P2003") {
      return {
        status: 400,
        message:
          "Referensi data terkait tidak ditemukan di database. Muat ulang halaman lalu coba lagi.",
      };
    }

    if (error.code === "P2028") {
      return {
        status: 500,
        message:
          "Transaksi database melewati batas waktu. Silakan coba lagi beberapa saat.",
      };
    }

    if (error.code === "EPIPE" || error.code === "ECONNRESET") {
      return {
        status: 503,
        message:
          "Koneksi ke database terputus sementara. Silakan coba lagi.",
      };
    }

    if (error.code === "P2039") {
      const driverError = error.meta?.driverAdapterError as
        | { cause?: { originalCode?: unknown; originalMessage?: unknown } }
        | undefined;
      const originalCode =
        typeof driverError?.cause?.originalCode === "string" ||
        typeof driverError?.cause?.originalCode === "number"
          ? String(driverError.cause.originalCode)
          : null;
      const originalMessage =
        typeof driverError?.cause?.originalMessage === "string"
          ? driverError.cause.originalMessage.slice(0, 240)
          : null;
      if (originalCode === "45009") {
        return {
          status: 503,
          message:
            "Koneksi ke database sempat tertutup (45009). Silakan coba lagi.",
        };
      }
      const detail = [
        originalCode ? `errno ${originalCode}` : null,
        originalMessage,
      ]
        .filter(Boolean)
        .join(": ");
      return {
        status: 500,
        message: detail
          ? `${fallbackMessage} (P2039 — ${detail})`
          : `${fallbackMessage} (kode database: P2039).`,
      };
    }

    return {
      status: 500,
      message: `${fallbackMessage} (kode database: ${error.code}).`,
    };
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return {
      status: 400,
      message: "Format data tidak sesuai dengan skema database.",
    };
  }

  return {
    status: 500,
    message: fallbackMessage,
  };
}

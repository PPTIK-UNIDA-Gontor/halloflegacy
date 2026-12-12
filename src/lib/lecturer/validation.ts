import { RepoAccess } from "@prisma/client";

type ReviewPublicationStatus = "PUBLISHED" | "ARCHIVED" | "UNAVAILABLE";

export type LecturerReviewInput = {
  publicationStatus: ReviewPublicationStatus;
  repoAccess: RepoAccess;
  accessReason: string | null;
  isRepoArchived: boolean;
};

export type LecturerReviewValidation =
  | { ok: true; data: LecturerReviewInput }
  | { ok: false; message: string };

function isValueIn<T extends string>(
  value: unknown,
  values: readonly T[],
): value is T {
  return values.some((candidate) => candidate === value);
}

export function validateLecturerReview(
  raw: Record<string, unknown>,
): LecturerReviewValidation {
  const allowedStatuses = [
    "PUBLISHED",
    "ARCHIVED",
    "UNAVAILABLE",
  ] as const;
  if (!isValueIn(raw.publicationStatus, allowedStatuses)) {
    return { ok: false, message: "Status verifikasi tidak valid." };
  }
  if (!isValueIn(raw.repoAccess, Object.values(RepoAccess))) {
    return { ok: false, message: "Status akses repositori tidak valid." };
  }
  if (typeof raw.isRepoArchived !== "boolean") {
    return { ok: false, message: "Status arsip repositori tidak valid." };
  }

  const accessReason =
    raw.accessReason === undefined || raw.accessReason === null
      ? ""
      : typeof raw.accessReason === "string"
        ? raw.accessReason.trim()
        : null;
  if (accessReason === null || accessReason.length > 500) {
    return {
      ok: false,
      message: "Alasan pembatasan akses maksimal 500 karakter.",
    };
  }

  return {
    ok: true,
    data: {
      publicationStatus: raw.publicationStatus,
      repoAccess: raw.repoAccess,
      accessReason: accessReason || null,
      isRepoArchived: raw.isRepoArchived,
    },
  };
}

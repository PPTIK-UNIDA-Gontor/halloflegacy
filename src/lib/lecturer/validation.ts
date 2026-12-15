import { PublicationStatus, RepoAccess } from "@prisma/client";

type ReviewPublicationStatus =
  | "REVISION_REQUESTED"
  | "PUBLISHED"
  | "ARCHIVED"
  | "UNAVAILABLE";

/**
 * Transisi status yang boleh dilakukan dosen. Selain dari PENDING_REVIEW,
 * dosen juga dapat membatalkan penerbitan proyek PUBLISHED (menjadi
 * REVISION_REQUESTED/ARCHIVED/UNAVAILABLE) dan menerbitkan kembali proyek
 * ARCHIVED/UNAVAILABLE. REVISION_REQUESTED menunggu edit pemilik proyek.
 */
export const LECTURER_TRANSITIONS: Record<
  PublicationStatus,
  ReadonlyArray<ReviewPublicationStatus>
> = {
  DRAFT: [],
  PENDING_REVIEW: ["REVISION_REQUESTED", "PUBLISHED", "ARCHIVED", "UNAVAILABLE"],
  REVISION_REQUESTED: [],
  PUBLISHED: ["REVISION_REQUESTED", "ARCHIVED", "UNAVAILABLE"],
  ARCHIVED: ["PUBLISHED", "UNAVAILABLE"],
  UNAVAILABLE: ["PUBLISHED", "ARCHIVED"],
};

export function canLecturerTransition(
  fromStatus: PublicationStatus,
  toStatus: ReviewPublicationStatus,
): boolean {
  return LECTURER_TRANSITIONS[fromStatus].includes(toStatus);
}

/** Catatan wajib: permintaan revisi (selalu) dan pembatalan proyek terbit. */
export function lecturerActionRequiresNote(
  fromStatus: PublicationStatus,
  toStatus: ReviewPublicationStatus,
): boolean {
  if (toStatus === "REVISION_REQUESTED") return true;
  return (
    fromStatus === PublicationStatus.PUBLISHED &&
    (toStatus === "ARCHIVED" || toStatus === "UNAVAILABLE")
  );
}

export type LecturerReviewInput = {
  publicationStatus: ReviewPublicationStatus;
  repoAccess: RepoAccess;
  accessReason: string | null;
  isRepoArchived: boolean;
  reviewNote: string | null;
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
    "REVISION_REQUESTED",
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

  const reviewNote =
    raw.reviewNote === undefined || raw.reviewNote === null
      ? ""
      : typeof raw.reviewNote === "string"
        ? raw.reviewNote.trim()
        : null;
  if (
    reviewNote === null ||
    reviewNote.length > 2000 ||
    (raw.publicationStatus === "REVISION_REQUESTED" && !reviewNote)
  ) {
    return {
      ok: false,
      message:
        raw.publicationStatus === "REVISION_REQUESTED"
          ? "Catatan revisi wajib diisi dan maksimal 2000 karakter."
          : "Catatan dosen maksimal 2000 karakter.",
    };
  }

  return {
    ok: true,
    data: {
      publicationStatus: raw.publicationStatus,
      repoAccess: raw.repoAccess,
      accessReason: accessReason || null,
      isRepoArchived: raw.isRepoArchived,
      reviewNote: reviewNote || null,
    },
  };
}

export type LecturerAchievementDecision =
  | "VERIFIED"
  | "REVISION_REQUESTED"
  | "REJECTED";

export type LecturerAchievementReviewInput = {
  decision: LecturerAchievementDecision;
  note: string | null;
};

export type LecturerAchievementReviewValidation =
  | { ok: true; data: LecturerAchievementReviewInput }
  | { ok: false; message: string };

export function validateLecturerAchievementReview(
  raw: Record<string, unknown>,
): LecturerAchievementReviewValidation {
  if (
    !isValueIn(raw.decision, [
      "VERIFIED",
      "REVISION_REQUESTED",
      "REJECTED",
    ] as const)
  ) {
    return { ok: false, message: "Keputusan penghargaan tidak valid." };
  }

  const note =
    raw.note === undefined || raw.note === null
      ? ""
      : typeof raw.note === "string"
        ? raw.note.trim()
        : null;

  if (
    note === null ||
    note.length > 2000 ||
    (raw.decision !== "VERIFIED" && !note)
  ) {
    return {
      ok: false,
      message:
        raw.decision === "VERIFIED"
          ? "Catatan dosen maksimal 2000 karakter."
          : "Catatan wajib diisi saat menolak atau meminta revisi penghargaan.",
    };
  }

  return {
    ok: true,
    data: {
      decision: raw.decision,
      note: note || null,
    },
  };
}

export type LecturerPublishedRevisionDecision =
  | "APPLIED"
  | "REVISION_REQUESTED"
  | "REJECTED";

export type LecturerPublishedRevisionReviewInput = {
  decision: LecturerPublishedRevisionDecision;
  note: string | null;
};

export type LecturerPublishedRevisionReviewValidation =
  | { ok: true; data: LecturerPublishedRevisionReviewInput }
  | { ok: false; message: string };

export function validateLecturerPublishedRevisionReview(
  raw: Record<string, unknown>,
): LecturerPublishedRevisionReviewValidation {
  if (
    !isValueIn(raw.decision, [
      "APPLIED",
      "REVISION_REQUESTED",
      "REJECTED",
    ] as const)
  ) {
    return { ok: false, message: "Keputusan perubahan proyek tidak valid." };
  }

  const note =
    raw.note === undefined || raw.note === null
      ? ""
      : typeof raw.note === "string"
        ? raw.note.trim()
        : null;

  if (
    note === null ||
    note.length > 2000 ||
    (raw.decision !== "APPLIED" && !note)
  ) {
    return {
      ok: false,
      message:
        raw.decision === "APPLIED"
          ? "Catatan dosen maksimal 2000 karakter."
          : "Catatan wajib diisi saat menolak atau meminta revisi perubahan proyek.",
    };
  }

  return {
    ok: true,
    data: {
      decision: raw.decision,
      note: note || null,
    },
  };
}

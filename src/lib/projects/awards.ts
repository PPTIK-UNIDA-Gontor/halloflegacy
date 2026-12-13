import { AwardType, PublicationStatus } from "@prisma/client";

export const CURATED_AWARD_TYPES = [
  AwardType.MOST_COMPLEX_ARCH,
  AwardType.BEST_UI_UX,
  AwardType.MOST_FORKED_IMPACT,
  AwardType.PRODUCTION_READY,
  AwardType.THE_PIONEER,
] as const;

export const ALL_AWARD_TYPES = [
  ...CURATED_AWARD_TYPES,
  AwardType.PEOPLES_CHOICE,
] as const;

export type CuratedAwardType = (typeof CURATED_AWARD_TYPES)[number];

export const CURATED_AWARD_META: Record<
  CuratedAwardType,
  { label: string; description: string }
> = {
  MOST_COMPLEX_ARCH: {
    label: "Most Complex Architecture",
    description: "Arsitektur sistem paling matang dan terstruktur.",
  },
  BEST_UI_UX: {
    label: "Best UI / UX",
    description: "Pengalaman pengguna dan antarmuka terbaik.",
  },
  MOST_FORKED_IMPACT: {
    label: "Most Forked Impact",
    description: "Dampak adopsi, kelanjutan, atau turunan karya tertinggi.",
  },
  PRODUCTION_READY: {
    label: "Production Ready",
    description: "Kesiapan implementasi dan keandalan operasional terbaik.",
  },
  THE_PIONEER: {
    label: "The Pioneer",
    description: "Pelopor ide, pendekatan, atau domain baru di prodi.",
  },
};

export const ALL_AWARD_META: Record<
  AwardType,
  { label: string; description: string }
> = {
  ...CURATED_AWARD_META,
  PEOPLES_CHOICE: {
    label: "The People's Choice",
    description: "Penghargaan pilihan publik berdasarkan vote tervalidasi.",
  },
};

export const MAX_PERIOD_LABEL_LENGTH = 80;
export const MAX_AWARD_NOTES_LENGTH = 500;

export function isCuratedAwardType(value: unknown): value is CuratedAwardType {
  return CURATED_AWARD_TYPES.some((type) => type === value);
}

export function isValidAwardType(value: unknown): value is AwardType {
  return ALL_AWARD_TYPES.some((type) => type === value);
}

export function getAwardLabel(
  awardType: AwardType,
  hasVerifiedVotes = true,
): string | null {
  if (awardType === AwardType.PEOPLES_CHOICE && !hasVerifiedVotes) {
    return null;
  }
  return ALL_AWARD_META[awardType]?.label ?? null;
}

export function getCuratedAwardLabel(awardType: AwardType): string | null {
  if (!isCuratedAwardType(awardType)) {
    return null;
  }
  return CURATED_AWARD_META[awardType].label;
}

export function normalizePeriodLabel(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim().replace(/\s+/g, " ");
  return trimmed ? trimmed : null;
}

export function isSameAwardPeriod(
  left: string | null | undefined,
  right: string | null | undefined,
): boolean {
  const normalizedLeft = (normalizePeriodLabel(left) ?? "").toLowerCase();
  const normalizedRight = (normalizePeriodLabel(right) ?? "").toLowerCase();
  return normalizedLeft === normalizedRight;
}

export type ValidatedNominationInput = {
  projectId: string;
  awardType: AwardType;
  periodLabel: string | null;
  notes: string | null;
};

export type NominationInputValidationResult =
  | { ok: true; data: ValidatedNominationInput }
  | { ok: false; message: string };

export function validateNominationInput(
  raw: unknown,
): NominationInputValidationResult {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, message: "Payload penghargaan tidak valid." };
  }

  const record = raw as Record<string, unknown>;
  const projectId =
    typeof record.projectId === "string" ? record.projectId.trim() : "";

  if (!projectId || projectId.length > 128) {
    return { ok: false, message: "Proyek penerima penghargaan wajib dipilih." };
  }

  if (!isValidAwardType(record.awardType)) {
    return { ok: false, message: "Jenis penghargaan tidak valid." };
  }

  let periodLabel: string | null = null;
  if (record.periodLabel !== undefined && record.periodLabel !== null) {
    if (typeof record.periodLabel !== "string") {
      return { ok: false, message: "Label periode penghargaan tidak valid." };
    }
    const normalized = normalizePeriodLabel(record.periodLabel);
    if (normalized && normalized.length > MAX_PERIOD_LABEL_LENGTH) {
      return {
        ok: false,
        message: `Label periode maksimal ${MAX_PERIOD_LABEL_LENGTH} karakter.`,
      };
    }
    periodLabel = normalized;
  }

  let notes: string | null = null;
  if (record.notes !== undefined && record.notes !== null) {
    if (typeof record.notes !== "string") {
      return { ok: false, message: "Catatan penghargaan tidak valid." };
    }
    const trimmedNotes = record.notes.trim();
    if (trimmedNotes.length > MAX_AWARD_NOTES_LENGTH) {
      return {
        ok: false,
        message: `Catatan penghargaan maksimal ${MAX_AWARD_NOTES_LENGTH} karakter.`,
      };
    }
    notes = trimmedNotes || null;
  }

  return {
    ok: true,
    data: {
      projectId,
      awardType: record.awardType,
      periodLabel,
      notes,
    },
  };
}

export function validateNominationCreationRules({
  projectStatus,
  existingNominations,
  input,
  verifiedVoteCount = 0,
}: {
  projectStatus: PublicationStatus;
  existingNominations: ReadonlyArray<{
    awardType: AwardType;
    periodLabel: string | null;
  }>;
  input: ValidatedNominationInput;
  verifiedVoteCount?: number;
}): { ok: true } | { ok: false; message: string } {
  if (projectStatus !== PublicationStatus.PUBLISHED) {
    return {
      ok: false,
      message:
        "Penghargaan hanya dapat diberikan kepada proyek yang berstatus PUBLISHED.",
    };
  }

  if (
    input.awardType === AwardType.PEOPLES_CHOICE &&
    verifiedVoteCount <= 0
  ) {
    return {
      ok: false,
      message:
        "Penghargaan People's Choice hanya dapat diberikan untuk proyek yang memiliki vote tervalidasi.",
    };
  }

  const hasDuplicate = existingNominations.some(
    (item) =>
      item.awardType === input.awardType &&
      isSameAwardPeriod(item.periodLabel, input.periodLabel),
  );

  if (hasDuplicate) {
    return {
      ok: false,
      message:
        "Penghargaan dengan jenis dan periode yang sama sudah terdaftar untuk proyek ini.",
    };
  }

  return { ok: true };
}

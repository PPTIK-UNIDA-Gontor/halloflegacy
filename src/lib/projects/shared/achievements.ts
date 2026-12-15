import {
  ProjectAchievementCategory,
  ProjectAchievementLevel,
  ProjectAchievementVerificationStatus,
} from "@prisma/client";

export const MAX_PROJECT_ACHIEVEMENTS = 10;

export type ProjectAchievementInput = {
  title: string;
  organizer: string;
  level: ProjectAchievementLevel;
  category: ProjectAchievementCategory;
  placementLabel: string;
  placementRank?: number | null;
  awardedAt: string;
  description?: string | null;
  evidenceUrl: string;
};

export const PROJECT_ACHIEVEMENT_LEVEL_OPTIONS = [
  {
    value: ProjectAchievementLevel.INTERNATIONAL,
    label: "Internasional",
  },
  { value: ProjectAchievementLevel.NATIONAL, label: "Nasional" },
  { value: ProjectAchievementLevel.REGIONAL, label: "Regional" },
  { value: ProjectAchievementLevel.UNIVERSITY, label: "Universitas" },
  { value: ProjectAchievementLevel.FACULTY, label: "Fakultas" },
  { value: ProjectAchievementLevel.STUDY_PROGRAM, label: "Program Studi" },
] as const;

export const PROJECT_ACHIEVEMENT_CATEGORY_OPTIONS = [
  { value: ProjectAchievementCategory.COMPETITION, label: "Kompetisi" },
  {
    value: ProjectAchievementCategory.EXHIBITION_SHOWCASE,
    label: "Pameran / Showcase",
  },
  {
    value: ProjectAchievementCategory.RESEARCH_PUBLICATION,
    label: "Riset / Publikasi",
  },
  { value: ProjectAchievementCategory.GRANT_FUNDING, label: "Grant / Pendanaan" },
  { value: ProjectAchievementCategory.CERTIFICATION, label: "Sertifikasi" },
  {
    value: ProjectAchievementCategory.INDUSTRY_RECOGNITION,
    label: "Pengakuan Industri",
  },
] as const;

export const PROJECT_ACHIEVEMENT_LEVEL_LABELS: Record<
  ProjectAchievementLevel,
  string
> = {
  INTERNATIONAL: "Internasional",
  NATIONAL: "Nasional",
  REGIONAL: "Regional",
  UNIVERSITY: "Universitas",
  FACULTY: "Fakultas",
  STUDY_PROGRAM: "Program Studi",
};

export const PROJECT_ACHIEVEMENT_CATEGORY_LABELS: Record<
  ProjectAchievementCategory,
  string
> = {
  COMPETITION: "Kompetisi",
  EXHIBITION_SHOWCASE: "Pameran / Showcase",
  RESEARCH_PUBLICATION: "Riset / Publikasi",
  GRANT_FUNDING: "Grant / Pendanaan",
  CERTIFICATION: "Sertifikasi",
  INDUSTRY_RECOGNITION: "Pengakuan Industri",
};

export const PROJECT_ACHIEVEMENT_STATUS_LABELS: Record<
  ProjectAchievementVerificationStatus,
  string
> = {
  PENDING: "Menunggu verifikasi dosen",
  VERIFIED: "Terverifikasi dosen",
  REVISION_REQUESTED: "Perlu dilengkapi",
  REJECTED: "Ditolak dosen",
};

const LEVEL_PRIORITY: Record<ProjectAchievementLevel, number> = {
  INTERNATIONAL: 6,
  NATIONAL: 5,
  REGIONAL: 4,
  UNIVERSITY: 3,
  FACULTY: 2,
  STUDY_PROGRAM: 1,
};

export type ProjectAchievementHighlightSource = {
  level: ProjectAchievementLevel;
  placementRank: number | null;
  awardedAt: string | Date;
  title: string;
};

function awardedAtTime(value: string | Date): number {
  return value instanceof Date ? value.getTime() : new Date(value).getTime();
}

export function compareProjectAchievementsForHighlight(
  left: ProjectAchievementHighlightSource,
  right: ProjectAchievementHighlightSource,
): number {
  const levelDiff = LEVEL_PRIORITY[right.level] - LEVEL_PRIORITY[left.level];
  if (levelDiff !== 0) return levelDiff;

  const leftRank = left.placementRank ?? Number.MAX_SAFE_INTEGER;
  const rightRank = right.placementRank ?? Number.MAX_SAFE_INTEGER;
  if (leftRank !== rightRank) return leftRank - rightRank;

  const dateDiff = awardedAtTime(right.awardedAt) - awardedAtTime(left.awardedAt);
  if (dateDiff !== 0) return dateDiff;

  return left.title.localeCompare(right.title, "id");
}

export function getPrimaryProjectAchievement<
  T extends ProjectAchievementHighlightSource,
>(achievements: readonly T[]): T | null {
  if (achievements.length === 0) return null;
  return [...achievements].sort(compareProjectAchievementsForHighlight)[0] ?? null;
}

export function normalizeAchievementText(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function getProjectAchievementDuplicateKey(input: {
  title: string;
  organizer: string;
  placementLabel: string;
  awardedAt: string | Date;
}): string {
  const awardedDate =
    input.awardedAt instanceof Date
      ? input.awardedAt
      : new Date(input.awardedAt);
  const month = Number.isNaN(awardedDate.getTime())
    ? ""
    : awardedDate.toISOString().slice(0, 7);

  return [
    normalizeAchievementText(input.title),
    normalizeAchievementText(input.organizer),
    normalizeAchievementText(input.placementLabel),
    month,
  ].join("|");
}

export type ProjectAchievementMedalTier =
  | "GOLD"
  | "SILVER"
  | "BRONZE"
  | "STANDARD";

export type ProjectAchievementMedal = {
  tier: ProjectAchievementMedalTier;
  rank: number | null;
  tierLabel: string;
};

const MEDAL_TIER_LABELS: Record<ProjectAchievementMedalTier, string> = {
  GOLD: "Emas",
  SILVER: "Perak",
  BRONZE: "Perunggu",
  STANDARD: "Penghargaan",
};

function parseRankFromPlacementLabel(placementLabel: string): number | null {
  const normalized = normalizeAchievementText(placementLabel);

  if (/\b(emas|gold)\b/.test(normalized)) return 1;
  if (/\b(perak|silver)\b/.test(normalized)) return 2;
  if (/\b(perunggu|bronze)\b/.test(normalized)) return 3;

  const explicitMatch = normalized.match(
    /\b(?:juara|peringkat|posisi|tempat|rangking|ranking|rank)\s*(?:ke\s*)?([1-9]\d*)\b/,
  );
  if (explicitMatch) return Number(explicitMatch[1]);

  const ordinalMatch = normalized.match(/\b([1-9]\d*)(?:st|nd|rd|th)\b/);
  if (ordinalMatch) return Number(ordinalMatch[1]);

  if (/^[1-9]\d*$/.test(normalized)) return Number(normalized);

  return null;
}

export function getProjectAchievementMedal(input: {
  placementRank: number | null;
  placementLabel: string;
}): ProjectAchievementMedal {
  const rank =
    input.placementRank !== null &&
    Number.isInteger(input.placementRank) &&
    input.placementRank >= 1
      ? input.placementRank
      : parseRankFromPlacementLabel(input.placementLabel);

  const tier: ProjectAchievementMedalTier =
    rank === 1 ? "GOLD" : rank === 2 ? "SILVER" : rank === 3 ? "BRONZE" : "STANDARD";

  return {
    tier,
    rank,
    tierLabel: MEDAL_TIER_LABELS[tier],
  };
}

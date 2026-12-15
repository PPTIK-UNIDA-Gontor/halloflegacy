import { AwardType, NominationSource } from "@prisma/client";

export const ALL_AWARD_TYPES = [
  AwardType.PEOPLES_CHOICE,
  AwardType.MOST_COMPLEX_ARCH,
  AwardType.BEST_UI_UX,
  AwardType.MOST_FORKED_IMPACT,
  AwardType.PRODUCTION_READY,
  AwardType.THE_PIONEER,
] as const;

export type AssessmentDimension =
  | "architectureScore"
  | "uiUxScore"
  | "impactScore"
  | "productionReadyScore"
  | "innovationScore";

export const ASSESSMENT_DIMENSIONS: ReadonlyArray<{
  dimension: AssessmentDimension;
  awardType: AwardType;
  label: string;
}> = [
  {
    dimension: "architectureScore",
    awardType: AwardType.MOST_COMPLEX_ARCH,
    label: "Arsitektur & kompleksitas",
  },
  {
    dimension: "uiUxScore",
    awardType: AwardType.BEST_UI_UX,
    label: "UI/UX & craftsmanship",
  },
  {
    dimension: "impactScore",
    awardType: AwardType.MOST_FORKED_IMPACT,
    label: "Dampak & adopsi",
  },
  {
    dimension: "productionReadyScore",
    awardType: AwardType.PRODUCTION_READY,
    label: "Kesiapan produksi",
  },
  {
    dimension: "innovationScore",
    awardType: AwardType.THE_PIONEER,
    label: "Inovasi / kepeloporan",
  },
];

export const ASSESSMENT_AWARD_TYPES = ASSESSMENT_DIMENSIONS.map(
  (item) => item.awardType,
) as ReadonlyArray<AwardType>;

export const MIN_ASSESSORS_FOR_NOMINATION = 3;
export const MIN_AVERAGE_ASSESSMENT_SCORE = 4.0;
export const MIN_VALIDATED_VOTES_FOR_PEOPLES_CHOICE = 10;

export const ALL_AWARD_META: Record<
  AwardType,
  { label: string; description: string }
> = {
  PEOPLES_CHOICE: {
    label: "The People's Choice",
    description:
      "Vote tervalidasi tertinggi di antara proyek terbit (minimal 10 vote tervalidasi).",
  },
  MOST_COMPLEX_ARCH: {
    label: "Most Complex Architecture",
    description:
      "Rata-rata penilaian pengguna pada arsitektur minimal 4,0/5 dari minimal 3 penilai.",
  },
  BEST_UI_UX: {
    label: "Best UI / UX",
    description:
      "Rata-rata penilaian pengguna pada UI/UX minimal 4,0/5 dari minimal 3 penilai.",
  },
  MOST_FORKED_IMPACT: {
    label: "Most Forked Impact",
    description:
      "Rata-rata penilaian pengguna pada dampak & adopsi minimal 4,0/5 dari minimal 3 penilai.",
  },
  PRODUCTION_READY: {
    label: "Production Ready",
    description:
      "Rata-rata penilaian pengguna pada kesiapan produksi minimal 4,0/5 dari minimal 3 penilai.",
  },
  THE_PIONEER: {
    label: "The Pioneer",
    description:
      "Rata-rata penilaian pengguna pada inovasi minimal 4,0/5 dari minimal 3 penilai.",
  },
};

export function getAwardLabel(awardType: AwardType): string | null {
  return ALL_AWARD_META[awardType]?.label ?? null;
}

export function isValidAwardType(value: unknown): value is AwardType {
  return ALL_AWARD_TYPES.some((type) => type === value);
}

export function normalizePeriodLabel(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim().replace(/\s+/g, " ");
  return trimmed ? trimmed : null;
}

export type AssessmentScoreSet = Record<AssessmentDimension, number>;

export type DimensionAverage = {
  average: number;
  assessorCount: number;
};

export function computeAssessmentAverages(
  assessments: ReadonlyArray<AssessmentScoreSet>,
): Record<AssessmentDimension, DimensionAverage> {
  const result = {} as Record<AssessmentDimension, DimensionAverage>;
  for (const { dimension } of ASSESSMENT_DIMENSIONS) {
    const total = assessments.reduce(
      (sum, item) => sum + item[dimension],
      0,
    );
    result[dimension] = {
      average: assessments.length > 0 ? total / assessments.length : 0,
      assessorCount: assessments.length,
    };
  }
  return result;
}

export function isAssessmentNominationEligible({
  average,
  assessorCount,
}: DimensionAverage): boolean {
  return (
    assessorCount >= MIN_ASSESSORS_FOR_NOMINATION &&
    average >= MIN_AVERAGE_ASSESSMENT_SCORE
  );
}

export type SystemNominationCandidate = {
  projectId: string;
  awardType: AwardType;
  source: NominationSource;
  periodLabel: null;
  notes: string;
  assessmentScore: number | null;
  assessorCount: number | null;
  validatedVotes: number | null;
};

export type NominationSourceProject = {
  id: string;
  publishedAt: Date;
  createdAt: Date;
};

function formatScore(value: number): string {
  return value.toFixed(2).replace(".", ",");
}

/**
 * Menurunkan seluruh nominasi sistem dari data pengguna:
 * - Nominasi per dimensi diberikan kepada SETIAP proyek terbit yang rata-rata
 *   penilaian penggunanya memenuhi ambang (bukan dipilih moderator).
 * - People's Choice diberikan kepada satu proyek dengan vote tervalidasi
 *   tertinggi (seri: diterbitkan lebih awal, lalu dibuat lebih awal, lalu id).
 * Fungsi murni agar dapat diuji tanpa database.
 */
export function deriveSystemNominations({
  projects,
  assessmentsByProject,
  validatedVotesByProject,
}: {
  projects: ReadonlyArray<NominationSourceProject>;
  assessmentsByProject: ReadonlyMap<string, ReadonlyArray<AssessmentScoreSet>>;
  validatedVotesByProject: ReadonlyMap<string, number>;
}): SystemNominationCandidate[] {
  const derived: SystemNominationCandidate[] = [];

  for (const project of projects) {
    const assessments = assessmentsByProject.get(project.id) ?? [];
    if (assessments.length === 0) continue;
    const averages = computeAssessmentAverages(assessments);

    for (const { dimension, awardType, label } of ASSESSMENT_DIMENSIONS) {
      const stats = averages[dimension];
      if (!isAssessmentNominationEligible(stats)) continue;

      derived.push({
        projectId: project.id,
        awardType,
        source: NominationSource.USER_ASSESSMENT,
        periodLabel: null,
        notes: `Rata-rata penilaian pengguna pada ${label} ${formatScore(
          stats.average,
        )}/5 dari ${stats.assessorCount} penilai (syarat: ≥${formatScore(
          MIN_AVERAGE_ASSESSMENT_SCORE,
        )}/5 dari ≥${MIN_ASSESSORS_FOR_NOMINATION} penilai).`,
        assessmentScore: stats.average,
        assessorCount: stats.assessorCount,
        validatedVotes: validatedVotesByProject.get(project.id) ?? null,
      });
    }
  }

  const peoplesChoiceWinner = [...projects]
    .map((project) => ({
      project,
      validatedVotes: validatedVotesByProject.get(project.id) ?? 0,
    }))
    .filter(
      (item) =>
        item.validatedVotes >= MIN_VALIDATED_VOTES_FOR_PEOPLES_CHOICE,
    )
    .sort((left, right) => {
      if (right.validatedVotes !== left.validatedVotes) {
        return right.validatedVotes - left.validatedVotes;
      }
      const publishedDiff =
        left.project.publishedAt.getTime() -
        right.project.publishedAt.getTime();
      if (publishedDiff !== 0) return publishedDiff;
      const createdDiff =
        left.project.createdAt.getTime() - right.project.createdAt.getTime();
      if (createdDiff !== 0) return createdDiff;
      return left.project.id.localeCompare(right.project.id);
    })[0];

  if (peoplesChoiceWinner) {
    derived.push({
      projectId: peoplesChoiceWinner.project.id,
      awardType: AwardType.PEOPLES_CHOICE,
      source: NominationSource.USER_VOTE,
      periodLabel: null,
      notes: `Vote tervalidasi tertinggi (${peoplesChoiceWinner.validatedVotes}) di antara proyek terbit.`,
      assessmentScore: null,
      assessorCount: null,
      validatedVotes: peoplesChoiceWinner.validatedVotes,
    });
  }

  return derived;
}

import {
  PositionTitle,
  PublicationStatus,
  VoteTier,
} from "@prisma/client";
import { resolveVoteTier } from "@/lib/votes/validation";

export type RawVoteBatchRecord = {
  projectId: string;
  clicksValid: number;
  isFlaggedBot: boolean;
};

export type RankableProjectInput = {
  id: string;
  title: string;
  publicationStatus: PublicationStatus;
  createdAt: Date;
  reviewedAt: Date | null;
};

export type ComputedRankingEntry = {
  projectId: string;
  rankPosition: number;
  isJointRank: boolean;
  validatedVotes: number;
  positionTitle: PositionTitle;
  voteTier: VoteTier;
};

export function resolvePositionTitle(rankPosition: number): PositionTitle {
  if (rankPosition === 1) return PositionTitle.ETERNAL_LEGEND;
  if (rankPosition === 2) return PositionTitle.HALL_CHAMPION;
  if (rankPosition === 3) return PositionTitle.GRAND_LAUREATE;
  if (rankPosition <= 5) return PositionTitle.ICONIC_LEGACY;
  if (rankPosition <= 10) return PositionTitle.RISING_LEGACY;
  return PositionTitle.FEATURED_LEGACY;
}

/**
 * Aggregates verified votes strictly from non-bot VoteBatch rows (clicksValid > 0)
 * belonging to PUBLISHED projects.
 */
export function aggregateValidatedVotes(
  batches: ReadonlyArray<RawVoteBatchRecord>,
  publishedProjectIds: ReadonlySet<string>,
): Map<string, number> {
  const totals = new Map<string, number>();

  for (const batch of batches) {
    if (
      batch.isFlaggedBot ||
      batch.clicksValid <= 0 ||
      !publishedProjectIds.has(batch.projectId)
    ) {
      continue;
    }

    totals.set(
      batch.projectId,
      (totals.get(batch.projectId) ?? 0) + batch.clicksValid,
    );
  }

  return totals;
}

/**
 * Computes dense competition rankings with joint ranks (e.g. 1, 1, 3) and deterministic
 * ordering on ties (earlier publish date, earlier creation date, title, then id).
 */
export function computeRankedLeaderboard(
  projects: ReadonlyArray<RankableProjectInput>,
  batches: ReadonlyArray<RawVoteBatchRecord>,
  tierConfigs?: ReadonlyArray<{
    tier: VoteTier;
    minVotes: number;
    maxVotes: number | null;
  }>,
): ComputedRankingEntry[] {
  const publishedProjects = projects.filter(
    (project) => project.publicationStatus === PublicationStatus.PUBLISHED,
  );
  const publishedIds = new Set(publishedProjects.map((project) => project.id));
  const voteTotals = aggregateValidatedVotes(batches, publishedIds);

  const candidates = publishedProjects
    .map((project) => ({
      project,
      validatedVotes: voteTotals.get(project.id) ?? 0,
    }))
    .filter((item) => item.validatedVotes > 0)
    .sort((left, right) => {
      if (right.validatedVotes !== left.validatedVotes) {
        return right.validatedVotes - left.validatedVotes;
      }

      const leftPub = (
        left.project.reviewedAt ?? left.project.createdAt
      ).getTime();
      const rightPub = (
        right.project.reviewedAt ?? right.project.createdAt
      ).getTime();
      if (leftPub !== rightPub) {
        return leftPub - rightPub;
      }

      const createdDiff =
        left.project.createdAt.getTime() - right.project.createdAt.getTime();
      if (createdDiff !== 0) {
        return createdDiff;
      }

      const titleDiff = left.project.title.localeCompare(
        right.project.title,
        "id-ID",
      );
      if (titleDiff !== 0) {
        return titleDiff;
      }

      return left.project.id.localeCompare(right.project.id);
    });

  const voteCountFrequency = new Map<number, number>();
  for (const candidate of candidates) {
    voteCountFrequency.set(
      candidate.validatedVotes,
      (voteCountFrequency.get(candidate.validatedVotes) ?? 0) + 1,
    );
  }

  const ranked: ComputedRankingEntry[] = [];
  let currentRank = 0;
  let lastVotes: number | null = null;

  candidates.forEach((candidate, index) => {
    if (lastVotes === null || candidate.validatedVotes !== lastVotes) {
      currentRank = index + 1;
      lastVotes = candidate.validatedVotes;
    }

    const isJointRank =
      (voteCountFrequency.get(candidate.validatedVotes) ?? 0) > 1;

    ranked.push({
      projectId: candidate.project.id,
      rankPosition: currentRank,
      isJointRank,
      validatedVotes: candidate.validatedVotes,
      positionTitle: resolvePositionTitle(currentRank),
      voteTier: resolveVoteTier(candidate.validatedVotes, tierConfigs),
    });
  });

  return ranked;
}

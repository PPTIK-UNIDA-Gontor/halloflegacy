import "server-only";

import {
  Prisma,
  ProjectMemberRole,
  PublicationStatus,
  RankingScopeType,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { computeRankedLeaderboard } from "./leaderboard";

type PrismaExecutor = Prisma.TransactionClient | typeof prisma;

export type LeaderboardEntry = {
  id: string;
  rankPosition: number;
  isJointRank: boolean;
  validatedVotes: number;
  positionTitle: string;
  voteTier: string;
  computedAt: string;
  project: {
    id: string;
    slug: string;
    title: string;
    angkatan: number;
    academicTermLabel: string;
    creators: string[];
  };
};

export type PublicLeaderboardData = {
  scopeType: "GLOBAL" | "PERIOD";
  scopeKey: string;
  scopeLabel: string;
  periodLabel: string | null;
  computedAt: string | null;
  availablePeriods: Array<{ id: string; label: string }>;
  entries: LeaderboardEntry[];
};

async function replaceScopeSnapshots(
  db: PrismaExecutor,
  scopeType: RankingScopeType,
  scopeKey: string,
  projects: Array<{
    id: string;
    title: string;
    publicationStatus: PublicationStatus;
    createdAt: Date;
    reviewedAt: Date | null;
  }>,
  batches: Array<{
    projectId: string;
    clicksValid: number;
    isFlaggedBot: boolean;
  }>,
  tierConfigs: Array<{
    tier: import("@prisma/client").VoteTier;
    minVotes: number;
    maxVotes: number | null;
  }>,
  computedAt: Date,
) {
  const ranked = computeRankedLeaderboard(projects, batches, tierConfigs);

  await db.rankingSnapshot.deleteMany({
    where: { scopeType, scopeKey },
  });

  if (ranked.length === 0) {
    return;
  }

  await db.rankingSnapshot.createMany({
    data: ranked.map((entry) => ({
      scopeType,
      scopeKey,
      projectId: entry.projectId,
      rankPosition: entry.rankPosition,
      isJointRank: entry.isJointRank,
      validatedVotes: entry.validatedVotes,
      positionTitle: entry.positionTitle,
      voteTier: entry.voteTier,
      computedAt,
    })),
  });
}

export async function recomputeRankingSnapshots(
  db: PrismaExecutor,
  options: { academicTermId?: string } = {},
) {
  const now = new Date();
  // Jalankan berurutan karena fungsi ini sering dipanggil di dalam interactive
  // transaction (tx) dengan satu koneksi MariaDB/MySQL.
  const projects = await db.project.findMany({
    where: { publicationStatus: PublicationStatus.PUBLISHED },
    select: {
      id: true,
      title: true,
      academicTermId: true,
      publicationStatus: true,
      createdAt: true,
      reviewedAt: true,
    },
  });
  const batches = await db.voteBatch.findMany({
    where: {
      isFlaggedBot: false,
      clicksValid: { gt: 0 },
    },
    select: {
      projectId: true,
      clicksValid: true,
      isFlaggedBot: true,
    },
  });
  const tierConfigs = await db.voteTierConfig.findMany({
    select: {
      tier: true,
      minVotes: true,
      maxVotes: true,
    },
  });

  await replaceScopeSnapshots(
    db,
    RankingScopeType.GLOBAL,
    "global",
    projects,
    batches,
    tierConfigs,
    now,
  );

  const termIds = options.academicTermId
    ? [options.academicTermId]
    : [...new Set(projects.map((project) => project.academicTermId))];

  for (const termId of termIds) {
    const termProjects = projects.filter(
      (project) => project.academicTermId === termId,
    );
    await replaceScopeSnapshots(
      db,
      RankingScopeType.PERIOD,
      termId,
      termProjects,
      batches,
      tierConfigs,
      now,
    );
  }
}

export async function getPublicLeaderboard({
  scopeType,
  periodId,
}: {
  scopeType?: string;
  periodId?: string;
}): Promise<PublicLeaderboardData> {
  const normalizedScope: "GLOBAL" | "PERIOD" =
    scopeType?.toUpperCase() === "PERIOD" ? "PERIOD" : "GLOBAL";

  const availablePeriods = await prisma.academicTerm.findMany({
    where: {
      projects: {
        some: {
          publicationStatus: PublicationStatus.PUBLISHED,
        },
      },
    },
    orderBy: [{ startDate: "desc" }],
    select: { id: true, label: true },
  });

  const resolvedPeriod =
    normalizedScope === "PERIOD"
      ? (availablePeriods.find((item) => item.id === periodId) ??
        availablePeriods[0] ??
        null)
      : null;

  const targetScopeType =
    normalizedScope === "PERIOD" && resolvedPeriod
      ? RankingScopeType.PERIOD
      : RankingScopeType.GLOBAL;
  const targetScopeKey =
    targetScopeType === RankingScopeType.PERIOD && resolvedPeriod
      ? resolvedPeriod.id
      : "global";

  const rows = await prisma.rankingSnapshot.findMany({
    where: {
      scopeType: targetScopeType,
      scopeKey: targetScopeKey,
      project: {
        publicationStatus: PublicationStatus.PUBLISHED,
      },
    },
    orderBy: [{ rankPosition: "asc" }, { validatedVotes: "desc" }],
    select: {
      id: true,
      rankPosition: true,
      isJointRank: true,
      validatedVotes: true,
      positionTitle: true,
      voteTier: true,
      computedAt: true,
      project: {
        select: {
          id: true,
          slug: true,
          title: true,
          angkatan: true,
          academicTerm: { select: { label: true } },
          members: {
            where: {
              memberRole: {
                in: [ProjectMemberRole.CREATOR, ProjectMemberRole.CONTRIBUTOR],
              },
            },
            orderBy: { displayOrder: "asc" },
            select: {
              user: { select: { name: true } },
            },
          },
        },
      },
    },
  });

  const latestComputedAt = rows.reduce<Date | null>(
    (latest, row) =>
      !latest || row.computedAt > latest ? row.computedAt : latest,
    null,
  );

  return {
    scopeType: targetScopeType === RankingScopeType.PERIOD ? "PERIOD" : "GLOBAL",
    scopeKey: targetScopeKey,
    scopeLabel:
      targetScopeType === RankingScopeType.PERIOD
        ? "Peringkat Periode"
        : "Peringkat Global",
    periodLabel: resolvedPeriod?.label ?? null,
    computedAt: latestComputedAt ? latestComputedAt.toISOString() : null,
    availablePeriods,
    entries: rows.map((row) => ({
      id: row.id,
      rankPosition: row.rankPosition,
      isJointRank: row.isJointRank,
      validatedVotes: row.validatedVotes,
      positionTitle: row.positionTitle,
      voteTier: row.voteTier,
      computedAt: row.computedAt.toISOString(),
      project: {
        id: row.project.id,
        slug: row.project.slug,
        title: row.project.title,
        angkatan: row.project.angkatan,
        academicTermLabel: row.project.academicTerm.label,
        creators: row.project.members.map((member) => member.user.name),
      },
    })),
  };
}

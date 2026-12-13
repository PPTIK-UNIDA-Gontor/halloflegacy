import "server-only";

import { AwardType, BadgeStatus, PublicationStatus } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { CURATED_AWARD_TYPES } from "@/lib/projects/awards";
import {
  mapPublicEcosystemData,
  type ArchitectureTelemetryData,
  type CollaborationShowcaseData,
  type DewanArsitekData,
} from "./ecosystem";

async function loadPublicEcosystemBundle() {
  const [
    projects,
    publishedLineageCount,
    voteAgg,
    flaggedBotBatchCount,
    activePublishedBadgesCount,
    curatedAwardsCount,
  ] = await Promise.all([
    prisma.project.findMany({
      where: { publicationStatus: PublicationStatus.PUBLISHED },
      orderBy: [{ reviewedAt: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        tagline: true,
        angkatan: true,
        domain: true,
        supervisorName: true,
        publicationStatus: true,
        repoAccess: true,
        academicTerm: { select: { label: true } },
        members: {
          orderBy: { displayOrder: "asc" },
          select: {
            memberRole: true,
            user: {
              select: {
                id: true,
                name: true,
                role: true,
                angkatan: true,
              },
            },
          },
        },
        _count: {
          select: {
            outgoingLineages: {
              where: {
                targetProject: {
                  publicationStatus: PublicationStatus.PUBLISHED,
                },
              },
            },
          },
        },
      },
    }),
    prisma.projectLineage.count({
      where: {
        sourceProject: { publicationStatus: PublicationStatus.PUBLISHED },
        targetProject: { publicationStatus: PublicationStatus.PUBLISHED },
      },
    }),
    prisma.voteBatch.aggregate({
      where: {
        isFlaggedBot: false,
        project: { publicationStatus: PublicationStatus.PUBLISHED },
      },
      _sum: { clicksValid: true },
    }),
    prisma.voteBatch.count({
      where: { isFlaggedBot: true },
    }),
    prisma.gitBadge.count({
      where: {
        status: BadgeStatus.ACTIVE,
        project: { publicationStatus: PublicationStatus.PUBLISHED },
      },
    }),
    prisma.nominations.count({
      where: {
        project: { publicationStatus: PublicationStatus.PUBLISHED },
        OR: [
          { awardType: { in: [...CURATED_AWARD_TYPES] as AwardType[] } },
          {
            awardType: AwardType.PEOPLES_CHOICE,
            project: { totalVotesCached: { gt: 0 } },
          },
        ],
      },
    }),
  ]);

  return mapPublicEcosystemData({
    projects,
    publishedLineageCount,
    validatedVoteSum: voteAgg._sum.clicksValid ?? 0,
    flaggedBotBatchCount,
    activePublishedBadgesCount,
    curatedAwardsCount,
  });
}

export async function getArchitectureTelemetryData(): Promise<ArchitectureTelemetryData> {
  return (await loadPublicEcosystemBundle()).telemetry;
}

export async function getDewanArsitekData(): Promise<DewanArsitekData> {
  return (await loadPublicEcosystemBundle()).dewan;
}

export async function getCollaborationShowcaseData(): Promise<CollaborationShowcaseData> {
  return (await loadPublicEcosystemBundle()).collaboration;
}

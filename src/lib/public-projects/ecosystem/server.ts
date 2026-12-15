import "server-only";

import { BadgeStatus, NominationSource, PublicationStatus } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import {
  mapPublicEcosystemData,
  type ArchitectureTelemetryData,
  type CollaborationShowcaseData,
  type DewanArsitekData,
} from "@/lib/public-projects/ecosystem/mapper";

async function loadPublicEcosystemBundle() {
  const [
    projects,
    publishedLineageCount,
    voteAgg,
    flaggedBotBatchCount,
    activePublishedBadgesCount,
    systemNominationsCount,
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
        projectSupervisors: {
          select: { supervisor: { select: { name: true } } },
        },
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
        source: {
          in: [NominationSource.USER_ASSESSMENT, NominationSource.USER_VOTE],
        },
        project: { publicationStatus: PublicationStatus.PUBLISHED },
      },
    }),
  ]);

  return mapPublicEcosystemData({
    projects,
    publishedLineageCount,
    validatedVoteSum: voteAgg._sum.clicksValid ?? 0,
    flaggedBotBatchCount,
    activePublishedBadgesCount,
    systemNominationsCount,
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

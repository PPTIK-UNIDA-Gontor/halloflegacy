import "server-only";

import {
  ProjectMemberRole,
  PublicationStatus,
  TaxonomyCategory,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { TECH_STACK_CATEGORIES } from "@/lib/projects/shared/tech-stack";
import { getCuratedTechStackOptions } from "@/lib/projects/server/tech-stack";
import {
  buildTechStackAtlasData,
  type TechStackAtlasData,
} from "@/lib/public-projects/tech-stack-atlas/mapper";

export async function getTechStackAtlasData(): Promise<TechStackAtlasData> {
  const [taxonomies, publishedProjects] = await Promise.all([
    getCuratedTechStackOptions(),
    prisma.project.findMany({
      where: { publicationStatus: PublicationStatus.PUBLISHED },
      orderBy: [{ reviewedAt: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        tagline: true,
        angkatan: true,
        projectType: true,
        studyLevel: true,
        domain: true,
        publicationStatus: true,
        totalVotesCached: true,
        createdAt: true,
        reviewedAt: true,
        academicTerm: { select: { label: true } },
        members: {
          where: {
            memberRole: {
              in: [ProjectMemberRole.CREATOR, ProjectMemberRole.CONTRIBUTOR],
            },
          },
          orderBy: { displayOrder: "asc" },
          select: { user: { select: { name: true } } },
        },
        taxonomies: {
          where: {
            taxonomy: {
              category: { in: [...TECH_STACK_CATEGORIES] as TaxonomyCategory[] },
            },
          },
          select: {
            taxonomy: {
              select: {
                id: true,
                name: true,
                slug: true,
                category: true,
                iconKey: true,
              },
            },
          },
        },
      },
    }),
  ]);

  return buildTechStackAtlasData(taxonomies, publishedProjects);
}

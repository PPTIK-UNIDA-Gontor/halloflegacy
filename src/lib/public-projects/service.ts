import "server-only";

import {
  ProjectMemberRole,
  PublicationStatus,
  TaxonomyCategory,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { TECH_STACK_CATEGORIES } from "@/lib/projects/tech-stack";
import {
  mapPublicProjectDetail,
  mapPublicProjectSummary,
} from "./mapper";
import type {
  PublicProject,
  PublicProjectDetail,
  PublicProjectGalleryData,
} from "./types";

const publicTechStackSelect = {
  where: {
    taxonomy: {
      category: { in: [...TECH_STACK_CATEGORIES] as TaxonomyCategory[] },
    },
  },
  select: {
    taxonomy: {
      select: {
        id: true,
        category: true,
        name: true,
        slug: true,
        iconKey: true,
      },
    },
  },
} as const;

export async function getPublicProjects(): Promise<PublicProjectGalleryData> {
  const projects = await prisma.project.findMany({
    where: { publicationStatus: PublicationStatus.PUBLISHED },
    orderBy: [{ reviewedAt: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      tagline: true,
      description: true,
      angkatan: true,
      studyLevel: true,
      projectType: true,
      domain: true,
      courseName: true,
      supervisorName: true,
      publicationStatus: true,
      repoAccess: true,
      repoUrl: true,
      licenseName: true,
      liveDemoUrl: true,
      videoDemoUrl: true,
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
        select: {
          user: { select: { name: true } },
        },
      },
      taxonomies: publicTechStackSelect,
    },
  });

  const publicProjects: PublicProject[] = projects.flatMap((project) => {
    const mapped = mapPublicProjectSummary(project);
    return mapped ? [mapped] : [];
  });

  return {
    projects: publicProjects,
    stats: {
      projects: publicProjects.length,
      cohorts: new Set(publicProjects.map((project) => project.angkatan)).size,
      projectTypes: new Set(
        publicProjects.map((project) => project.projectType),
      ).size,
    },
  };
}

export async function getPublicProjectBySlug(
  slug: string,
): Promise<PublicProjectDetail | null> {
  const normalizedSlug = slug.trim();
  if (!normalizedSlug) return null;

  const project = await prisma.project.findFirst({
    where: {
      slug: normalizedSlug,
      publicationStatus: PublicationStatus.PUBLISHED,
    },
    select: {
      id: true,
      slug: true,
      title: true,
      tagline: true,
      description: true,
      angkatan: true,
      studyLevel: true,
      projectType: true,
      domain: true,
      courseName: true,
      supervisorName: true,
      publicationStatus: true,
      repoAccess: true,
      isRepoArchived: true,
      accessReason: true,
      repoUrl: true,
      repoPlatform: true,
      repoOrg: true,
      repoBranch: true,
      licenseName: true,
      liveDemoUrl: true,
      videoDemoUrl: true,
      architectureDiagramUrl: true,
      erdDiagramUrl: true,
      totalVotesCached: true,
      createdAt: true,
      reviewedAt: true,
      startedAt: true,
      finishedAt: true,
      academicTerm: { select: { label: true, academicYear: true } },
      members: {
        orderBy: { displayOrder: "asc" },
        select: {
          memberRole: true,
          user: {
            select: {
              name: true,
              angkatan: true,
              githubUsername: true,
            },
          },
        },
      },
      taxonomies: publicTechStackSelect,
      media: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          mediaType: true,
          url: true,
          caption: true,
        },
      },
    },
  });

  return mapPublicProjectDetail(project);
}

import "server-only";

import {
  NominationSource,
  Prisma,
  ProjectAchievementVerificationStatus,
  ProjectMemberRole,
  PublicationStatus,
  TaxonomyCategory,
  UserRole,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { TECH_STACK_CATEGORIES } from "@/lib/projects/shared/tech-stack";
import {
  mapPublicCreatorProfile,
  mapPublicProjectDetail,
  mapPublicProjectSummary,
  mapPublicSystemNominations,
} from "@/lib/public-projects/project/mapper";
import type {
  PublicCreatorProfile,
  PublicHomeAwardHighlight,
  PublicProject,
  PublicProjectDetail,
  PublicProjectGalleryData,
} from "@/lib/public-projects/project/types";

import { loadOpenGraph } from "@/lib/public-projects/media/open-graph";
import { resolveVideoEmbedTarget } from "@/lib/public-projects/media/video-embed";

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

const publicSystemNominationsSelect = {
  where: {
    source: {
      in: [NominationSource.USER_ASSESSMENT, NominationSource.USER_VOTE],
    },
  },
  orderBy: { awardedAt: "desc" as const },
  select: {
    id: true,
    awardType: true,
    source: true,
    periodLabel: true,
    notes: true,
    assessmentScore: true,
    assessorCount: true,
    validatedVotes: true,
    awardedAt: true,
  },
} satisfies Prisma.Project$nominationsArgs;

const publicVerifiedAchievementsSelect = {
  where: {
    verificationStatus: ProjectAchievementVerificationStatus.VERIFIED,
  },
  orderBy: [{ awardedAt: "desc" as const }],
  select: {
    id: true,
    title: true,
    organizer: true,
    level: true,
    category: true,
    placementLabel: true,
    placementRank: true,
    awardedAt: true,
    description: true,
    evidenceUrl: true,
    verificationStatus: true,
    lecturerReviewedAt: true,
  },
} satisfies Prisma.Project$achievementsArgs;

const publicProjectSummarySelect = {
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
  projectSupervisors: {
    select: { supervisor: { select: { name: true } } },
  },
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
  nominations: publicSystemNominationsSelect,
  achievements: publicVerifiedAchievementsSelect,
} satisfies Prisma.ProjectSelect;

export async function getPublicProjects(): Promise<PublicProjectGalleryData> {
  const projects = await prisma.project.findMany({
    where: { publicationStatus: PublicationStatus.PUBLISHED },
    orderBy: [{ reviewedAt: "desc" }, { createdAt: "desc" }],
    select: publicProjectSummarySelect,
  });

  const baseProjects: PublicProject[] = projects.flatMap((project) => {
    const mapped = mapPublicProjectSummary(project);
    return mapped ? [mapped] : [];
  });

  const projectsWithOg: PublicProject[] = await Promise.all(
    baseProjects.map(async (project) => {
      if (
        !project.liveDemoUrl ||
        resolveVideoEmbedTarget(project.liveDemoUrl)
      ) {
        return { ...project, ogImageUrl: null };
      }
      try {
        const og = await loadOpenGraph(project.liveDemoUrl);
        return { ...project, ogImageUrl: og?.image ?? null };
      } catch {
        return { ...project, ogImageUrl: null };
      }
    }),
  );

  return {
    projects: projectsWithOg,
    stats: {
      projects: projectsWithOg.length,
      cohorts: new Set(projectsWithOg.map((project) => project.angkatan)).size,
      projectTypes: new Set(
        projectsWithOg.map((project) => project.projectType),
      ).size,
    },
  };
}
export async function getPublicSystemNominations(
  limit = 12,
): Promise<PublicHomeAwardHighlight[]> {
  const rows = await prisma.nominations.findMany({
    where: {
      source: {
        in: [NominationSource.USER_ASSESSMENT, NominationSource.USER_VOTE],
      },
      project: { publicationStatus: PublicationStatus.PUBLISHED },
    },
    orderBy: [{ awardedAt: "desc" }],
    take: limit,
    select: {
      id: true,
      awardType: true,
      source: true,
      periodLabel: true,
      notes: true,
      assessmentScore: true,
      assessorCount: true,
      validatedVotes: true,
      awardedAt: true,
      project: {
        select: {
          id: true,
          slug: true,
          title: true,
          angkatan: true,
          publicationStatus: true,
          totalVotesCached: true,
          academicTerm: { select: { label: true } },
        },
      },
    },
  });

  return mapPublicSystemNominations(rows);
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
      projectSupervisors: {
        select: { supervisor: { select: { id: true, name: true } } },
      },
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
              id: true,
              name: true,
              angkatan: true,
              githubUsername: true,
            },
          },
        },
      },
      taxonomies: publicTechStackSelect,
      nominations: publicSystemNominationsSelect,
  achievements: publicVerifiedAchievementsSelect,
      media: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          mediaType: true,
          url: true,
          caption: true,
        },
      },
      incomingLineages: {
        where: {
          sourceProject: { publicationStatus: PublicationStatus.PUBLISHED },
        },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          relationType: true,
          notes: true,
          sourceProject: {
            select: {
              id: true,
              slug: true,
              title: true,
              angkatan: true,
              publicationStatus: true,
              academicTerm: { select: { label: true } },
            },
          },
        },
      },
      outgoingLineages: {
        where: {
          targetProject: { publicationStatus: PublicationStatus.PUBLISHED },
        },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          relationType: true,
          notes: true,
          targetProject: {
            select: {
              id: true,
              slug: true,
              title: true,
              angkatan: true,
              publicationStatus: true,
              academicTerm: { select: { label: true } },
            },
          },
        },
      },
    },
  });

  return mapPublicProjectDetail(project);
}

export async function getPublicCreatorProfile(
  userId: string,
): Promise<PublicCreatorProfile | null> {
  const normalizedUserId = userId.trim();
  if (!normalizedUserId) return null;

  const user = await prisma.user.findFirst({
    where: {
      id: normalizedUserId,
      role: UserRole.STUDENT,
    },
    select: {
      id: true,
      name: true,
      role: true,
      angkatan: true,
      graduationYear: true,
      bio: true,
      githubUsername: true,
      linkedinUrl: true,
      projectMemberships: {
        where: {
          memberRole: {
            in: [ProjectMemberRole.CREATOR, ProjectMemberRole.CONTRIBUTOR],
          },
          project: {
            publicationStatus: PublicationStatus.PUBLISHED,
          },
        },
        orderBy: [
          { project: { reviewedAt: "desc" } },
          { project: { createdAt: "desc" } },
        ],
        select: {
          memberRole: true,
          project: {
            select: publicProjectSummarySelect,
          },
        },
      },
    },
  });

  return mapPublicCreatorProfile(user);
}

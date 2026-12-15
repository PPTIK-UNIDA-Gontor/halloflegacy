import {
  BadgeStatus,
  ProjectMemberRole,
  PublicationStatus,
  RepoAccess,
  UserRole,
} from "@prisma/client";
import { isPublicSourceAccess } from "@/lib/public-projects/project/mapper";

export type ArchitectureTelemetryData = {
  publishedProjectsCount: number;
  publicRepoProjectsCount: number;
  restrictedRepoProjectsCount: number;
  publishedLineageCount: number;
  validatedVoteSum: number;
  flaggedBotBatchCount: number;
  activePublishedBadgesCount: number;
  systemNominationsCount: number;
};

export type PublicArchitectCreator = {
  id: string;
  name: string;
  angkatan: number | null;
  publishedCount: number;
  latestProjectTitle: string;
  latestProjectSlug: string;
};

export type PublicSupervisorSummary = {
  name: string;
  publishedCount: number;
};

export type DewanArsitekData = {
  creators: PublicArchitectCreator[];
  supervisors: PublicSupervisorSummary[];
  publishedProjectsCount: number;
};

export type ForkablePublicProject = {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  angkatan: number;
  domain: string | null;
  academicTermLabel: string;
  repoAccess: RepoAccess;
  continuationCount: number;
};

export type CollaborationShowcaseData = {
  openProjects: ForkablePublicProject[];
  totalPublishedCount: number;
  totalOpenSourceCount: number;
  totalLineageCount: number;
};

export type RawEcosystemProject = {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  angkatan: number;
  domain: string | null;
  projectSupervisors: Array<{ supervisor: { name: string } }>;
  publicationStatus: PublicationStatus;
  repoAccess: RepoAccess;
  academicTerm: { label: string };
  members: Array<{
    memberRole: ProjectMemberRole;
    user: {
      id: string;
      name: string;
      role: UserRole;
      angkatan: number | null;
    };
  }>;
  _count: {
    outgoingLineages: number;
  };
};

export type RawEcosystemSummaryInput = {
  projects: ReadonlyArray<RawEcosystemProject>;
  publishedLineageCount: number;
  validatedVoteSum: number;
  flaggedBotBatchCount: number;
  activePublishedBadgesCount: number;
  systemNominationsCount: number;
};

/**
 * Pure mapper producing privacy-safe overview metrics and public listings
 * strictly from PUBLISHED projects.
 */
export function mapPublicEcosystemData(input: RawEcosystemSummaryInput): {
  telemetry: ArchitectureTelemetryData;
  dewan: DewanArsitekData;
  collaboration: CollaborationShowcaseData;
} {
  const published = input.projects.filter(
    (project) => project.publicationStatus === PublicationStatus.PUBLISHED,
  );

  let publicRepoProjectsCount = 0;
  let restrictedRepoProjectsCount = 0;

  const creatorMap = new Map<string, PublicArchitectCreator>();
  const supervisorMap = new Map<string, PublicSupervisorSummary>();
  const openProjects: ForkablePublicProject[] = [];

  for (const project of published) {
    const sourcePublic = isPublicSourceAccess(project.repoAccess);
    if (sourcePublic) {
      publicRepoProjectsCount += 1;
      if (openProjects.length < 6) {
        openProjects.push({
          id: project.id,
          slug: project.slug,
          title: project.title,
          tagline: project.tagline,
          angkatan: project.angkatan,
          domain: project.domain,
          academicTermLabel: project.academicTerm.label,
          repoAccess: project.repoAccess,
          continuationCount: project._count.outgoingLineages,
        });
      }
    } else {
      restrictedRepoProjectsCount += 1;
    }

    for (const member of project.members) {
      if (
        member.user.role !== UserRole.STUDENT ||
        (member.memberRole !== ProjectMemberRole.CREATOR &&
          member.memberRole !== ProjectMemberRole.CONTRIBUTOR)
      ) {
        continue;
      }

      const existing = creatorMap.get(member.user.id);
      if (!existing) {
        creatorMap.set(member.user.id, {
          id: member.user.id,
          name: member.user.name,
          angkatan: member.user.angkatan,
          publishedCount: 1,
          latestProjectTitle: project.title,
          latestProjectSlug: project.slug,
        });
      } else {
        existing.publishedCount += 1;
      }
    }

    for (const { supervisor } of project.projectSupervisors) {
      const trimmedSupervisor = supervisor.name.trim();
      if (trimmedSupervisor) {
        const key = trimmedSupervisor.toLowerCase();
        const existingSup = supervisorMap.get(key);
        if (!existingSup) {
          supervisorMap.set(key, {
            name: trimmedSupervisor,
            publishedCount: 1,
          });
        } else {
          existingSup.publishedCount += 1;
        }
      }
    }
  }

  const creators = [...creatorMap.values()].sort(
    (left, right) =>
      right.publishedCount - left.publishedCount ||
      left.name.localeCompare(right.name, "id-ID"),
  );

  const supervisors = [...supervisorMap.values()].sort(
    (left, right) =>
      right.publishedCount - left.publishedCount ||
      left.name.localeCompare(right.name, "id-ID"),
  );

  return {
    telemetry: {
      publishedProjectsCount: published.length,
      publicRepoProjectsCount,
      restrictedRepoProjectsCount,
      publishedLineageCount: input.publishedLineageCount,
      validatedVoteSum: input.validatedVoteSum,
      flaggedBotBatchCount: input.flaggedBotBatchCount,
      activePublishedBadgesCount: input.activePublishedBadgesCount,
      systemNominationsCount: input.systemNominationsCount,
    },
    dewan: {
      creators,
      supervisors,
      publishedProjectsCount: published.length,
    },
    collaboration: {
      openProjects,
      totalPublishedCount: published.length,
      totalOpenSourceCount: publicRepoProjectsCount,
      totalLineageCount: input.publishedLineageCount,
    },
  };
}

export const BADGE_STATUS_ACTIVE_REF = BadgeStatus.ACTIVE;

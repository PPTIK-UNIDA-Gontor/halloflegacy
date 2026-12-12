import {
  MediaType,
  ProjectMemberRole,
  ProjectType,
  PublicationStatus,
  RepoAccess,
  StudyLevel,
  TaxonomyCategory,
} from "@prisma/client";
import {
  TECH_STACK_CATEGORY_META,
  isAllowedTechStackCategory,
  type TechStackOption,
} from "@/lib/projects/tech-stack";
import type { PublicProject, PublicProjectDetail } from "./types";

export function safeHttpUrl(value: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export function isPublicSourceAccess(repoAccess: RepoAccess): boolean {
  return (
    repoAccess === RepoAccess.OPEN_SOURCE ||
    repoAccess === RepoAccess.SOURCE_AVAILABLE
  );
}

type RawTaxonomyLink = {
  taxonomy: {
    id: string;
    category: TaxonomyCategory;
    name: string;
    slug: string;
    iconKey: string | null;
  };
};

function mapTechStack(rows: readonly RawTaxonomyLink[]): TechStackOption[] {
  return rows
    .flatMap(({ taxonomy }) => {
      if (!isAllowedTechStackCategory(taxonomy.category)) {
        return [];
      }
      return [
        {
          id: taxonomy.id,
          category: taxonomy.category,
          name: taxonomy.name,
          slug: taxonomy.slug,
          iconKey: taxonomy.iconKey,
        },
      ];
    })
    .sort((left, right) => {
      const orderDiff =
        TECH_STACK_CATEGORY_META[left.category].order -
        TECH_STACK_CATEGORY_META[right.category].order;
      return orderDiff !== 0
        ? orderDiff
        : left.name.localeCompare(right.name, "id");
    });
}

export type RawPublicProjectSummary = {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  description: string;
  angkatan: number;
  studyLevel: StudyLevel;
  projectType: ProjectType;
  domain: string | null;
  courseName: string | null;
  supervisorName: string | null;
  publicationStatus: PublicationStatus;
  repoAccess: RepoAccess;
  repoUrl: string | null;
  licenseName: string | null;
  liveDemoUrl: string | null;
  videoDemoUrl: string | null;
  totalVotesCached: number;
  createdAt: Date;
  reviewedAt: Date | null;
  academicTerm: { label: string };
  members: Array<{
    user: { name: string };
  }>;
  taxonomies: RawTaxonomyLink[];
};

export type RawPublicProjectDetail = Omit<RawPublicProjectSummary, "members"> & {
  isRepoArchived: boolean;
  accessReason: string | null;
  repoPlatform: string | null;
  repoOrg: string | null;
  repoBranch: string | null;
  architectureDiagramUrl: string | null;
  erdDiagramUrl: string | null;
  startedAt: Date | null;
  finishedAt: Date | null;
  academicTerm: { label: string; academicYear: string };
  members: Array<{
    memberRole: ProjectMemberRole;
    user: {
      name: string;
      angkatan: number | null;
      githubUsername: string | null;
    };
  }>;
  media: Array<{
    id: string;
    mediaType: MediaType;
    url: string;
    caption: string | null;
  }>;
};

export function mapPublicProjectSummary(
  project: RawPublicProjectSummary,
): PublicProject | null {
  if (project.publicationStatus !== PublicationStatus.PUBLISHED) {
    return null;
  }

  const sourceIsPublic = isPublicSourceAccess(project.repoAccess);

  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    tagline: project.tagline,
    description: project.description,
    angkatan: project.angkatan,
    studyLevel: project.studyLevel,
    projectType: project.projectType,
    domain: project.domain,
    courseName: project.courseName,
    supervisorName: project.supervisorName,
    repoAccess: project.repoAccess,
    repoUrl: sourceIsPublic ? safeHttpUrl(project.repoUrl) : null,
    licenseName: sourceIsPublic ? project.licenseName : null,
    liveDemoUrl: sourceIsPublic ? safeHttpUrl(project.liveDemoUrl) : null,
    videoDemoUrl: sourceIsPublic ? safeHttpUrl(project.videoDemoUrl) : null,
    totalVotesCached: project.totalVotesCached,
    createdAt: project.createdAt.toISOString(),
    publishedAt: (project.reviewedAt ?? project.createdAt).toISOString(),
    academicTermLabel: project.academicTerm.label,
    members: project.members.map((member) => member.user.name),
    techStack: mapTechStack(project.taxonomies),
  };
}

export function mapPublicProjectDetail(
  project: RawPublicProjectDetail | null,
): PublicProjectDetail | null {
  if (!project || project.publicationStatus !== PublicationStatus.PUBLISHED) {
    return null;
  }

  const sourceIsPublic = isPublicSourceAccess(project.repoAccess);
  const creators = project.members
    .filter(
      (member) =>
        member.memberRole === ProjectMemberRole.CREATOR ||
        member.memberRole === ProjectMemberRole.CONTRIBUTOR,
    )
    .map((member) => ({
      name: member.user.name,
      memberRole: member.memberRole,
      angkatan: member.user.angkatan,
      githubUsername: member.user.githubUsername,
    }));

  const supervisors = [
    ...(project.supervisorName ? [project.supervisorName] : []),
    ...project.members
      .filter((member) => member.memberRole === ProjectMemberRole.SUPERVISOR)
      .map((member) => member.user.name),
  ].filter(
    (name, index, list) =>
      list.findIndex(
        (candidate) => candidate.toLowerCase() === name.toLowerCase(),
      ) === index,
  );

  const media = sourceIsPublic
    ? project.media.flatMap((item) => {
        const url = safeHttpUrl(item.url);
        return url
          ? [
              {
                id: item.id,
                mediaType: item.mediaType,
                url,
                caption: item.caption,
              },
            ]
          : [];
      })
    : [];

  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    tagline: project.tagline,
    description: project.description,
    angkatan: project.angkatan,
    studyLevel: project.studyLevel,
    projectType: project.projectType,
    domain: project.domain,
    courseName: project.courseName,
    supervisorName: project.supervisorName,
    repoAccess: project.repoAccess,
    isRepoArchived: project.isRepoArchived,
    accessReason: sourceIsPublic ? null : project.accessReason,
    repoUrl: sourceIsPublic ? safeHttpUrl(project.repoUrl) : null,
    repoPlatform: sourceIsPublic ? project.repoPlatform : null,
    repoOrg: sourceIsPublic ? project.repoOrg : null,
    repoBranch: sourceIsPublic ? project.repoBranch : null,
    licenseName: sourceIsPublic ? project.licenseName : null,
    liveDemoUrl: sourceIsPublic ? safeHttpUrl(project.liveDemoUrl) : null,
    videoDemoUrl: sourceIsPublic ? safeHttpUrl(project.videoDemoUrl) : null,
    architectureDiagramUrl: sourceIsPublic
      ? safeHttpUrl(project.architectureDiagramUrl)
      : null,
    erdDiagramUrl: sourceIsPublic ? safeHttpUrl(project.erdDiagramUrl) : null,
    totalVotesCached: project.totalVotesCached,
    createdAt: project.createdAt.toISOString(),
    publishedAt: (project.reviewedAt ?? project.createdAt).toISOString(),
    startedAt: project.startedAt ? project.startedAt.toISOString() : null,
    finishedAt: project.finishedAt ? project.finishedAt.toISOString() : null,
    academicTermLabel: project.academicTerm.label,
    academicYear: project.academicTerm.academicYear,
    members: creators.map((creator) => creator.name),
    creators,
    supervisors,
    techStack: mapTechStack(project.taxonomies),
    media,
  };
}

import {
  AwardType,
  LineageRelationType,
  MediaType,
  NominationSource,
  ProjectAchievementCategory,
  ProjectAchievementLevel,
  ProjectAchievementVerificationStatus,
  ProjectMemberRole,
  ProjectType,
  PublicationStatus,
  RepoAccess,
  StudyLevel,
  TaxonomyCategory,
  UserRole,
} from "@prisma/client";
import {
  TECH_STACK_CATEGORY_META,
  isAllowedTechStackCategory,
  type TechStackOption,
} from "@/lib/projects/shared/tech-stack";
import type {
  PublicCreatorProfile,
  PublicCreatorProject,
  PublicHomeAwardHighlight,
  PublicProject,
  PublicProjectAchievementItem,
  PublicProjectAwardItem,
  PublicProjectDetail,
  PublicProjectLineageItem,
} from "@/lib/public-projects/project/types";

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

const GITHUB_USERNAME_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

export function resolveGithubProfileLink(
  rawUsername: string | null,
): { username: string; url: string } | null {
  if (!rawUsername) return null;
  const cleaned = rawUsername.trim().replace(/^@+/, "");
  if (!GITHUB_USERNAME_PATTERN.test(cleaned)) {
    return null;
  }

  const url = safeHttpUrl(`https://github.com/${encodeURIComponent(cleaned)}`);
  return url ? { username: cleaned, url } : null;
}

export function safeLinkedInProfileUrl(value: string | null): string | null {
  const safeUrl = safeHttpUrl(value);
  if (!safeUrl) return null;

  try {
    const parsed = new URL(safeUrl);
    const host = parsed.hostname.toLowerCase();
    if (host === "linkedin.com" || host.endsWith(".linkedin.com")) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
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

type RawPublicNomination = {
  id: string;
  awardType: AwardType;
  source: NominationSource;
  periodLabel: string | null;
  notes: string | null;
  assessmentScore: number | null;
  assessorCount: number | null;
  validatedVotes: number | null;
  awardedAt: Date;
};

export type RawPublicAwardHighlight = RawPublicNomination & {
  project: {
    id: string;
    slug: string;
    title: string;
    angkatan: number;
    publicationStatus: PublicationStatus;
    totalVotesCached?: number;
    academicTerm: { label: string };
  };
};

function isEligiblePublicAward(
  awardType: AwardType,
  source: NominationSource,
): boolean {
  if (source === NominationSource.USER_ASSESSMENT) {
    return awardType !== AwardType.PEOPLES_CHOICE;
  }
  if (source === NominationSource.USER_VOTE) {
    return awardType === AwardType.PEOPLES_CHOICE;
  }
  return false;
}

export function mapPublicSystemNominations(
  rows: ReadonlyArray<RawPublicAwardHighlight>,
): PublicHomeAwardHighlight[] {
  return rows.flatMap((row) => {
    if (
      row.project.publicationStatus !== PublicationStatus.PUBLISHED ||
      !isEligiblePublicAward(row.awardType, row.source)
    ) {
      return [];
    }

    return [
      {
        id: row.id,
        awardType: row.awardType,
        source: row.source,
        periodLabel: row.periodLabel,
        notes: row.notes,
        assessmentScore: row.assessmentScore,
        assessorCount: row.assessorCount,
        validatedVotes: row.validatedVotes,
        awardedAt: row.awardedAt.toISOString(),
        project: {
          id: row.project.id,
          slug: row.project.slug,
          title: row.project.title,
          angkatan: row.project.angkatan,
          academicTermLabel: row.project.academicTerm.label,
        },
      },
    ];
  });
}

function mapSystemAwards(
  nominations: RawPublicNomination[] | undefined,
): PublicProjectAwardItem[] {
  if (!nominations) return [];
  return nominations.flatMap((item) =>
    isEligiblePublicAward(item.awardType, item.source)
      ? [
          {
            id: item.id,
            awardType: item.awardType,
            source: item.source,
            periodLabel: item.periodLabel,
            notes: item.notes,
            assessmentScore: item.assessmentScore,
            assessorCount: item.assessorCount,
            validatedVotes: item.validatedVotes,
            awardedAt: item.awardedAt.toISOString(),
          },
        ]
      : [],
  );
}

export type RawPublicProjectAchievement = {
  id: string;
  title: string;
  organizer: string;
  level: ProjectAchievementLevel;
  category: ProjectAchievementCategory;
  placementLabel: string;
  placementRank: number | null;
  awardedAt: Date;
  description: string | null;
  evidenceUrl: string;
  verificationStatus: ProjectAchievementVerificationStatus;
  lecturerReviewedAt: Date | null;
};

function mapVerifiedAchievements(
  achievements: RawPublicProjectAchievement[] | undefined,
): PublicProjectAchievementItem[] {
  if (!achievements) return [];

  return achievements
    .flatMap((achievement) => {
      if (
        achievement.verificationStatus !==
        ProjectAchievementVerificationStatus.VERIFIED
      ) {
        return [];
      }
      const evidenceUrl = safeHttpUrl(achievement.evidenceUrl);
      if (!evidenceUrl) return [];

      return [
        {
          id: achievement.id,
          title: achievement.title,
          organizer: achievement.organizer,
          level: achievement.level,
          category: achievement.category,
          placementLabel: achievement.placementLabel,
          placementRank: achievement.placementRank,
          awardedAt: achievement.awardedAt.toISOString(),
          description: achievement.description,
          evidenceUrl,
          lecturerReviewedAt:
            achievement.lecturerReviewedAt?.toISOString() ?? null,
        },
      ];
    })
    .sort((left, right) => {
      const dateDiff =
        new Date(right.awardedAt).getTime() - new Date(left.awardedAt).getTime();
      if (dateDiff !== 0) return dateDiff;

      const leftRank = left.placementRank ?? Number.MAX_SAFE_INTEGER;
      const rightRank = right.placementRank ?? Number.MAX_SAFE_INTEGER;
      if (leftRank !== rightRank) return leftRank - rightRank;

      return left.title.localeCompare(right.title, "id");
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
  projectSupervisors: Array<{
    supervisor: { name: string };
  }>;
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
  nominations?: RawPublicNomination[];
  achievements?: RawPublicProjectAchievement[];
};

type RawPublicLineageProject = {
  id: string;
  slug: string;
  title: string;
  angkatan: number;
  publicationStatus: PublicationStatus;
  academicTerm: { label: string };
};

function mapPublishedLineageItem(
  relatedProject: RawPublicLineageProject,
  relationType: LineageRelationType,
  notes: string | null,
): PublicProjectLineageItem | null {
  if (relatedProject.publicationStatus !== PublicationStatus.PUBLISHED) {
    return null;
  }

  return {
    id: relatedProject.id,
    slug: relatedProject.slug,
    title: relatedProject.title,
    angkatan: relatedProject.angkatan,
    relationType,
    notes,
    academicTermLabel: relatedProject.academicTerm.label,
  };
}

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
      id: string;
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
  incomingLineages: Array<{
    id: string;
    relationType: LineageRelationType;
    notes: string | null;
    sourceProject: RawPublicLineageProject;
  }>;
  outgoingLineages: Array<{
    id: string;
    relationType: LineageRelationType;
    notes: string | null;
    targetProject: RawPublicLineageProject;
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
    supervisors: project.projectSupervisors.map(
      ({ supervisor }) => supervisor.name,
    ),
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
    awards: mapSystemAwards(project.nominations),
    achievements: mapVerifiedAchievements(project.achievements),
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
      id: member.user.id,
      name: member.user.name,
      memberRole: member.memberRole,
      angkatan: member.user.angkatan,
      githubUsername: member.user.githubUsername,
    }));

  const supervisors = [
    ...project.projectSupervisors.map(({ supervisor }) => supervisor.name),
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

  const originProjects = project.incomingLineages.flatMap((item) => {
    const mapped = mapPublishedLineageItem(
      item.sourceProject,
      item.relationType,
      item.notes,
    );
    return mapped ? [mapped] : [];
  });

  const continuationProjects = project.outgoingLineages.flatMap((item) => {
    const mapped = mapPublishedLineageItem(
      item.targetProject,
      item.relationType,
      item.notes,
    );
    return mapped ? [mapped] : [];
  });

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
    originProjects,
    continuationProjects,
    awards: mapSystemAwards(project.nominations),
    achievements: mapVerifiedAchievements(project.achievements),
  };
}

export type RawPublicCreatorProfile = {
  id: string;
  name: string;
  role: UserRole;
  angkatan: number | null;
  graduationYear: number | null;
  bio: string | null;
  githubUsername: string | null;
  linkedinUrl: string | null;
  projectMemberships: Array<{
    memberRole: ProjectMemberRole;
    project: RawPublicProjectSummary;
  }>;
};

export function mapPublicCreatorProfile(
  user: RawPublicCreatorProfile | null,
): PublicCreatorProfile | null {
  if (!user || user.role !== UserRole.STUDENT) {
    return null;
  }

  const projectsById = new Map<string, PublicCreatorProject>();

  for (const membership of user.projectMemberships) {
    if (
      membership.memberRole !== ProjectMemberRole.CREATOR &&
      membership.memberRole !== ProjectMemberRole.CONTRIBUTOR
    ) {
      continue;
    }

    const mappedProject = mapPublicProjectSummary(membership.project);
    if (!mappedProject) {
      continue;
    }

    const existing = projectsById.get(mappedProject.id);
    if (
      !existing ||
      (existing.memberRole !== ProjectMemberRole.CREATOR &&
        membership.memberRole === ProjectMemberRole.CREATOR)
    ) {
      projectsById.set(mappedProject.id, {
        ...mappedProject,
        memberRole: membership.memberRole,
      });
    }
  }

  const projects = Array.from(projectsById.values()).sort(
    (left, right) =>
      new Date(right.publishedAt).getTime() -
      new Date(left.publishedAt).getTime(),
  );

  if (projects.length === 0) {
    return null;
  }

  const github = resolveGithubProfileLink(user.githubUsername);

  return {
    id: user.id,
    name: user.name,
    angkatan: user.angkatan,
    graduationYear: user.graduationYear,
    bio: user.bio?.trim() || null,
    githubUsername: github?.username ?? null,
    githubUrl: github?.url ?? null,
    linkedinUrl: safeLinkedInProfileUrl(user.linkedinUrl),
    projects,
  };
}

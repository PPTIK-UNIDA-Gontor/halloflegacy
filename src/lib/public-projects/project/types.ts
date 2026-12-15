import type {
  AwardType,
  LineageRelationType,
  MediaType,
  NominationSource,
  ProjectAchievementCategory,
  ProjectAchievementLevel,
  ProjectMemberRole,
  ProjectType,
  RepoAccess,
  StudyLevel,
} from "@prisma/client";
import type { TechStackOption } from "@/lib/projects/shared/tech-stack";

export type PublicProjectAwardItem = {
  id: string;
  awardType: AwardType;
  source: NominationSource;
  periodLabel: string | null;
  notes: string | null;
  assessmentScore: number | null;
  assessorCount: number | null;
  validatedVotes: number | null;
  awardedAt: string;
};

export type PublicProjectAchievementItem = {
  id: string;
  title: string;
  organizer: string;
  level: ProjectAchievementLevel;
  category: ProjectAchievementCategory;
  placementLabel: string;
  placementRank: number | null;
  awardedAt: string;
  description: string | null;
  evidenceUrl: string;
  lecturerReviewedAt: string | null;
};

export type PublicHomeAwardHighlight = PublicProjectAwardItem & {
  project: {
    id: string;
    slug: string;
    title: string;
    angkatan: number;
    academicTermLabel: string;
  };
};

export type PublicProject = {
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
  supervisors: string[];
  repoAccess: RepoAccess;
  repoUrl: string | null;
  licenseName: string | null;
  liveDemoUrl: string | null;
  videoDemoUrl: string | null;
  totalVotesCached: number;
  createdAt: string;
  publishedAt: string;
  academicTermLabel: string;
  members: string[];
  techStack: TechStackOption[];
  awards?: PublicProjectAwardItem[];
  achievements?: PublicProjectAchievementItem[];
};

export type PublicProjectMember = {
  id: string;
  name: string;
  memberRole: ProjectMemberRole;
  angkatan: number | null;
  githubUsername: string | null;
};

export type PublicCreatorProject = PublicProject & {
  memberRole: ProjectMemberRole;
};

export type PublicCreatorProfile = {
  id: string;
  name: string;
  angkatan: number | null;
  graduationYear: number | null;
  bio: string | null;
  githubUsername: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  projects: PublicCreatorProject[];
};

export type PublicProjectMediaItem = {
  id: string;
  mediaType: MediaType;
  url: string;
  caption: string | null;
};

export type PublicProjectLineageItem = {
  id: string;
  slug: string;
  title: string;
  angkatan: number;
  relationType: LineageRelationType;
  notes: string | null;
  academicTermLabel: string;
};

export type PublicProjectDetail = PublicProject & {
  academicYear: string;
  isRepoArchived: boolean;
  accessReason: string | null;
  repoPlatform: string | null;
  repoOrg: string | null;
  repoBranch: string | null;
  architectureDiagramUrl: string | null;
  erdDiagramUrl: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  creators: PublicProjectMember[];
  supervisors: string[];
  media: PublicProjectMediaItem[];
  originProjects: PublicProjectLineageItem[];
  continuationProjects: PublicProjectLineageItem[];
  awards: PublicProjectAwardItem[];
  achievements: PublicProjectAchievementItem[];
};

export type PublicProjectGalleryData = {
  projects: PublicProject[];
  stats: {
    projects: number;
    cohorts: number;
    projectTypes: number;
  };
};

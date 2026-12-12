import type {
  ProjectType,
  RepoAccess,
  StudyLevel,
} from "@prisma/client";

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
  supervisorName: string | null;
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
};

export type PublicProjectGalleryData = {
  projects: PublicProject[];
  stats: {
    projects: number;
    cohorts: number;
    projectTypes: number;
  };
};

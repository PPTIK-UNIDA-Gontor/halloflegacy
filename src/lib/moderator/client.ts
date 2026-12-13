import type {
  AwardType,
  LineageRelationType,
  ProjectMemberRole,
  ProjectType,
  PublicationStatus,
  RepoAccess,
  StudyLevel,
} from "@prisma/client";
import { parseApiResponse } from "@/lib/api-response";
import type { ProjectActivityRecord, ProjectSupervisorOption } from "@/lib/projects/client";
import type { TechStackOption } from "@/lib/projects/tech-stack";
import type { ProjectMetadataInput } from "./validation";

export type ModeratorNomination = {
  id: string;
  projectId: string;
  awardType: AwardType;
  periodLabel: string | null;
  notes: string | null;
  awardedAt: string;
  project: {
    id: string;
    slug: string;
    title: string;
    angkatan: number;
    publicationStatus: PublicationStatus;
  };
  curatedByUser: {
    id: string;
    name: string;
    email: string;
  } | null;
};

export type ModeratorLineageLink = {
  id: string;
  relationType: LineageRelationType;
  notes: string | null;
  relatedProject: {
    id: string;
    slug: string;
    title: string;
    angkatan: number;
    publicationStatus: PublicationStatus;
  };
};

export type ModeratorProject = {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  description: string;
  academicTermId: string;
  angkatan: number;
  studyLevel: StudyLevel;
  projectType: ProjectType;
  domain: string | null;
  courseName: string | null;
  supervisorId: string | null;
  supervisorName: string | null;
  publicationStatus: PublicationStatus;
  repoAccess: RepoAccess;
  repoUrl: string | null;
  licenseName: string | null;
  liveDemoUrl: string | null;
  videoDemoUrl: string | null;
  createdAt: string;
  updatedAt: string;
  academicTerm: { label: string };
  techStack: TechStackOption[];
  incomingLineages: ModeratorLineageLink[];
  outgoingLineages: ModeratorLineageLink[];
  members: Array<{
    memberRole: ProjectMemberRole;
    user: { id: string; name: string; email: string };
  }>;
  activities: ProjectActivityRecord[];
};

export type ModeratorProjectsResponse = {
  projects: ModeratorProject[];
  academicTerms: Array<{ id: string; label: string }>;
  techStackOptions: TechStackOption[];
  supervisors: ProjectSupervisorOption[];
};

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  return parseApiResponse<T>(response, "Permintaan moderator gagal diproses.");
}

export async function getModeratorProjects(): Promise<ModeratorProjectsResponse> {
  return requestJson<ModeratorProjectsResponse>("/api/moderator/projects", {
    cache: "no-store",
  });
}

export async function updateModeratorProject(
  projectId: string,
  payload: ProjectMetadataInput,
): Promise<void> {
  await requestJson<{ projectId: string }>(
    `/api/moderator/projects/${encodeURIComponent(projectId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export async function getModeratorNominations(): Promise<{
  nominations: ModeratorNomination[];
}> {
  return requestJson<{ nominations: ModeratorNomination[] }>(
    "/api/moderator/nominations",
    { cache: "no-store" },
  );
}

export async function createModeratorNomination(payload: {
  projectId: string;
  awardType: AwardType;
  periodLabel?: string | null;
  notes?: string | null;
}): Promise<{ nomination: ModeratorNomination }> {
  return requestJson<{ nomination: ModeratorNomination }>(
    "/api/moderator/nominations",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function deleteModeratorNomination(
  nominationId: string,
): Promise<void> {
  await requestJson<{ deletedId: string }>(
    `/api/moderator/nominations/${encodeURIComponent(nominationId)}`,
    { method: "DELETE" },
  );
}

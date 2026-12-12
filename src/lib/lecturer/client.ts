import type {
  ProjectType,
  ProjectMemberRole,
  PublicationStatus,
  RepoAccess,
  StudyLevel,
} from "@prisma/client";
import { parseApiResponse } from "@/lib/api-response";
import type { ProjectActivityRecord } from "@/lib/projects/client";

export type LecturerProject = {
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
  publicationStatus: PublicationStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  repoAccess: RepoAccess;
  repoUrl: string | null;
  licenseName: string | null;
  accessReason: string | null;
  isRepoArchived: boolean;
  supervisorName: string | null;
  liveDemoUrl: string | null;
  videoDemoUrl: string | null;
  createdAt: string;
  updatedAt: string;
  academicTerm: { label: string };
  members: Array<{
    memberRole: ProjectMemberRole;
    user: { id: string; name: string; email: string };
  }>;
  activities: ProjectActivityRecord[];
};

export type LecturerProjectsResponse = {
  projects: LecturerProject[];
  stats: {
    total: number;
    pendingReview: number;
    revisionRequested: number;
    published: number;
    archived: number;
    unavailable: number;
  };
  message?: string;
};

export type LecturerReviewPayload = {
  publicationStatus:
    | "REVISION_REQUESTED"
    | "PUBLISHED"
    | "ARCHIVED"
    | "UNAVAILABLE";
  repoAccess: RepoAccess;
  accessReason: string | null;
  isRepoArchived: boolean;
  reviewNote: string | null;
};

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  return parseApiResponse<T>(response, "Permintaan verifikasi proyek gagal.");
}

export async function getLecturerProjects(): Promise<LecturerProjectsResponse> {
  return requestJson<LecturerProjectsResponse>("/api/lecturer/projects", {
    cache: "no-store",
  });
}

export async function submitLecturerReview(
  projectId: string,
  payload: LecturerReviewPayload,
): Promise<void> {
  await requestJson<{ projectId: string }>(
    `/api/lecturer/projects/${encodeURIComponent(projectId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

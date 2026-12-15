import type {
  ProjectAchievementCategory,
  ProjectAchievementLevel,
  ProjectAchievementVerificationStatus,
  ProjectType,
  ProjectMemberRole,
  PublicationStatus,
  PublishedProjectRevisionStatus,
  RepoAccess,
  StudyLevel,
} from "@prisma/client";
import { parseApiResponse } from "@/lib/api-response";
import type { ProjectActivityRecord } from "@/lib/projects/client";
import type {
  PublishedProjectRevisionDiffEntry,
  PublishedProjectRevisionSnapshot,
} from "@/lib/projects/shared/revision";

export type LecturerProjectAchievement = {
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
  verificationStatus: ProjectAchievementVerificationStatus;
  lecturerVerificationNote: string | null;
  lecturerReviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  submittedBy: { id: string; name: string; email: string };
};

export type LecturerPublishedProjectRevision = {
  id: string;
  status: PublishedProjectRevisionStatus;
  snapshot: PublishedProjectRevisionSnapshot;
  diff: PublishedProjectRevisionDiffEntry[];
  changedFields: string[];
  lecturerNote: string | null;
  lecturerReviewedAt: string | null;
  submittedAt: string;
  updatedAt: string;
  submittedBy: { id: string; name: string; email: string };
};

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
  supervisors: string[];
  liveDemoUrl: string | null;
  videoDemoUrl: string | null;
  createdAt: string;
  updatedAt: string;
  academicTerm: { label: string };
  members: Array<{
    memberRole: ProjectMemberRole;
    user: { id: string; name: string; email: string };
  }>;
  achievements: LecturerProjectAchievement[];
  pendingRevision: LecturerPublishedProjectRevision | null;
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
    pendingAchievements: number;
    pendingProjectRevisions: number;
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

export type LecturerAchievementReviewPayload = {
  decision: "VERIFIED" | "REVISION_REQUESTED" | "REJECTED";
  note: string | null;
};

export type LecturerPublishedRevisionReviewPayload = {
  decision: "APPLIED" | "REVISION_REQUESTED" | "REJECTED";
  note: string | null;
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

export async function submitLecturerAchievementReview(
  achievementId: string,
  payload: LecturerAchievementReviewPayload,
): Promise<void> {
  await requestJson<{ achievementId: string }>(
    `/api/lecturer/achievements/${encodeURIComponent(achievementId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export async function submitLecturerPublishedRevisionReview(
  projectId: string,
  payload: LecturerPublishedRevisionReviewPayload,
): Promise<void> {
  await requestJson<{ projectId: string }>(
    `/api/lecturer/projects/${encodeURIComponent(projectId)}/revision`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

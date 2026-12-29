import type {
  Prisma,
  ProjectAchievementCategory,
  ProjectAchievementLevel,
  ProjectAchievementVerificationStatus,
  ProjectActivityType,
  ProjectMemberRole,
  PublicationStatus,
  PublishedProjectRevisionStatus,
  ProjectType,
  RepoAccess,
  StudyLevel,
  UserRole,
} from "@prisma/client";
import type { ProjectAchievementInput } from "@/lib/projects/shared/achievements";
import type {
  PublishedProjectRevisionDiffEntry,
  PublishedProjectRevisionSnapshot,
} from "@/lib/projects/shared/revision";
import type {
  CustomTechStackInput,
  TechStackOption,
} from "@/lib/projects/shared/tech-stack";

export type ProjectSubmissionTerm = {
  id: string;
  academicYear: string;
  semesterType: "ODD" | "EVEN" | "INTERMEDIATE";
  semesterNumber: number;
  startDate: string;
  endDate: string;
  label: string;
};

export type ProjectSupervisorOption = {
  id: string;
  name: string;
  nidn: string | null;
  email: string | null;
  isActive: boolean;
};

export type ProjectSubmissionOptions = {
  academicTerms: ProjectSubmissionTerm[];
  techStackOptions: TechStackOption[];
  supervisors: ProjectSupervisorOption[];
  message?: string;
};

export type ProjectSubmissionPayload = {
  academicTermId: string;
  title: string;
  tagline?: string;
  description: string;
  studyLevel: StudyLevel;
  projectType: ProjectType;
  domain?: string;
  courseName?: string;
  repoAccess: RepoAccess;
  repoUrl?: string;
  licenseName?: string;
  supervisorIds: string[];
  liveDemoUrl?: string;
  videoDemoUrl?: string;
  collaboratorIds: string[];
  collaboratorEmails: string[];
  techStackIds?: string[];
  customTechStacks?: CustomTechStackInput[];
  achievements?: ProjectAchievementInput[];
};

export type { ProjectAchievementInput };

export type StudentProjectAchievement = {
  id: string;
  title: string;
  organizer: string;
  level: ProjectAchievementLevel;
  category: ProjectAchievementCategory;
  placementLabel: string;
  placementRank: number | null;
  awardedAt: string;
  description: string | null;
  evidenceUrl: string | null;
  verificationStatus: ProjectAchievementVerificationStatus;
  lecturerVerificationNote: string | null;
  lecturerReviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProjectCollaborator = {
  id: string;
  name: string;
  email?: string;
};

export type StudentProjectMember = {
  id: string | null;
  name: string;
  memberRole: ProjectMemberRole;
};

export type ProjectSubmissionResult = {
  project: {
    id: string;
    slug: string;
    title: string;
    publicationStatus: string;
    createdAt: string;
  };
  invitations: ProjectInvitationDraft[];
  message?: string;
};

export type ProjectInvitationDraft = {
  email: string;
  token: string;
};

export type ProjectActivityRecord = {
  id: string;
  actorName: string;
  actorRole: UserRole;
  activityType: ProjectActivityType;
  fromStatus: PublicationStatus | null;
  toStatus: PublicationStatus | null;
  note: string | null;
  changedFields: Prisma.JsonValue;
  createdAt: string;
};

export type StudentPublishedProjectRevision = {
  id: string;
  status: PublishedProjectRevisionStatus;
  snapshot: PublishedProjectRevisionSnapshot;
  diff: PublishedProjectRevisionDiffEntry[];
  changedFields: Prisma.JsonValue;
  lecturerNote: string | null;
  lecturerReviewedAt: string | null;
  submittedAt: string;
  updatedAt: string;
  submittedBy: { id: string; name: string; email: string };
};

export type StudentProject = {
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
  supervisors: Array<{ id: string; name: string }>;
  repoAccess: RepoAccess;
  repoUrl: string | null;
  licenseName: string | null;
  liveDemoUrl: string | null;
  videoDemoUrl: string | null;
  members: StudentProjectMember[];
  isCreator: boolean;
  publicationStatus: PublicationStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  academicTerm: { label: string };
  techStack: TechStackOption[];
  achievements: StudentProjectAchievement[];
  pendingRevision: StudentPublishedProjectRevision | null;
  activities: ProjectActivityRecord[];
  invitedEmails: string[];
};

export type StudentProjectsResponse = {
  projects: StudentProject[];
  academicTerms: ProjectSubmissionTerm[];
  techStackOptions: TechStackOption[];
  supervisors: ProjectSupervisorOption[];
};

export type ResubmittedProjectResult = {
  project: Pick<
    StudentProject,
    "id" | "slug" | "title" | "publicationStatus" | "updatedAt"
  >;
  invitations: ProjectInvitationDraft[];
  message?: string;
};

async function parseResponse<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T & { message?: string };
  if (!response.ok) {
    throw new Error(data.message ?? "Permintaan proyek gagal diproses.");
  }
  return data;
}

export async function getProjectSubmissionOptions(): Promise<ProjectSubmissionOptions> {
  const response = await fetch("/api/projects/options", {
    cache: "no-store",
  });
  return parseResponse<ProjectSubmissionOptions>(response);
}

export async function postProjectSubmission(
  payload: ProjectSubmissionPayload,
): Promise<ProjectSubmissionResult> {
  const response = await fetch("/api/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse<ProjectSubmissionResult>(response);
}

export async function searchProjectCollaborators(
  query: string,
  signal?: AbortSignal,
): Promise<ProjectCollaborator[]> {
  const searchParams = new URLSearchParams({ q: query });
  const response = await fetch(
    `/api/projects/collaborators/lookup?${searchParams.toString()}`,
    { cache: "no-store", signal },
  );
  return parseResponse<{ collaborators: ProjectCollaborator[] }>(response).then(
    ({ collaborators }) => collaborators,
  );
}

export async function acceptProjectInvitation(token: string): Promise<void> {
  const response = await fetch("/api/projects/invitations/accept", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  await parseResponse<{ message?: string }>(response);
}

export async function getStudentProjects(): Promise<StudentProjectsResponse> {
  const response = await fetch("/api/projects/mine", {
    cache: "no-store",
  });
  return parseResponse<StudentProjectsResponse>(response);
}

export async function resubmitStudentProject(
  projectId: string,
  payload: ProjectSubmissionPayload,
): Promise<ResubmittedProjectResult> {
  const response = await fetch(`/api/projects/mine/${projectId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse<ResubmittedProjectResult>(response);
}

export async function createStudentProjectAchievement(
  projectId: string,
  payload: ProjectAchievementInput,
): Promise<StudentProjectAchievement> {
  const response = await fetch(
    `/api/projects/mine/${encodeURIComponent(projectId)}/achievements`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
  return parseResponse<{ achievement: StudentProjectAchievement }>(response).then(
    (data) => data.achievement,
  );
}

export async function updateStudentProjectAchievement(
  projectId: string,
  achievementId: string,
  payload: ProjectAchievementInput,
): Promise<StudentProjectAchievement> {
  const response = await fetch(
    `/api/projects/mine/${encodeURIComponent(projectId)}/achievements/${encodeURIComponent(achievementId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
  return parseResponse<{ achievement: StudentProjectAchievement }>(response).then(
    (data) => data.achievement,
  );
}

export async function deleteStudentProjectAchievement(
  projectId: string,
  achievementId: string,
): Promise<void> {
  const response = await fetch(
    `/api/projects/mine/${encodeURIComponent(projectId)}/achievements/${encodeURIComponent(achievementId)}`,
    {
      method: "DELETE",
    },
  );
  await parseResponse<{ message?: string }>(response);
}

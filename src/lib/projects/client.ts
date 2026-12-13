import type {
  ProjectActivityType,
  ProjectMemberRole,
  PublicationStatus,
  ProjectType,
  RepoAccess,
  StudyLevel,
  UserRole,
} from "@prisma/client";
import type {
  CustomTechStackInput,
  TechStackOption,
} from "./tech-stack";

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
  angkatan: number;
  studyLevel: StudyLevel;
  projectType: ProjectType;
  domain?: string;
  courseName?: string;
  repoAccess: RepoAccess;
  repoUrl?: string;
  licenseName?: string;
  supervisorId?: string;
  supervisorName?: string;
  liveDemoUrl?: string;
  videoDemoUrl?: string;
  collaboratorIds: string[];
  collaboratorEmails: string[];
  techStackIds?: string[];
  customTechStacks?: CustomTechStackInput[];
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
  changedFields: string[];
  createdAt: string;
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
  supervisorId: string | null;
  supervisorName: string | null;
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

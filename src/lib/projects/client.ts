import type {
  ProjectType,
  RepoAccess,
  StudyLevel,
} from "@prisma/client";

export type ProjectSubmissionTerm = {
  id: string;
  academicYear: string;
  semesterType: "ODD" | "EVEN" | "INTERMEDIATE";
  semesterNumber: number;
  startDate: string;
  endDate: string;
  label: string;
};

export type ProjectSubmissionOptions = {
  academicTerms: ProjectSubmissionTerm[];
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
  supervisorName?: string;
  liveDemoUrl?: string;
  videoDemoUrl?: string;
};

export type ProjectSubmissionResult = {
  project: {
    id: string;
    slug: string;
    title: string;
    publicationStatus: string;
    createdAt: string;
  };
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

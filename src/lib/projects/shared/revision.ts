import type {
  Prisma,
  ProjectType,
  RepoAccess,
  StudyLevel,
} from "@prisma/client";
import type { CustomTechStackInput } from "@/lib/projects/shared/tech-stack";

export type PublishedProjectRevisionSnapshot = {
  title: string;
  tagline: string | null;
  description: string;
  academicTermId: string;
  academicTermLabel: string;
  studyLevel: StudyLevel;
  projectType: ProjectType;
  domain: string | null;
  courseName: string | null;
  repoAccess: RepoAccess;
  repoUrl: string | null;
  licenseName: string | null;
  liveDemoUrl: string | null;
  videoDemoUrl: string | null;
  techStackIds: string[];
  customTechStacks: CustomTechStackInput[];
  techStackLabels: string[];
  supervisorIds: string[];
  supervisorNames: string[];
  collaboratorIds: string[];
  collaboratorEmails: string[];
  pendingCollaboratorEmails: string[];
  collaborators: Array<{ id: string; name: string; email: string }>;
  collaboratorLabels: string[];
};

export type PublishedProjectRevisionDiffEntry = {
  field: string;
  before: string | null;
  after: string | null;
};

export const PUBLISHED_PROJECT_REVISION_FIELD_LABELS: Record<string, string> = {
  title: "Judul",
  tagline: "Tagline",
  description: "Deskripsi",
  academicTermId: "Term akademik",
  studyLevel: "Jenjang karya",
  projectType: "Jenis karya",
  domain: "Bidang / domain",
  courseName: "Mata kuliah / konteks",
  repoAccess: "Status akses source",
  repoUrl: "URL repositori",
  licenseName: "Lisensi",
  liveDemoUrl: "Live demo",
  videoDemoUrl: "Video demo",
  techStack: "Tech stack",
  supervisors: "Dosen pembimbing",
  collaborators: "Tim kolaborator",
};

function displayEnum(value: string): string {
  return value.replaceAll("_", " ");
}

function displayScalar(value: string | null): string | null {
  return value?.trim() ? value : null;
}

function displayArray(values: readonly string[]): string | null {
  const normalized = values.map((value) => value.trim()).filter(Boolean);
  return normalized.length ? normalized.join(", ") : null;
}

function sameStringArray(
  left: readonly string[],
  right: readonly string[],
): boolean {
  if (left.length !== right.length) return false;
  const rightValues = new Set(right);
  return left.every((value) => rightValues.has(value));
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(
      ([left], [right]) => left.localeCompare(right),
    );
    return `{${entries
      .map(([key, item]) => `${JSON.stringify(key)}:${stableStringify(item)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

export function isSamePublishedProjectRevisionSnapshot(
  left: PublishedProjectRevisionSnapshot,
  right: PublishedProjectRevisionSnapshot,
): boolean {
  return stableStringify(left) === stableStringify(right);
}

export function buildPublishedProjectRevisionDiff(
  current: PublishedProjectRevisionSnapshot,
  next: PublishedProjectRevisionSnapshot,
): {
  changedFields: Prisma.JsonValue;
  diff: PublishedProjectRevisionDiffEntry[];
} {
  const scalarFields = [
    "title",
    "tagline",
    "description",
    "studyLevel",
    "projectType",
    "domain",
    "courseName",
    "repoAccess",
    "repoUrl",
    "licenseName",
    "liveDemoUrl",
    "videoDemoUrl",
  ] as const;

  const diff: PublishedProjectRevisionDiffEntry[] = [];

  for (const field of scalarFields) {
    const beforeValue = current[field];
    const afterValue = next[field];
    if (beforeValue === afterValue) continue;

    const formatValue =
      field === "studyLevel" || field === "projectType" || field === "repoAccess"
        ? (value: string | null) => (value ? displayEnum(value) : null)
        : displayScalar;

    diff.push({
      field,
      before: formatValue(beforeValue),
      after: formatValue(afterValue),
    });
  }

  if (current.academicTermId !== next.academicTermId) {
    diff.unshift({
      field: "academicTermId",
      before: displayScalar(current.academicTermLabel),
      after: displayScalar(next.academicTermLabel),
    });
  }

  const arrayComparisons = [
    {
      field: "techStack",
      before: current.techStackLabels,
      after: next.techStackLabels,
    },
    {
      field: "supervisors",
      before: current.supervisorNames,
      after: next.supervisorNames,
    },
    {
      field: "collaborators",
      before: current.collaboratorLabels,
      after: next.collaboratorLabels,
    },
  ] as const;

  for (const comparison of arrayComparisons) {
    if (sameStringArray(comparison.before, comparison.after)) continue;
    diff.push({
      field: comparison.field,
      before: displayArray(comparison.before),
      after: displayArray(comparison.after),
    });
  }

  return {
    changedFields: diff.map((entry) => entry.field),
    diff,
  };
}

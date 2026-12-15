import { describe, expect, it } from "bun:test";
import {
  ProjectType,
  RepoAccess,
  StudyLevel,
} from "@prisma/client";
import {
  buildPublishedProjectRevisionDiff,
  type PublishedProjectRevisionSnapshot,
} from "./revision";

function makeSnapshot(
  overrides: Partial<PublishedProjectRevisionSnapshot> = {},
): PublishedProjectRevisionSnapshot {
  return {
    title: "Portal Akademik",
    tagline: "Portal lama",
    description: "Deskripsi lama yang cukup panjang untuk pengujian.",
    academicTermId: "term-2025",
    academicTermLabel: "Semester Ganjil 2025/2026",
    studyLevel: StudyLevel.VANGUARD,
    projectType: ProjectType.COURSEWORK,
    domain: "Pendidikan",
    courseName: "Pemrograman Web",
    repoAccess: RepoAccess.OPEN_SOURCE,
    repoUrl: "https://github.com/example/portal",
    licenseName: "MIT",
    liveDemoUrl: null,
    videoDemoUrl: null,
    techStackIds: ["tax-typescript"],
    customTechStacks: [],
    techStackLabels: ["TypeScript"],
    supervisorIds: ["sup-1"],
    supervisorNames: ["Dr. Lama"],
    collaboratorIds: ["user-2"],
    collaboratorEmails: [],
    pendingCollaboratorEmails: [],
    collaborators: [
      { id: "user-2", name: "Rekan Lama", email: "rekan@example.com" },
    ],
    collaboratorLabels: ["Rekan Lama"],
    ...overrides,
  };
}

describe("buildPublishedProjectRevisionDiff", () => {
  it("returns no changes for identical snapshots", () => {
    const current = makeSnapshot();
    const next = makeSnapshot();

    expect(buildPublishedProjectRevisionDiff(current, next)).toEqual({
      changedFields: [],
      diff: [],
    });
  });

  it("does not treat ordering-only label changes as edits", () => {
    const current = makeSnapshot({
      techStackLabels: ["TypeScript", "Next.js"],
      supervisorNames: ["Dr. A", "Dr. B"],
    });
    const next = makeSnapshot({
      techStackLabels: ["Next.js", "TypeScript"],
      supervisorNames: ["Dr. B", "Dr. A"],
    });

    expect(buildPublishedProjectRevisionDiff(current, next)).toEqual({
      changedFields: [],
      diff: [],
    });
  });

  it("reports scalar and relation changes with display values", () => {
    const current = makeSnapshot();
    const next = makeSnapshot({
      title: "Portal Akademik Baru",
      tagline: null,
      academicTermId: "term-2026",
      academicTermLabel: "Semester Ganjil 2026/2027",
      repoAccess: RepoAccess.SOURCE_AVAILABLE,
      liveDemoUrl: "https://demo.example.com",
      techStackLabels: ["TypeScript", "Next.js"],
      supervisorNames: ["Dr. Baru"],
      collaboratorLabels: ["Rekan Lama", "baru@example.com"],
    });

    const result = buildPublishedProjectRevisionDiff(current, next);

    expect(result.changedFields).toEqual([
      "academicTermId",
      "title",
      "tagline",
      "repoAccess",
      "liveDemoUrl",
      "techStack",
      "supervisors",
      "collaborators",
    ]);
    expect(result.diff).toContainEqual({
      field: "academicTermId",
      before: "Semester Ganjil 2025/2026",
      after: "Semester Ganjil 2026/2027",
    });
    expect(result.diff).toContainEqual({
      field: "tagline",
      before: "Portal lama",
      after: null,
    });
    expect(result.diff).toContainEqual({
      field: "repoAccess",
      before: "OPEN SOURCE",
      after: "SOURCE AVAILABLE",
    });
    expect(result.diff).toContainEqual({
      field: "collaborators",
      before: "Rekan Lama",
      after: "Rekan Lama, baru@example.com",
    });
  });
});

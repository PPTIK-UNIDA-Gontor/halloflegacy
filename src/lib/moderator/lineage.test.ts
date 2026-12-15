import { describe, expect, it } from "bun:test";
import {
  LineageRelationType,
  ProjectType,
  PublicationStatus,
  RepoAccess,
  StudyLevel,
  UserRole,
} from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import {
  hasLineageCycle,
  validateLineageGraphUpdate,
} from "@/lib/projects/shared/lineage";
import {
  MODERATOR_ALLOWED_ROLES,
  validateProjectMetadata,
} from "./validation";

const baseMetadata = {
  academicTermId: "term-1",
  title: "Sistem Pemantauan Energi Kampus",
  description:
    "Platform pemantauan konsumsi energi ruang kuliah secara real-time di lingkungan kampus.",
  angkatan: 2023,
  studyLevel: StudyLevel.ROOKIE,
  projectType: ProjectType.COURSEWORK,
  repoUrl: "https://github.com/example/energy-monitor",
  licenseName: "MIT",
};

describe("project lineage authorization", () => {
  const messages = {
    unauthenticatedMessage: "Masuk untuk mengedit metadata proyek.",
    forbiddenMessage: "Hanya moderator yang dapat mengedit metadata proyek.",
  };

  it("rejects unauthenticated requests with 401", async () => {
    const request = new Request("http://localhost/api/moderator/projects/p-1", {
      method: "PATCH",
    });

    const result = await requireRoleApi(
      request,
      MODERATOR_ALLOWED_ROLES,
      messages,
      {
        getSession: async () => null,
        findActor: async () => null,
      },
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(401);
    }
  });

  it("rejects non-moderator roles (STUDENT, LECTURER) with 403", async () => {
    for (const role of [UserRole.STUDENT, UserRole.LECTURER]) {
      const request = new Request(
        "http://localhost/api/moderator/projects/p-1",
        { method: "PATCH" },
      );

      const result = await requireRoleApi(
        request,
        MODERATOR_ALLOWED_ROLES,
        messages,
        {
          getSession: async () => ({ user: { id: "user-1" } }),
          findActor: async () => ({
            id: "user-1",
            name: "Pengguna Uji",
            email: "user@example.ac.id",
            role,
          }),
        },
      );
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.response.status).toBe(403);
      }
    }
  });

  it("allows MODERATOR and ADMIN roles", async () => {
    for (const role of [UserRole.MODERATOR, UserRole.ADMIN]) {
      const request = new Request(
        "http://localhost/api/moderator/projects/p-1",
        { method: "PATCH" },
      );

      const result = await requireRoleApi(
        request,
        MODERATOR_ALLOWED_ROLES,
        messages,
        {
          getSession: async () => ({ user: { id: "mod-1" } }),
          findActor: async () => ({
            id: "mod-1",
            name: "Moderator Uji",
            email: "moderator@example.ac.id",
            role,
          }),
        },
      );
      expect(result).toEqual({
        ok: true,
        actor: {
          id: "mod-1",
          name: "Moderator Uji",
          email: "moderator@example.ac.id",
          role,
        },
      });
    }
  });
});

describe("project lineage validation and cycle rules", () => {
  it("rejects self-relations in incoming or outgoing lineage", () => {
    const incomingSelf = validateProjectMetadata(
      {
        ...baseMetadata,
        incomingLineages: [
          {
            projectId: "proj-1",
            relationType: LineageRelationType.BUILT_UPON,
          },
        ],
      },
      RepoAccess.OPEN_SOURCE,
      "proj-1",
    );
    expect(incomingSelf).toEqual({
      ok: false,
      message: "Proyek tidak dapat dikaitkan dengan dirinya sendiri.",
    });

    const outgoingSelf = validateProjectMetadata(
      {
        ...baseMetadata,
        outgoingLineages: [
          {
            projectId: "proj-1",
            relationType: LineageRelationType.INSPIRED_BY,
          },
        ],
      },
      RepoAccess.OPEN_SOURCE,
      "proj-1",
    );
    expect(outgoingSelf).toEqual({
      ok: false,
      message: "Proyek tidak dapat dikaitkan dengan dirinya sendiri.",
    });
  });

  it("rejects invalid relation types, duplicates, and direct bidirectional overlap", () => {
    const invalidType = validateProjectMetadata(
      {
        ...baseMetadata,
        incomingLineages: [{ projectId: "proj-2", relationType: "CLONED" }],
      },
      RepoAccess.OPEN_SOURCE,
      "proj-1",
    );
    expect(invalidType).toEqual({
      ok: false,
      message: "Tipe relasi proyek tidak valid.",
    });

    const duplicate = validateProjectMetadata(
      {
        ...baseMetadata,
        outgoingLineages: [
          {
            projectId: "proj-2",
            relationType: LineageRelationType.BUILT_UPON,
          },
          {
            projectId: "proj-2",
            relationType: LineageRelationType.FORKED_EXTENSION,
          },
        ],
      },
      RepoAccess.OPEN_SOURCE,
      "proj-1",
    );
    expect(duplicate).toEqual({
      ok: false,
      message:
        "Proyek yang sama tidak boleh diduplikasi pada daftar karya lanjutan.",
    });

    const overlap = validateProjectMetadata(
      {
        ...baseMetadata,
        incomingLineages: [
          { projectId: "proj-2", relationType: LineageRelationType.INSPIRED_BY },
        ],
        outgoingLineages: [
          { projectId: "proj-2", relationType: LineageRelationType.BUILT_UPON },
        ],
      },
      RepoAccess.OPEN_SOURCE,
      "proj-1",
    );
    expect(overlap).toEqual({
      ok: false,
      message:
        "Proyek yang sama tidak boleh menjadi proyek asal sekaligus karya lanjutan (siklus).",
    });
  });

  it("detects multi-node cycles while allowing acyclic lineage graphs", () => {
    expect(
      hasLineageCycle([
        { sourceProjectId: "A", targetProjectId: "B" },
        { sourceProjectId: "B", targetProjectId: "C" },
        { sourceProjectId: "C", targetProjectId: "A" },
      ]),
    ).toBe(true);

    // Valid diamond DAG: A -> B, A -> C, B -> D, C -> D
    expect(
      hasLineageCycle([
        { sourceProjectId: "A", targetProjectId: "B" },
        { sourceProjectId: "A", targetProjectId: "C" },
        { sourceProjectId: "B", targetProjectId: "D" },
        { sourceProjectId: "C", targetProjectId: "D" },
      ]),
    ).toBe(false);
  });

  it("rejects unpublished projects and indirect graph cycles in validateLineageGraphUpdate", () => {
    const draftCurrent = validateLineageGraphUpdate({
      projectId: "proj-1",
      currentProjectStatus: PublicationStatus.DRAFT,
      requestedIncoming: [
        {
          projectId: "proj-2",
          relationType: LineageRelationType.BUILT_UPON,
          notes: null,
        },
      ],
      referencedProjects: [
        { id: "proj-2", publicationStatus: PublicationStatus.PUBLISHED },
      ],
      existingEdges: [],
    });
    expect(draftCurrent).toEqual({
      ok: false,
      message:
        "Relasi keterkaitan hanya dapat dibuat untuk proyek yang sudah PUBLISHED.",
    });

    const unpublishedTarget = validateLineageGraphUpdate({
      projectId: "proj-1",
      currentProjectStatus: PublicationStatus.PUBLISHED,
      requestedOutgoing: [
        {
          projectId: "proj-2",
          relationType: LineageRelationType.FORKED_EXTENSION,
          notes: null,
        },
      ],
      referencedProjects: [
        { id: "proj-2", publicationStatus: PublicationStatus.PENDING_REVIEW },
      ],
      existingEdges: [],
    });
    expect(unpublishedTarget).toEqual({
      ok: false,
      message:
        "Relasi keterkaitan hanya dapat dibuat antara proyek yang sudah PUBLISHED.",
    });

    // Existing edge: proj-b -> proj-c. Adding proj-c -> proj-1 -> proj-b forms a 3-node cycle.
    const indirectCycle = validateLineageGraphUpdate({
      projectId: "proj-1",
      currentProjectStatus: PublicationStatus.PUBLISHED,
      requestedIncoming: [
        {
          projectId: "proj-c",
          relationType: LineageRelationType.INSPIRED_BY,
          notes: null,
        },
      ],
      requestedOutgoing: [
        {
          projectId: "proj-b",
          relationType: LineageRelationType.BUILT_UPON,
          notes: null,
        },
      ],
      referencedProjects: [
        { id: "proj-b", publicationStatus: PublicationStatus.PUBLISHED },
        { id: "proj-c", publicationStatus: PublicationStatus.PUBLISHED },
      ],
      existingEdges: [{ sourceProjectId: "proj-b", targetProjectId: "proj-c" }],
    });
    expect(indirectCycle).toEqual({
      ok: false,
      message: "Relasi ini membentuk siklus keterkaitan proyek.",
    });

    // Replacing proj-b -> proj-c? Replacing edges on proj-1 succeeds when acyclic.
    const validReplacement = validateLineageGraphUpdate({
      projectId: "proj-1",
      currentProjectStatus: PublicationStatus.PUBLISHED,
      requestedIncoming: [
        {
          projectId: "proj-origin",
          relationType: LineageRelationType.BUILT_UPON,
          notes: "Melanjutkan versi awal",
        },
      ],
      requestedOutgoing: [],
      referencedProjects: [
        { id: "proj-origin", publicationStatus: PublicationStatus.PUBLISHED },
      ],
      existingEdges: [{ sourceProjectId: "proj-old", targetProjectId: "proj-1" }],
    });
    expect(validReplacement).toEqual({ ok: true });
  });
});

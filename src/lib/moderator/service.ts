import "server-only";

import {
  ProjectActivityType,
  ProjectMemberRole,
  type LineageRelationType,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import {
  projectActivityListSelection,
  recordProjectActivity,
  type ProjectActivityActor,
} from "@/lib/projects/server/activity";
import {
  validateLineageGraphUpdate,
  type NormalizedLineageDraft,
} from "@/lib/projects/shared/lineage";
import { achievementSelect } from "@/lib/projects/server/achievements";
import {
  getCuratedTechStackOptions,
  haveSameIdSet,
  mapProjectTechStack,
  projectTechStackSelect,
  resolveTechStackTaxonomies,
  syncProjectTechStack,
} from "@/lib/projects/server/tech-stack";
import {
  validateProjectMetadata,
  type ValidatedProjectMetadata,
} from "./validation";
import {
  resolveSupervisorFields,
  supervisorOptionSelect,
} from "@/lib/projects/server/supervisor";

function normalizeLineageSignature(
  items: ReadonlyArray<{
    projectId: string;
    relationType: LineageRelationType;
    notes: string | null;
  }>,
): string {
  return JSON.stringify(
    [...items]
      .sort((a, b) => a.projectId.localeCompare(b.projectId))
      .map((item) => [item.projectId, item.relationType, item.notes ?? ""]),
  );
}

export async function getModeratorProjects() {
  const [projects, academicTerms, techStackOptions, supervisors] =
    await Promise.all([
    prisma.project.findMany({
      orderBy: [{ updatedAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        tagline: true,
        description: true,
        academicTermId: true,
        angkatan: true,
        studyLevel: true,
        projectType: true,
        domain: true,
        courseName: true,
        projectSupervisors: {
          select: { supervisor: { select: { id: true, name: true } } },
        },
        publicationStatus: true,
        repoAccess: true,
        repoUrl: true,
        licenseName: true,
        liveDemoUrl: true,
        videoDemoUrl: true,
        createdAt: true,
        updatedAt: true,
        academicTerm: { select: { label: true } },
        taxonomies: projectTechStackSelect,
        incomingLineages: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            relationType: true,
            notes: true,
            sourceProject: {
              select: {
                id: true,
                slug: true,
                title: true,
                angkatan: true,
                publicationStatus: true,
              },
            },
          },
        },
        outgoingLineages: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            relationType: true,
            notes: true,
            targetProject: {
              select: {
                id: true,
                slug: true,
                title: true,
                angkatan: true,
                publicationStatus: true,
              },
            },
          },
        },
        members: {
          where: {
            memberRole: {
              in: [ProjectMemberRole.CREATOR, ProjectMemberRole.CONTRIBUTOR],
            },
          },
          orderBy: { displayOrder: "asc" },
          select: {
            memberRole: true,
            user: { select: { id: true, name: true, email: true } },
          },
        },
        activities: projectActivityListSelection,
        achievements: {
          orderBy: [{ awardedAt: "desc" }, { createdAt: "desc" }],
          select: achievementSelect,
        },
      },
    }),
    prisma.academicTerm.findMany({
      orderBy: [{ startDate: "desc" }],
      select: { id: true, label: true },
    }),
    getCuratedTechStackOptions(),
      prisma.supervisor.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: supervisorOptionSelect(),
      }),
    ]);

  return {
    projects: projects.map(
      ({
        taxonomies,
        incomingLineages,
        outgoingLineages,
        projectSupervisors,
        ...project
      }) => ({
        ...project,
        supervisors: projectSupervisors.map(({ supervisor }) => supervisor),
        techStack: mapProjectTechStack(taxonomies),
        incomingLineages: incomingLineages.map(
          ({ id, relationType, notes, sourceProject }) => ({
            id,
            relationType,
            notes,
            relatedProject: sourceProject,
          }),
        ),
        outgoingLineages: outgoingLineages.map(
          ({ id, relationType, notes, targetProject }) => ({
            id,
            relationType,
            notes,
            relatedProject: targetProject,
          }),
        ),
      }),
    ),
    academicTerms,
    techStackOptions,
    supervisors,
  };
}

export async function updateModeratorProject(
  projectId: string,
  rawInput: Record<string, unknown>,
  actor: ProjectActivityActor,
) {
  return prisma.$transaction(async (tx) => {
    const project = await tx.project.findUnique({
      where: { id: projectId },
      select: {
        id: true,
        publicationStatus: true,
        repoAccess: true,
        title: true,
        tagline: true,
        description: true,
        academicTermId: true,
        angkatan: true,
        studyLevel: true,
        projectType: true,
        domain: true,
        courseName: true,
        projectSupervisors: {
          select: { supervisor: { select: { id: true, name: true } } },
        },
        repoUrl: true,
        licenseName: true,
        liveDemoUrl: true,
        videoDemoUrl: true,
        taxonomies: projectTechStackSelect,
        publishedRevisions: {
          where: { activeProjectId: { not: null } },
          select: { id: true },
          take: 1,
        },
        incomingLineages: {
          select: {
            sourceProjectId: true,
            relationType: true,
            notes: true,
          },
        },
        outgoingLineages: {
          select: {
            targetProjectId: true,
            relationType: true,
            notes: true,
          },
        },
      },
    });
    if (!project) {
      return { ok: false as const, reason: "not-found" as const };
    }

    const validation = validateProjectMetadata(
      rawInput,
      project.repoAccess,
      projectId,
    );
    if (!validation.ok) {
      return {
        ok: false as const,
        reason: "invalid" as const,
        message: validation.message,
      };
    }

    const input: ValidatedProjectMetadata = validation.data;
    const techStack =
      input.techStackIds !== undefined || input.customTechStacks !== undefined
        ? await resolveTechStackTaxonomies(
            tx,
            input.techStackIds ?? [],
            input.customTechStacks ?? [],
          )
        : null;
    if (techStack && !techStack.ok) {
      return {
        ok: false as const,
        reason: "invalid" as const,
        message: techStack.message,
      };
    }

    const supervisorResult = await resolveSupervisorFields(tx, input, {
      allowInactiveIds: project.projectSupervisors.map(
        ({ supervisor }) => supervisor.id,
      ),
    });
    if (!supervisorResult.ok) {
      return {
        ok: false as const,
        reason: "invalid" as const,
        message: supervisorResult.message,
      };
    }

    const updatingLineages =
      input.incomingLineages !== undefined ||
      input.outgoingLineages !== undefined;

    let nextIncomingLineages: NormalizedLineageDraft[] | null = null;
    let nextOutgoingLineages: NormalizedLineageDraft[] | null = null;
    let lineageChanged = false;

    if (updatingLineages) {
      const requestedIncoming = input.incomingLineages;
      const requestedOutgoing = input.outgoingLineages;

      const referencedIds = [
        ...new Set([
          ...(requestedIncoming ?? []).map((item) => item.projectId),
          ...(requestedOutgoing ?? []).map((item) => item.projectId),
        ]),
      ];

      const [referencedProjects, existingEdges] = await Promise.all([
        referencedIds.length > 0
          ? tx.project.findMany({
              where: { id: { in: referencedIds } },
              select: { id: true, publicationStatus: true },
            })
          : Promise.resolve([]),
        tx.projectLineage.findMany({
          select: { sourceProjectId: true, targetProjectId: true },
        }),
      ]);

      const lineageCheck = validateLineageGraphUpdate({
        projectId,
        currentProjectStatus: project.publicationStatus,
        requestedIncoming,
        requestedOutgoing,
        referencedProjects,
        existingEdges,
      });

      if (!lineageCheck.ok) {
        return {
          ok: false as const,
          reason: "invalid" as const,
          message: lineageCheck.message,
        };
      }

      if (requestedIncoming !== undefined) {
        nextIncomingLineages = requestedIncoming;
        const currentSig = normalizeLineageSignature(
          project.incomingLineages.map((item) => ({
            projectId: item.sourceProjectId,
            relationType: item.relationType,
            notes: item.notes,
          })),
        );
        const nextSig = normalizeLineageSignature(requestedIncoming);
        if (currentSig !== nextSig) lineageChanged = true;
      }

      if (requestedOutgoing !== undefined) {
        nextOutgoingLineages = requestedOutgoing;
        const currentSig = normalizeLineageSignature(
          project.outgoingLineages.map((item) => ({
            projectId: item.targetProjectId,
            relationType: item.relationType,
            notes: item.notes,
          })),
        );
        const nextSig = normalizeLineageSignature(requestedOutgoing);
        if (currentSig !== nextSig) lineageChanged = true;
      }
    }

    const data = {
      title: input.title,
      tagline: input.tagline ?? null,
      description: input.description,
      academicTermId: input.academicTermId,
      studyLevel: input.studyLevel,
      projectType: input.projectType,
      domain: input.domain ?? null,
      courseName: input.courseName ?? null,
      repoUrl: input.repoUrl ?? null,
      licenseName: input.licenseName ?? null,
      liveDemoUrl: input.liveDemoUrl ?? null,
      videoDemoUrl: input.videoDemoUrl ?? null,
    };
    const existingTechStackIds = project.taxonomies.map(
      (item) => item.taxonomy.id,
    );
    const techStackChanged =
      techStack?.ok === true &&
      !haveSameIdSet(existingTechStackIds, techStack.ids);

    const existingSupervisorIds = project.projectSupervisors.map(
      ({ supervisor }) => supervisor.id,
    );
    const nextSupervisorIds = input.supervisorIds ?? existingSupervisorIds;
    const supervisorsChanged = !haveSameIdSet(
      existingSupervisorIds,
      nextSupervisorIds,
    );

    const changedFields = [
      ...(Object.keys(data) as Array<keyof typeof data>).filter(
        (field) => project[field] !== data[field],
      ),
      ...(techStackChanged ? ["techStack"] : []),
      ...(lineageChanged ? ["lineage"] : []),
      ...(supervisorsChanged ? ["supervisors"] : []),
    ];
    if (changedFields.length === 0) {
      return { ok: true as const };
    }

    if (project.publishedRevisions.length > 0) {
      return {
        ok: false as const,
        reason: "invalid" as const,
        message:
          "Selesaikan pengajuan perubahan proyek terbit di panel dosen sebelum moderator mengubah metadata.",
      };
    }

    await tx.project.update({
      where: { id: projectId },
      data,
    });
    if (supervisorsChanged) {
      await tx.projectSupervisor.deleteMany({ where: { projectId } });
      if (nextSupervisorIds.length > 0) {
        await tx.projectSupervisor.createMany({
          data: nextSupervisorIds.map((supervisorId) => ({
            projectId,
            supervisorId,
          })),
        });
      }
    }
    if (techStack?.ok) {
      await syncProjectTechStack(tx, projectId, techStack.ids);
    }
    if (nextIncomingLineages !== null) {
      await tx.projectLineage.deleteMany({
        where: { targetProjectId: projectId },
      });
      if (nextIncomingLineages.length > 0) {
        await tx.projectLineage.createMany({
          data: nextIncomingLineages.map((item) => ({
            sourceProjectId: item.projectId,
            targetProjectId: projectId,
            relationType: item.relationType,
            notes: item.notes,
          })),
        });
      }
    }
    if (nextOutgoingLineages !== null) {
      await tx.projectLineage.deleteMany({
        where: { sourceProjectId: projectId },
      });
      if (nextOutgoingLineages.length > 0) {
        await tx.projectLineage.createMany({
          data: nextOutgoingLineages.map((item) => ({
            sourceProjectId: projectId,
            targetProjectId: item.projectId,
            relationType: item.relationType,
            notes: item.notes,
          })),
        });
      }
    }
    await recordProjectActivity(tx, {
      projectId,
      actor,
      activityType: ProjectActivityType.METADATA_UPDATED,
      changedFields,
    });

    return { ok: true as const };
  });
}

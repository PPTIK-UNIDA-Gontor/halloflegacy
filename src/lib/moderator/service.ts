import "server-only";

import { ProjectActivityType, ProjectMemberRole } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import {
  projectActivityListSelection,
  recordProjectActivity,
  type ProjectActivityActor,
} from "@/lib/projects/activity";
import {
  validateProjectMetadata,
  type ProjectMetadataInput,
} from "./validation";

export async function getModeratorProjects() {
  const [projects, academicTerms] = await Promise.all([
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
        supervisorName: true,
        publicationStatus: true,
        repoAccess: true,
        repoUrl: true,
        licenseName: true,
        liveDemoUrl: true,
        videoDemoUrl: true,
        createdAt: true,
        updatedAt: true,
        academicTerm: { select: { label: true } },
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
      },
    }),
    prisma.academicTerm.findMany({
      orderBy: [{ startDate: "desc" }, { semesterNumber: "desc" }],
      select: { id: true, label: true },
    }),
  ]);

  return { projects, academicTerms };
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
        supervisorName: true,
        repoUrl: true,
        licenseName: true,
        liveDemoUrl: true,
        videoDemoUrl: true,
      },
    });
    if (!project) {
      return { ok: false as const, reason: "not-found" as const };
    }

    const validation = validateProjectMetadata(rawInput, project.repoAccess);
    if (!validation.ok) {
      return {
        ok: false as const,
        reason: "invalid" as const,
        message: validation.message,
      };
    }

    const input: ProjectMetadataInput = validation.data;
    const data = {
      title: input.title,
      tagline: input.tagline ?? null,
      description: input.description,
      academicTermId: input.academicTermId,
      angkatan: input.angkatan,
      studyLevel: input.studyLevel,
      projectType: input.projectType,
      domain: input.domain ?? null,
      courseName: input.courseName ?? null,
      supervisorName: input.supervisorName ?? null,
      repoUrl: input.repoUrl ?? null,
      licenseName: input.licenseName ?? null,
      liveDemoUrl: input.liveDemoUrl ?? null,
      videoDemoUrl: input.videoDemoUrl ?? null,
    };
    const changedFields = (Object.keys(data) as Array<keyof typeof data>).filter(
      (field) => project[field] !== data[field],
    );
    if (changedFields.length === 0) {
      return { ok: true as const };
    }

    await tx.project.update({
      where: { id: projectId },
      data,
    });
    await recordProjectActivity(tx, {
      projectId,
      actor,
      activityType: ProjectActivityType.METADATA_UPDATED,
      changedFields,
    });

    return { ok: true as const };
  });
}

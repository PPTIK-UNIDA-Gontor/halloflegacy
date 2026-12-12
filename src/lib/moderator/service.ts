import "server-only";

import { ProjectMemberRole } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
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
) {
  return prisma.$transaction(async (tx) => {
    const project = await tx.project.findUnique({
      where: { id: projectId },
      select: { id: true, repoAccess: true },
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
    await tx.project.update({
      where: { id: projectId },
      data: {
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
      },
    });

    return { ok: true as const };
  });
}

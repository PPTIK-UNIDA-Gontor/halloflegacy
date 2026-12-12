import "server-only";

import { ProjectActivityType, ProjectMemberRole } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import {
  projectActivityListSelection,
  recordProjectActivity,
  type ProjectActivityActor,
} from "@/lib/projects/activity";
import {
  getCuratedTechStackOptions,
  haveSameIdSet,
  mapProjectTechStack,
  projectTechStackSelect,
  resolveTechStackTaxonomies,
  syncProjectTechStack,
} from "@/lib/projects/tech-stack-server";
import {
  validateProjectMetadata,
  type ProjectMetadataInput,
} from "./validation";

export async function getModeratorProjects() {
  const [projects, academicTerms, techStackOptions] = await Promise.all([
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
        taxonomies: projectTechStackSelect,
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
    getCuratedTechStackOptions(),
  ]);

  return {
    projects: projects.map(({ taxonomies, ...project }) => ({
      ...project,
      techStack: mapProjectTechStack(taxonomies),
    })),
    academicTerms,
    techStackOptions,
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
        taxonomies: projectTechStackSelect,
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
    const existingTechStackIds = project.taxonomies.map(
      (item) => item.taxonomy.id,
    );
    const techStackChanged =
      techStack?.ok === true &&
      !haveSameIdSet(existingTechStackIds, techStack.ids);

    const changedFields = [
      ...(Object.keys(data) as Array<keyof typeof data>).filter(
        (field) => project[field] !== data[field],
      ),
      ...(techStackChanged ? ["techStack"] : []),
    ];
    if (changedFields.length === 0) {
      return { ok: true as const };
    }

    await tx.project.update({
      where: { id: projectId },
      data,
    });
    if (techStack?.ok) {
      await syncProjectTechStack(tx, projectId, techStack.ids);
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

import "server-only";

import {
  ProjectMemberRole,
  PublicationStatus,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import type { LecturerReviewInput } from "./validation";

export async function getLecturerProjects() {
  const projects = await prisma.project.findMany({
    orderBy: [{ updatedAt: "desc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      tagline: true,
      description: true,
      angkatan: true,
      studyLevel: true,
      projectType: true,
      domain: true,
      courseName: true,
      supervisorName: true,
      publicationStatus: true,
      reviewNote: true,
      reviewedAt: true,
      repoAccess: true,
      repoUrl: true,
      licenseName: true,
      accessReason: true,
      isRepoArchived: true,
      liveDemoUrl: true,
      videoDemoUrl: true,
      createdAt: true,
      updatedAt: true,
      academicTerm: { select: { label: true } },
      members: {
        where: {
          memberRole: {
            in: [
              ProjectMemberRole.CREATOR,
              ProjectMemberRole.CONTRIBUTOR,
              ProjectMemberRole.SUPERVISOR,
            ],
          },
        },
        orderBy: { displayOrder: "asc" },
        select: {
          memberRole: true,
          user: { select: { id: true, name: true, email: true } },
        },
      },
    },
  });

  const stats = {
    total: projects.length,
    pendingReview: projects.filter(
      (project) => project.publicationStatus === "PENDING_REVIEW",
    ).length,
    revisionRequested: projects.filter(
      (project) => project.publicationStatus === "REVISION_REQUESTED",
    ).length,
    published: projects.filter(
      (project) => project.publicationStatus === "PUBLISHED",
    ).length,
    archived: projects.filter(
      (project) => project.publicationStatus === "ARCHIVED",
    ).length,
    unavailable: projects.filter(
      (project) => project.publicationStatus === "UNAVAILABLE",
    ).length,
  };

  return { projects, stats };
}

export async function reviewProject(
  projectId: string,
  input: LecturerReviewInput,
) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.project.updateMany({
      where: {
        id: projectId,
        publicationStatus: PublicationStatus.PENDING_REVIEW,
      },
      data: {
        publicationStatus: input.publicationStatus,
        repoAccess: input.repoAccess,
        accessReason: input.accessReason,
        isRepoArchived: input.isRepoArchived,
        reviewNote: input.reviewNote,
        reviewedAt: new Date(),
        repoLastCheckedAt: new Date(),
      },
    });

    if (updated.count === 0) {
      const exists = await tx.project.findUnique({
        where: { id: projectId },
        select: { id: true },
      });
      return {
        ok: false as const,
        reason: exists ? ("already-reviewed" as const) : ("not-found" as const),
      };
    }

    return { ok: true as const };
  });
}

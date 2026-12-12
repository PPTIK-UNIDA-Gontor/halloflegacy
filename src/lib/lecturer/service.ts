import "server-only";

import {
  ProjectMemberRole,
  ProjectActivityType,
  PublicationStatus,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import {
  projectActivityListSelection,
  recordProjectActivity,
  type ProjectActivityActor,
} from "@/lib/projects/activity";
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
      activities: projectActivityListSelection,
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
  actor: ProjectActivityActor,
) {
  return prisma.$transaction(async (tx) => {
    const previousReviewValues = await tx.project.findFirst({
      where: {
        id: projectId,
        publicationStatus: PublicationStatus.PENDING_REVIEW,
      },
      select: {
        repoAccess: true,
        accessReason: true,
        isRepoArchived: true,
        members: {
          where: { memberRole: ProjectMemberRole.CREATOR },
          select: { userId: true },
          take: 1,
        },
      },
    });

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

    const activityTypeByStatus = {
      REVISION_REQUESTED: ProjectActivityType.REVISION_REQUESTED,
      PUBLISHED: ProjectActivityType.PUBLISHED,
      ARCHIVED: ProjectActivityType.ARCHIVED,
      UNAVAILABLE: ProjectActivityType.MARKED_UNAVAILABLE,
    } satisfies Record<LecturerReviewInput["publicationStatus"], ProjectActivityType>;
    const changedFields = previousReviewValues
      ? [
          ...(previousReviewValues.repoAccess !== input.repoAccess
            ? ["repoAccess"]
            : []),
          ...(previousReviewValues.accessReason !== input.accessReason
            ? ["accessReason"]
            : []),
          ...(previousReviewValues.isRepoArchived !== input.isRepoArchived
            ? ["isRepoArchived"]
            : []),
        ]
      : [];

    const activity = await recordProjectActivity(tx, {
      projectId,
      actor,
      activityType: activityTypeByStatus[input.publicationStatus],
      fromStatus: PublicationStatus.PENDING_REVIEW,
      toStatus: input.publicationStatus,
      note: input.reviewNote,
      changedFields,
    });

    const creatorId = previousReviewValues?.members[0]?.userId;
    if (creatorId) {
      await tx.projectNotification.create({
        data: {
          userId: creatorId,
          projectActivityId: activity.id,
        },
      });
    }

    return { ok: true as const };
  });
}

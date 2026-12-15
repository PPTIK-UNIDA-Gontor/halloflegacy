import "server-only";

import {
  ProjectAchievementVerificationStatus,
  ProjectMemberRole,
  ProjectActivityType,
  PublicationStatus,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { recomputeSystemNominations } from "@/lib/nominations/service";
import {
  projectActivityListSelection,
  recordProjectActivity,
  type ProjectActivityActor,
} from "@/lib/projects/server/activity";
import { recomputeRankingSnapshots } from "@/lib/ranking/service";
import type {
  PublishedProjectRevisionDiffEntry,
  PublishedProjectRevisionSnapshot,
} from "@/lib/projects/shared/revision";
import {
  canLecturerTransition,
  lecturerActionRequiresNote,
  type LecturerReviewInput,
} from "./validation";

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
      projectSupervisors: {
        select: { supervisor: { select: { name: true } } },
      },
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
      achievements: {
        orderBy: [{ awardedAt: "desc" }, { createdAt: "desc" }],
        select: {
          id: true,
          title: true,
          organizer: true,
          level: true,
          category: true,
          placementLabel: true,
          placementRank: true,
          awardedAt: true,
          description: true,
          evidenceUrl: true,
          verificationStatus: true,
          lecturerVerificationNote: true,
          lecturerReviewedAt: true,
          createdAt: true,
          updatedAt: true,
          submittedBy: {
            select: { id: true, name: true, email: true },
          },
        },
      },
      publishedRevisions: {
        where: { activeProjectId: { not: null } },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          id: true,
          status: true,
          snapshotJson: true,
          diffJson: true,
          changedFields: true,
          lecturerNote: true,
          lecturerReviewedAt: true,
          createdAt: true,
          updatedAt: true,
          submittedBy: {
            select: { id: true, name: true, email: true },
          },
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
    pendingAchievements: projects.reduce(
      (count, project) =>
        count +
        project.achievements.filter(
          (achievement) =>
            achievement.verificationStatus ===
            ProjectAchievementVerificationStatus.PENDING,
        ).length,
      0,
    ),
    pendingProjectRevisions: projects.filter(
      (project) =>
        project.publishedRevisions[0]?.status === "PENDING_REVIEW",
    ).length,
  };

  const mappedProjects = projects.map(
    ({ projectSupervisors, publishedRevisions, ...project }) => {
      const pendingRevision = publishedRevisions[0];

      return {
        ...project,
        supervisors: projectSupervisors.map(({ supervisor }) => supervisor.name),
        pendingRevision: pendingRevision
          ? {
              id: pendingRevision.id,
              status: pendingRevision.status,
              snapshot: pendingRevision.snapshotJson as unknown as PublishedProjectRevisionSnapshot,
              diff: pendingRevision.diffJson as unknown as PublishedProjectRevisionDiffEntry[],
              changedFields: pendingRevision.changedFields,
              lecturerNote: pendingRevision.lecturerNote,
              lecturerReviewedAt:
                pendingRevision.lecturerReviewedAt?.toISOString() ?? null,
              submittedAt: pendingRevision.createdAt.toISOString(),
              updatedAt: pendingRevision.updatedAt.toISOString(),
              submittedBy: pendingRevision.submittedBy,
            }
          : null,
      };
    },
  );

  return { projects: mappedProjects, stats };
}

export async function reviewProject(
  projectId: string,
  input: LecturerReviewInput,
  actor: ProjectActivityActor,
) {
  return prisma.$transaction(async (tx) => {
    const project = await tx.project.findUnique({
      where: { id: projectId },
      select: {
        id: true,
        publicationStatus: true,
        academicTermId: true,
        repoAccess: true,
        accessReason: true,
        isRepoArchived: true,
        members: {
          where: { memberRole: ProjectMemberRole.CREATOR },
          select: { userId: true },
          take: 1,
        },
        publishedRevisions: {
          where: { activeProjectId: { not: null } },
          select: { id: true, status: true },
          take: 1,
        },
      },
    });

    if (!project) {
      return { ok: false as const, reason: "not-found" as const };
    }

    const fromStatus = project.publicationStatus;

    if (!canLecturerTransition(fromStatus, input.publicationStatus)) {
      return {
        ok: false as const,
        reason: "invalid-transition" as const,
        fromStatus,
      };
    }

    if (
      lecturerActionRequiresNote(fromStatus, input.publicationStatus) &&
      !input.reviewNote
    ) {
      return {
        ok: false as const,
        reason: "note-required" as const,
        fromStatus,
      };
    }

    if (
      fromStatus === PublicationStatus.PUBLISHED &&
      project.publishedRevisions.length > 0
    ) {
      return {
        ok: false as const,
        reason: "pending-revision" as const,
        fromStatus,
      };
    }

    const updated = await tx.project.updateMany({
      where: {
        id: projectId,
        publicationStatus: fromStatus,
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
      return {
        ok: false as const,
        reason: "invalid-transition" as const,
        fromStatus,
      };
    }

    const activityTypeByStatus = {
      REVISION_REQUESTED: ProjectActivityType.REVISION_REQUESTED,
      PUBLISHED: ProjectActivityType.PUBLISHED,
      ARCHIVED: ProjectActivityType.ARCHIVED,
      UNAVAILABLE: ProjectActivityType.MARKED_UNAVAILABLE,
    } satisfies Record<LecturerReviewInput["publicationStatus"], ProjectActivityType>;
    const changedFields = [
      ...(project.repoAccess !== input.repoAccess ? ["repoAccess"] : []),
      ...(project.accessReason !== input.accessReason
        ? ["accessReason"]
        : []),
      ...(project.isRepoArchived !== input.isRepoArchived
        ? ["isRepoArchived"]
        : []),
    ];

    const activity = await recordProjectActivity(tx, {
      projectId,
      actor,
      activityType: activityTypeByStatus[input.publicationStatus],
      fromStatus,
      toStatus: input.publicationStatus,
      note: input.reviewNote,
      changedFields,
    });

    const creatorId = project.members[0]?.userId;
    if (creatorId) {
      await tx.projectNotification.create({
        data: {
          userId: creatorId,
          projectActivityId: activity.id,
        },
      });
    }

    const involvesPublication =
      fromStatus === PublicationStatus.PUBLISHED ||
      input.publicationStatus === PublicationStatus.PUBLISHED;
    if (involvesPublication) {
      await recomputeRankingSnapshots(tx, {
        academicTermId: project.academicTermId,
      });
      await recomputeSystemNominations(tx);
    }

    return { ok: true as const };
  });
}

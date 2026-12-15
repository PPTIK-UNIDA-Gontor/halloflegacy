import "server-only";

import {
  ProjectMemberRole,
  PublicationStatus,
  PublishedProjectRevisionStatus,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import type { LecturerPublishedRevisionReviewInput } from "@/lib/lecturer/validation";
import { recomputeSystemNominations } from "@/lib/nominations/service";
import {
  resolveCollaborators,
  saveInvitations,
} from "@/lib/projects/service";
import { recordProjectActivity, type ProjectActivityActor } from "@/lib/projects/server/activity";
import { resolveSupervisorFields } from "@/lib/projects/server/supervisor";
import {
  resolveTechStackTaxonomies,
  syncProjectTechStack,
} from "@/lib/projects/server/tech-stack";
import { recomputeRankingSnapshots } from "@/lib/ranking/service";
import type { PublishedProjectRevisionSnapshot } from "@/lib/projects/shared/revision";

type PublishedRevisionFailure = {
  ok: false;
  status: number;
  message: string;
};

export async function reviewPublishedProjectRevision(
  actor: ProjectActivityActor,
  projectId: string,
  input: LecturerPublishedRevisionReviewInput,
) {
  return prisma.$transaction(async (tx) => {
    const revision = await tx.publishedProjectRevision.findFirst({
      where: { activeProjectId: projectId },
      select: {
        id: true,
        status: true,
        snapshotJson: true,
        changedFields: true,
        project: {
          select: {
            id: true,
            academicTermId: true,
            publicationStatus: true,
            projectSupervisors: {
              select: { supervisorId: true },
            },
            members: {
              where: { memberRole: ProjectMemberRole.CREATOR },
              select: {
                userId: true,
                user: { select: { email: true } },
              },
              take: 1,
            },
            invitations: {
              where: {
                acceptedAt: null,
                expiresAt: { gt: new Date() },
              },
              select: { email: true },
            },
          },
        },
      },
    });

    if (!revision) {
      return {
        ok: false as const,
        status: 404,
        message: "Pengajuan perubahan proyek tidak ditemukan.",
      } satisfies PublishedRevisionFailure;
    }

    if (revision.project.publicationStatus !== PublicationStatus.PUBLISHED) {
      return {
        ok: false as const,
        status: 409,
        message: "Perubahan hanya dapat diputuskan saat proyek masih terbit.",
      } satisfies PublishedRevisionFailure;
    }

    if (
      revision.status !== PublishedProjectRevisionStatus.PENDING_REVIEW
    ) {
      return {
        ok: false as const,
        status: 409,
        message:
          "Pengajuan perubahan sudah diputuskan. Muat ulang panel dosen lalu coba lagi.",
      } satisfies PublishedRevisionFailure;
    }

    if (input.decision !== "APPLIED" && !input.note) {
      return {
        ok: false as const,
        status: 400,
        message:
          "Catatan wajib diisi saat menolak atau meminta revisi perubahan proyek.",
      } satisfies PublishedRevisionFailure;
    }

    const creator = revision.project.members[0];
    const creatorId = creator?.userId;
    const creatorEmail = creator?.user.email;
    const reviewedAt = new Date();
    const revisionId = revision.id;
    const revisionChangedFields = revision.changedFields;

    async function markRevisionDecided() {
      const updated = await tx.publishedProjectRevision.updateMany({
        where: {
          id: revisionId,
          status: PublishedProjectRevisionStatus.PENDING_REVIEW,
        },
        data: {
          status: input.decision,
          activeProjectId:
            input.decision ===
            PublishedProjectRevisionStatus.REVISION_REQUESTED
              ? projectId
              : null,
          lecturerNote: input.note,
          lecturerReviewedByUserId: actor.id,
          lecturerReviewedAt: reviewedAt,
        },
      });

      if (updated.count === 0) {
        throw new Error("Pengajuan perubahan berubah. Muat ulang panel dosen.");
      }
    }

    async function recordDecisionAndNotify() {
      const activityType =
        input.decision === "APPLIED"
          ? "PUBLISHED_REVISION_APPLIED"
          : input.decision === "REJECTED"
            ? "PUBLISHED_REVISION_REJECTED"
            : "PUBLISHED_REVISION_CHANGES_REQUESTED";

      const activity = await recordProjectActivity(tx, {
        projectId,
        actor,
        activityType,
        fromStatus: PublicationStatus.PUBLISHED,
        toStatus: PublicationStatus.PUBLISHED,
        note: input.note,
        changedFields: revisionChangedFields,
      });

      if (creatorId) {
        await tx.projectNotification.create({
          data: {
            userId: creatorId,
            projectActivityId: activity.id,
          },
        });
      }
    }

    if (input.decision !== "APPLIED") {
      await markRevisionDecided();
      await recordDecisionAndNotify();
      return { ok: true as const };
    }

    if (!creatorId || !creatorEmail) {
      return {
        ok: false as const,
        status: 409,
        message: "Penginisiasi proyek tidak ditemukan.",
      } satisfies PublishedRevisionFailure;
    }

    const snapshot = revision.snapshotJson as unknown as PublishedProjectRevisionSnapshot;

    const academicTerm = await tx.academicTerm.findUnique({
      where: { id: snapshot.academicTermId },
      select: { id: true },
    });
    if (!academicTerm) {
      return {
        ok: false as const,
        status: 400,
        message: "Term akademik pada pengajuan perubahan sudah tidak tersedia.",
      } satisfies PublishedRevisionFailure;
    }

    const supervisorResult = await resolveSupervisorFields(
      tx,
      { supervisorIds: snapshot.supervisorIds },
      {
        allowInactiveIds: revision.project.projectSupervisors.map(
          (item) => item.supervisorId,
        ),
      },
    );
    if (!supervisorResult.ok) {
      return {
        ok: false as const,
        status: 400,
        message: supervisorResult.message,
      } satisfies PublishedRevisionFailure;
    }

    const collaborators = await resolveCollaborators(
      tx,
      snapshot.collaboratorIds,
      snapshot.collaboratorEmails,
      { id: creatorId, email: creatorEmail },
      revision.project.invitations.map((invitation) => invitation.email),
    );
    if (!collaborators.ok) {
      return {
        ok: false as const,
        status: 400,
        message: collaborators.message,
      } satisfies PublishedRevisionFailure;
    }

    const techStack = await resolveTechStackTaxonomies(
      tx,
      snapshot.techStackIds,
      snapshot.customTechStacks,
    );
    if (!techStack.ok) {
      return {
        ok: false as const,
        status: 400,
        message: techStack.message,
      } satisfies PublishedRevisionFailure;
    }

    await markRevisionDecided();

    await tx.project.update({
      where: { id: projectId },
      data: {
        title: snapshot.title,
        tagline: snapshot.tagline,
        description: snapshot.description,
        academicTermId: snapshot.academicTermId,
        studyLevel: snapshot.studyLevel,
        projectType: snapshot.projectType,
        domain: snapshot.domain,
        courseName: snapshot.courseName,
        repoAccess: snapshot.repoAccess,
        repoUrl: snapshot.repoUrl,
        licenseName: snapshot.licenseName,
        liveDemoUrl: snapshot.liveDemoUrl,
        videoDemoUrl: snapshot.videoDemoUrl,
      },
    });

    await syncProjectTechStack(tx, projectId, techStack.ids);

    await tx.projectSupervisor.deleteMany({ where: { projectId } });
    if (supervisorResult.data.supervisors.length > 0) {
      await tx.projectSupervisor.createMany({
        data: supervisorResult.data.supervisors.map((supervisor) => ({
          projectId,
          supervisorId: supervisor.id,
        })),
      });
    }

    await tx.projectMember.deleteMany({
      where: {
        projectId,
        memberRole: ProjectMemberRole.CONTRIBUTOR,
        ...(collaborators.memberIds.length > 0
          ? { userId: { notIn: collaborators.memberIds } }
          : {}),
      },
    });
    if (collaborators.memberIds.length > 0) {
      await tx.projectMember.createMany({
        data: collaborators.memberIds.map((userId, index) => ({
          projectId,
          userId,
          memberRole: ProjectMemberRole.CONTRIBUTOR,
          displayOrder: index + 1,
        })),
        skipDuplicates: true,
      });
    }

    await tx.projectInvitation.deleteMany({
      where: {
        projectId,
        acceptedAt: null,
        ...(collaborators.pendingEmails.length > 0
          ? {
              OR: [
                { expiresAt: { lte: new Date() } },
                { email: { notIn: collaborators.pendingEmails } },
              ],
            }
          : {}),
      },
    });
    await saveInvitations(tx, projectId, collaborators.invitations);

    await recordDecisionAndNotify();

    await recomputeRankingSnapshots(tx, {
      academicTermId: revision.project.academicTermId,
    });
    if (snapshot.academicTermId !== revision.project.academicTermId) {
      await recomputeRankingSnapshots(tx, {
        academicTermId: snapshot.academicTermId,
      });
    }
    await recomputeSystemNominations(tx);

    return { ok: true as const };
  });
}

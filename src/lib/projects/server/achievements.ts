import "server-only";

import {
  ProjectAchievementVerificationStatus,
  ProjectMemberRole,
  type Prisma,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import type { LecturerAchievementReviewInput } from "@/lib/lecturer/validation";
import type { StudentProjectAchievement } from "@/lib/projects/client";
import {
  recordProjectActivity,
  type ProjectActivityActor,
} from "@/lib/projects/server/activity";
import {
  MAX_PROJECT_ACHIEVEMENTS,
  getProjectAchievementDuplicateKey,
  type ProjectAchievementInput,
} from "@/lib/projects/shared/achievements";

export const achievementSelect = {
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
} satisfies Prisma.ProjectAchievementSelect;

type AchievementRecord = Prisma.ProjectAchievementGetPayload<{
  select: typeof achievementSelect;
}>;

type AchievementFailure = { ok: false; status: number; message: string };

function toStudentAchievement(
  achievement: AchievementRecord,
): StudentProjectAchievement {
  return {
    id: achievement.id,
    title: achievement.title,
    organizer: achievement.organizer,
    level: achievement.level,
    category: achievement.category,
    placementLabel: achievement.placementLabel,
    placementRank: achievement.placementRank,
    awardedAt: achievement.awardedAt.toISOString(),
    description: achievement.description,
    evidenceUrl: achievement.evidenceUrl,
    verificationStatus: achievement.verificationStatus,
    lecturerVerificationNote: achievement.lecturerVerificationNote,
    lecturerReviewedAt: achievement.lecturerReviewedAt?.toISOString() ?? null,
    createdAt: achievement.createdAt.toISOString(),
    updatedAt: achievement.updatedAt.toISOString(),
  };
}

function achievementData(input: ProjectAchievementInput) {
  return {
    title: input.title,
    organizer: input.organizer,
    level: input.level,
    category: input.category,
    placementLabel: input.placementLabel,
    placementRank: input.placementRank ?? null,
    awardedAt: new Date(input.awardedAt),
    description: input.description ?? null,
    evidenceUrl: input.evidenceUrl,
  };
}

async function findCreatorProject(
  tx: Prisma.TransactionClient,
  actor: ProjectActivityActor,
  projectId: string,
) {
  return tx.project.findFirst({
    where: {
      id: projectId,
      members: {
        some: {
          userId: actor.id,
          memberRole: ProjectMemberRole.CREATOR,
        },
      },
    },
    select: { id: true, title: true },
  });
}

async function hasDuplicateAchievement(
  tx: Prisma.TransactionClient,
  projectId: string,
  input: ProjectAchievementInput,
  excludeAchievementId?: string,
): Promise<boolean> {
  const existing = await tx.projectAchievement.findMany({
    where: {
      projectId,
      ...(excludeAchievementId ? { id: { not: excludeAchievementId } } : {}),
    },
    select: {
      title: true,
      organizer: true,
      placementLabel: true,
      awardedAt: true,
    },
  });
  const key = getProjectAchievementDuplicateKey(input);
  return existing.some(
    (achievement) => getProjectAchievementDuplicateKey(achievement) === key,
  );
}

export async function createStudentProjectAchievement(
  actor: ProjectActivityActor,
  projectId: string,
  input: ProjectAchievementInput,
) {
  return prisma.$transaction(async (tx) => {
    const project = await findCreatorProject(tx, actor, projectId);
    if (!project) {
      return {
        ok: false as const,
        status: 404,
        message: "Proyek tidak ditemukan.",
      } satisfies AchievementFailure;
    }

    const count = await tx.projectAchievement.count({
      where: { projectId },
    });
    if (count >= MAX_PROJECT_ACHIEVEMENTS) {
      return {
        ok: false as const,
        status: 400,
        message: `Maksimal ${MAX_PROJECT_ACHIEVEMENTS} penghargaan untuk satu proyek.`,
      } satisfies AchievementFailure;
    }

    if (await hasDuplicateAchievement(tx, projectId, input)) {
      return {
        ok: false as const,
        status: 409,
        message: "Penghargaan yang sama sudah diajukan untuk proyek ini.",
      } satisfies AchievementFailure;
    }

    const achievement = await tx.projectAchievement.create({
      data: {
        ...achievementData(input),
        projectId,
        submittedByUserId: actor.id,
        verificationStatus: ProjectAchievementVerificationStatus.PENDING,
      },
      select: achievementSelect,
    });

    await recordProjectActivity(tx, {
      projectId,
      actor,
      activityType: "ACHIEVEMENT_SUBMITTED",
      note: achievement.title,
      changedFields: ["achievements"],
    });

    return { ok: true as const, achievement: toStudentAchievement(achievement) };
  });
}

export async function updateStudentProjectAchievement(
  actor: ProjectActivityActor,
  projectId: string,
  achievementId: string,
  input: ProjectAchievementInput,
) {
  return prisma.$transaction(async (tx) => {
    const project = await findCreatorProject(tx, actor, projectId);
    if (!project) {
      return {
        ok: false as const,
        status: 404,
        message: "Proyek tidak ditemukan.",
      } satisfies AchievementFailure;
    }

    const existing = await tx.projectAchievement.findFirst({
      where: { id: achievementId, projectId },
      select: { id: true, verificationStatus: true },
    });
    if (!existing) {
      return {
        ok: false as const,
        status: 404,
        message: "Penghargaan tidak ditemukan.",
      } satisfies AchievementFailure;
    }
    if (
      existing.verificationStatus ===
      ProjectAchievementVerificationStatus.VERIFIED
    ) {
      return {
        ok: false as const,
        status: 409,
        message: "Penghargaan terverifikasi tidak dapat diubah oleh mahasiswa.",
      } satisfies AchievementFailure;
    }

    if (await hasDuplicateAchievement(tx, projectId, input, achievementId)) {
      return {
        ok: false as const,
        status: 409,
        message: "Penghargaan yang sama sudah diajukan untuk proyek ini.",
      } satisfies AchievementFailure;
    }

    const updated = await tx.projectAchievement.updateMany({
      where: {
        id: achievementId,
        projectId,
        verificationStatus: {
          not: ProjectAchievementVerificationStatus.VERIFIED,
        },
      },
      data: {
        ...achievementData(input),
        verificationStatus: ProjectAchievementVerificationStatus.PENDING,
        lecturerVerificationNote: null,
        lecturerReviewedByUserId: null,
        lecturerReviewedAt: null,
      },
    });
    if (updated.count === 0) {
      return {
        ok: false as const,
        status: 409,
        message: "Penghargaan berubah. Muat ulang halaman lalu coba lagi.",
      } satisfies AchievementFailure;
    }

    const achievement = await tx.projectAchievement.findUniqueOrThrow({
      where: { id: achievementId },
      select: achievementSelect,
    });

    await recordProjectActivity(tx, {
      projectId,
      actor,
      activityType:
        existing.verificationStatus === ProjectAchievementVerificationStatus.PENDING
          ? "ACHIEVEMENT_UPDATED"
          : "ACHIEVEMENT_SUBMITTED",
      note: achievement.title,
      changedFields: ["achievements"],
    });

    return { ok: true as const, achievement: toStudentAchievement(achievement) };
  });
}

export async function deleteStudentProjectAchievement(
  actor: ProjectActivityActor,
  projectId: string,
  achievementId: string,
) {
  return prisma.$transaction(async (tx) => {
    const project = await findCreatorProject(tx, actor, projectId);
    if (!project) {
      return {
        ok: false as const,
        status: 404,
        message: "Proyek tidak ditemukan.",
      } satisfies AchievementFailure;
    }

    const existing = await tx.projectAchievement.findFirst({
      where: { id: achievementId, projectId },
      select: {
        id: true,
        title: true,
        verificationStatus: true,
      },
    });
    if (!existing) {
      return {
        ok: false as const,
        status: 404,
        message: "Penghargaan tidak ditemukan.",
      } satisfies AchievementFailure;
    }
    if (
      existing.verificationStatus ===
      ProjectAchievementVerificationStatus.VERIFIED
    ) {
      return {
        ok: false as const,
        status: 409,
        message: "Penghargaan terverifikasi tidak dapat dihapus oleh mahasiswa.",
      } satisfies AchievementFailure;
    }

    const deleted = await tx.projectAchievement.deleteMany({
      where: {
        id: achievementId,
        projectId,
        verificationStatus: {
          not: ProjectAchievementVerificationStatus.VERIFIED,
        },
      },
    });
    if (deleted.count === 0) {
      return {
        ok: false as const,
        status: 409,
        message: "Penghargaan berubah. Muat ulang halaman lalu coba lagi.",
      } satisfies AchievementFailure;
    }

    await recordProjectActivity(tx, {
      projectId,
      actor,
      activityType: "ACHIEVEMENT_REMOVED",
      note: existing.title,
      changedFields: ["achievements"],
    });

    return { ok: true as const };
  });
}

export async function updateModeratorProjectAchievement(
  actor: ProjectActivityActor,
  projectId: string,
  achievementId: string,
  input: ProjectAchievementInput,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.projectAchievement.findFirst({
      where: { id: achievementId, projectId },
      select: { id: true },
    });
    if (!existing) {
      return {
        ok: false as const,
        status: 404,
        message: "Penghargaan tidak ditemukan.",
      } satisfies AchievementFailure;
    }

    if (await hasDuplicateAchievement(tx, projectId, input, achievementId)) {
      return {
        ok: false as const,
        status: 409,
        message: "Penghargaan yang sama sudah ada pada proyek ini.",
      } satisfies AchievementFailure;
    }

    // Sengaja tidak menyentuh verificationStatus/lecturerReviewed* agar
    // koreksi moderator langsung berlaku tanpa verifikasi ulang dosen.
    const achievement = await tx.projectAchievement.update({
      where: { id: achievementId },
      data: achievementData(input),
      select: achievementSelect,
    });

    await recordProjectActivity(tx, {
      projectId,
      actor,
      activityType: "ACHIEVEMENT_UPDATED",
      note: achievement.title,
      changedFields: ["achievements"],
    });

    return { ok: true as const, achievement: toStudentAchievement(achievement) };
  });
}

export async function reviewProjectAchievement(
  actor: ProjectActivityActor,
  achievementId: string,
  input: LecturerAchievementReviewInput,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.projectAchievement.findUnique({
      where: { id: achievementId },
      select: {
        id: true,
        projectId: true,
        title: true,
        verificationStatus: true,
        project: {
          select: {
            title: true,
            members: {
              where: { memberRole: ProjectMemberRole.CREATOR },
              select: { userId: true },
              take: 1,
            },
          },
        },
      },
    });

    if (!existing) {
      return {
        ok: false as const,
        status: 404,
        message: "Penghargaan tidak ditemukan.",
      } satisfies AchievementFailure;
    }

    if (
      existing.verificationStatus !== ProjectAchievementVerificationStatus.PENDING
    ) {
      return {
        ok: false as const,
        status: 409,
        message: "Penghargaan ini sudah diputuskan. Muat ulang panel dosen lalu coba lagi.",
      } satisfies AchievementFailure;
    }

    if (input.decision !== "VERIFIED" && !input.note) {
      return {
        ok: false as const,
        status: 400,
        message: "Catatan dosen wajib diisi saat menolak atau meminta revisi penghargaan.",
      } satisfies AchievementFailure;
    }

    const reviewedAt = new Date();
    const updated = await tx.projectAchievement.updateMany({
      where: {
        id: achievementId,
        verificationStatus: ProjectAchievementVerificationStatus.PENDING,
      },
      data: {
        verificationStatus: input.decision,
        lecturerVerificationNote: input.note,
        lecturerReviewedByUserId: actor.id,
        lecturerReviewedAt: reviewedAt,
      },
    });
    if (updated.count === 0) {
      return {
        ok: false as const,
        status: 409,
        message: "Penghargaan berubah. Muat ulang panel dosen lalu coba lagi.",
      } satisfies AchievementFailure;
    }

    const activityType =
      input.decision === "VERIFIED"
        ? "ACHIEVEMENT_VERIFIED"
        : input.decision === "REJECTED"
          ? "ACHIEVEMENT_REJECTED"
          : "ACHIEVEMENT_REVISION_REQUESTED";

    const activity = await recordProjectActivity(tx, {
      projectId: existing.projectId,
      actor,
      activityType,
      note: input.note
        ? `${existing.title} — ${input.note}`
        : existing.title,
      changedFields: ["achievements"],
    });

    const creatorId = existing.project.members[0]?.userId;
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

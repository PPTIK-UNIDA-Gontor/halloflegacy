import "server-only";

import { prisma } from "@/lib/database/prisma";
import { type ProjectActivityActor } from "@/lib/projects/activity";
import {
  ALL_AWARD_TYPES,
  validateNominationCreationRules,
  validateNominationInput,
} from "@/lib/projects/awards";
import type { AwardType } from "@prisma/client";

export async function getModeratorNominations() {
  return prisma.nominations.findMany({
    where: {
      awardType: { in: [...ALL_AWARD_TYPES] as AwardType[] },
    },
    orderBy: [{ awardedAt: "desc" }],
    select: {
      id: true,
      projectId: true,
      awardType: true,
      periodLabel: true,
      notes: true,
      awardedAt: true,
      project: {
        select: {
          id: true,
          slug: true,
          title: true,
          angkatan: true,
          publicationStatus: true,
        },
      },
      curatedByUser: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

export async function createModeratorNomination(
  rawInput: unknown,
  actor: ProjectActivityActor,
) {
  const parsed = validateNominationInput(rawInput);
  if (!parsed.ok) {
    return {
      ok: false as const,
      reason: "invalid" as const,
      message: parsed.message,
    };
  }

  const input = parsed.data;

  return prisma.$transaction(async (tx) => {
    const project = await tx.project.findUnique({
      where: { id: input.projectId },
      select: {
        id: true,
        publicationStatus: true,
      },
    });

    if (!project) {
      return {
        ok: false as const,
        reason: "not-found" as const,
        message: "Proyek tidak ditemukan.",
      };
    }

    const [existingNominations, verifiedAgg] = await Promise.all([
      tx.nominations.findMany({
        where: {
          projectId: input.projectId,
          awardType: input.awardType,
        },
        select: {
          awardType: true,
          periodLabel: true,
        },
      }),
      tx.voteBatch.aggregate({
        where: {
          projectId: input.projectId,
          isFlaggedBot: false,
        },
        _sum: { clicksValid: true },
      }),
    ]);

    const verifiedVoteCount = verifiedAgg._sum.clicksValid ?? 0;

    const check = validateNominationCreationRules({
      projectStatus: project.publicationStatus,
      existingNominations,
      input,
      verifiedVoteCount,
    });

    if (!check.ok) {
      return {
        ok: false as const,
        reason: "invalid" as const,
        message: check.message,
      };
    }

    const created = await tx.nominations.create({
      data: {
        projectId: input.projectId,
        awardType: input.awardType,
        periodLabel: input.periodLabel,
        notes: input.notes,
        curatedByUserId: actor.id,
      },
      select: {
        id: true,
        projectId: true,
        awardType: true,
        periodLabel: true,
        notes: true,
        awardedAt: true,
        project: {
          select: {
            id: true,
            slug: true,
            title: true,
            angkatan: true,
            publicationStatus: true,
          },
        },
        curatedByUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return { ok: true as const, nomination: created };
  });
}

export async function deleteModeratorNomination(nominationId: string) {
  const normalizedId = nominationId.trim();
  if (!normalizedId) {
    return { ok: false as const, reason: "not-found" as const };
  }

  const existing = await prisma.nominations.findUnique({
    where: { id: normalizedId },
    select: { id: true },
  });
  if (!existing) {
    return { ok: false as const, reason: "not-found" as const };
  }

  await prisma.nominations.delete({
    where: { id: normalizedId },
  });
  return { ok: true as const };
}

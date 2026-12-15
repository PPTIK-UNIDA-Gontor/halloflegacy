import "server-only";

import { ProjectMemberRole, PublicationStatus } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { recomputeSystemNominations } from "@/lib/nominations/service";
import {
  computeAssessmentAverages,
  MIN_ASSESSORS_FOR_NOMINATION,
  MIN_AVERAGE_ASSESSMENT_SCORE,
  MIN_VALIDATED_VOTES_FOR_PEOPLES_CHOICE,
  type AssessmentScoreSet,
} from "@/lib/projects/shared/awards";
import { parseAssessmentInput } from "./validation";

export type ProjectAssessmentSummary = {
  projectId: string;
  assessorCount: number;
  isAuthenticated: boolean;
  isMember: boolean;
  isModeratorOrAdmin: boolean;
  averages: Record<
    AssessmentScoreSet extends never ? never : keyof AssessmentScoreSet,
    number
  > | null;
  myAssessment: (AssessmentScoreSet & { comment: string | null }) | null;
  thresholds: {
    minAssessors: number;
    minAverageScore: number;
    minValidatedVotesForPeoplesChoice: number;
  };
};

function summarize(
  projectId: string,
  rows: ReadonlyArray<AssessmentScoreSet>,
  myRow: (AssessmentScoreSet & { comment: string | null }) | null,
  isMember: boolean,
  isAuthenticated: boolean,
  isModeratorOrAdmin: boolean,
): ProjectAssessmentSummary {
  const averages = computeAssessmentAverages(rows);
  return {
    projectId,
    assessorCount: isModeratorOrAdmin ? rows.length : 0,
    isAuthenticated,
    isMember,
    isModeratorOrAdmin,
    averages: isModeratorOrAdmin && rows.length
      ? {
          architectureScore: averages.architectureScore.average,
          uiUxScore: averages.uiUxScore.average,
          impactScore: averages.impactScore.average,
          productionReadyScore: averages.productionReadyScore.average,
          innovationScore: averages.innovationScore.average,
        }
      : null,
    myAssessment: myRow,
    thresholds: {
      minAssessors: MIN_ASSESSORS_FOR_NOMINATION,
      minAverageScore: MIN_AVERAGE_ASSESSMENT_SCORE,
      minValidatedVotesForPeoplesChoice:
        MIN_VALIDATED_VOTES_FOR_PEOPLES_CHOICE,
    },
  };
}

export async function getProjectAssessmentSummary(
  projectId: string,
  userId: string | null,
  isModeratorOrAdmin: boolean = false,
): Promise<ProjectAssessmentSummary | null> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      publicationStatus: true,
      members: userId
        ? {
            where: { userId },
            select: { memberRole: true },
          }
        : false,
    },
  });
  if (!project || project.publicationStatus !== PublicationStatus.PUBLISHED) {
    return null;
  }

  const rows = await prisma.projectAssessment.findMany({
    where: { projectId },
    select: {
      userId: true,
      architectureScore: true,
      uiUxScore: true,
      impactScore: true,
      productionReadyScore: true,
      innovationScore: true,
      comment: true,
    },
  });

  const myRow = userId ? rows.find((row) => row.userId === userId) : undefined;
  const isMember = userId
    ? (project.members?.length ?? 0) > 0
    : false;

  return summarize(
    projectId,
    rows,
    myRow
      ? {
          architectureScore: myRow.architectureScore,
          uiUxScore: myRow.uiUxScore,
          impactScore: myRow.impactScore,
          productionReadyScore: myRow.productionReadyScore,
          innovationScore: myRow.innovationScore,
          comment: myRow.comment,
        }
      : null,
    isMember,
    userId !== null,
    isModeratorOrAdmin,
  );
}

export async function submitProjectAssessment({
  rawInput,
  userId,
}: {
  rawInput: unknown;
  userId: string;
}) {
  const parsed = parseAssessmentInput(rawInput);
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
        members: {
          where: {
            userId,
            memberRole: {
              in: [
                ProjectMemberRole.CREATOR,
                ProjectMemberRole.CONTRIBUTOR,
                ProjectMemberRole.SUPERVISOR,
              ],
            },
          },
          select: { id: true },
        },
      },
    });

    if (!project) {
      return {
        ok: false as const,
        reason: "not-found" as const,
        message: "Proyek tidak ditemukan.",
      };
    }

    if (project.publicationStatus !== PublicationStatus.PUBLISHED) {
      return {
        ok: false as const,
        reason: "invalid" as const,
        message:
          "Penilaian hanya dapat diberikan untuk proyek yang sudah terbit.",
      };
    }

    if (project.members.length > 0) {
      return {
        ok: false as const,
        reason: "forbidden" as const,
        message:
          "Anggota tim proyek tidak dapat menilai proyeknya sendiri.",
      };
    }

    await tx.projectAssessment.upsert({
      where: {
        projectId_userId: { projectId: project.id, userId },
      },
      create: {
        projectId: project.id,
        userId,
        architectureScore: input.architectureScore,
        uiUxScore: input.uiUxScore,
        impactScore: input.impactScore,
        productionReadyScore: input.productionReadyScore,
        innovationScore: input.innovationScore,
        comment: input.comment,
      },
      update: {
        architectureScore: input.architectureScore,
        uiUxScore: input.uiUxScore,
        impactScore: input.impactScore,
        productionReadyScore: input.productionReadyScore,
        innovationScore: input.innovationScore,
        comment: input.comment,
      },
    });

    const derived = await recomputeSystemNominations(tx);
    const projectNominations = derived.filter(
      (item) => item.projectId === project.id,
    );

    const rows = await tx.projectAssessment.findMany({
      where: { projectId: project.id },
      select: {
        userId: true,
        architectureScore: true,
        uiUxScore: true,
        impactScore: true,
        productionReadyScore: true,
        innovationScore: true,
        comment: true,
      },
    });
    const myRow = rows.find((row) => row.userId === userId);

    return {
      ok: true as const,
      summary: summarize(
        project.id,
        rows,
        myRow
          ? {
              architectureScore: myRow.architectureScore,
              uiUxScore: myRow.uiUxScore,
              impactScore: myRow.impactScore,
              productionReadyScore: myRow.productionReadyScore,
              innovationScore: myRow.innovationScore,
              comment: myRow.comment,
            }
          : null,
        false,
        true,
        false,
      ),
      nominations: projectNominations,
    };
  });
}

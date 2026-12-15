import "server-only";

import { prisma } from "@/lib/database/prisma";
import { recomputeSystemNominations } from "@/lib/nominations/service";
import { recomputeRankingSnapshots } from "@/lib/ranking/service";
import {
  VOTE_WINDOW_MINUTES,
  deriveActorFingerprintHash,
  evaluateVoteBatch,
  parseVoteSubmissionInput,
} from "./validation";

export async function submitProjectVoteBatch({
  rawInput,
  userId,
  clientIp,
  userAgent,
}: {
  rawInput: unknown;
  userId?: string | null;
  clientIp?: string | null;
  userAgent?: string | null;
}) {
  const parsed = parseVoteSubmissionInput(rawInput);
  if (!parsed.ok) {
    return {
      ok: false as const,
      reason: "invalid" as const,
      message: parsed.message,
    };
  }

  const input = parsed.data;
  const actorFingerprintHash = deriveActorFingerprintHash({
    userId,
    clientIp,
    userAgent,
  });
  const windowStart = new Date(Date.now() - VOTE_WINDOW_MINUTES * 60 * 1000);

  return prisma.$transaction(async (tx) => {
    const project = await tx.project.findUnique({
      where: { id: input.projectId },
      select: {
        id: true,
        publicationStatus: true,
        academicTermId: true,
        totalVotesCached: true,
      },
    });

    if (!project) {
      return {
        ok: false as const,
        reason: "not-found" as const,
        message: "Proyek tidak ditemukan.",
      };
    }

    const recentAgg = await tx.voteBatch.aggregate({
      where: {
        projectId: project.id,
        actorFingerprintHash,
        isFlaggedBot: false,
        createdAt: { gte: windowStart },
      },
      _sum: { clicksValid: true },
    });

    const recentValidClicksInWindow = recentAgg._sum.clicksValid ?? 0;

    const evalResult = evaluateVoteBatch({
      projectStatus: project.publicationStatus,
      clicksClaimed: input.clicksClaimed,
      durationMs: input.durationMs,
      honeypotFilled: input.honeypotFilled,
      recentValidClicksInWindow,
    });

    if (!evalResult.ok) {
      return {
        ok: false as const,
        reason: "invalid" as const,
        message: evalResult.message,
      };
    }

    const { evaluation } = evalResult;

    await tx.voteBatch.create({
      data: {
        projectId: project.id,
        userId: userId ?? null,
        actorFingerprintHash,
        clicksClaimed: input.clicksClaimed,
        clicksValid: evaluation.clicksValid,
        intensityTier: evaluation.intensityTier,
        isFlaggedBot: evaluation.isFlaggedBot,
        flagReason: evaluation.flagReason,
      },
    });

    const verifiedAgg = await tx.voteBatch.aggregate({
      where: {
        projectId: project.id,
        isFlaggedBot: false,
      },
      _sum: { clicksValid: true },
    });

    const verifiedTotal = verifiedAgg._sum.clicksValid ?? 0;

    if (!evaluation.isFlaggedBot && evaluation.clicksValid > 0) {
      await tx.project.update({
        where: { id: project.id },
        data: { totalVotesCached: verifiedTotal },
      });

      await recomputeRankingSnapshots(tx, {
        academicTermId: project.academicTermId,
      });

      await recomputeSystemNominations(tx);
    }

    if (evaluation.isFlaggedBot) {
      return {
        ok: false as const,
        reason: "rate-limited" as const,
        message:
          evaluation.flagReason === "WINDOW_LIMIT_EXCEEDED"
            ? "Batas apresiasi sementara tercapai. Coba lagi beberapa menit lagi."
            : "Aktivitas apresiasi terdeteksi tidak wajar dan tidak dihitung.",
        totalVotes: verifiedTotal,
        remainingWindowClicks: evaluation.remainingWindowClicks,
      };
    }

    return {
      ok: true as const,
      clicksValid: evaluation.clicksValid,
      intensityTier: evaluation.intensityTier,
      totalVotes: verifiedTotal,
      remainingWindowClicks: evaluation.remainingWindowClicks,
    };
  });
}

import { createHash } from "node:crypto";
import {
  PublicationStatus,
  VoteIntensityTier,
  VoteTier,
} from "@prisma/client";

export const MAX_CLICKS_PER_BATCH = 10;
export const MAX_CLICKS_PER_WINDOW = 30;
export const VOTE_WINDOW_MINUTES = 10;
export const MIN_HUMAN_DURATION_MS_PER_CLICK = 35;

export const DEFAULT_VOTE_TIER_THRESHOLDS: ReadonlyArray<{
  tier: VoteTier;
  minVotes: number;
  maxVotes: number | null;
}> = [
  { tier: VoteTier.LEGENDARY, minVotes: 100, maxVotes: null },
  { tier: VoteTier.BELOVED, minVotes: 50, maxVotes: 99 },
  { tier: VoteTier.RESPECTED, minVotes: 25, maxVotes: 49 },
  { tier: VoteTier.NOTICED, minVotes: 10, maxVotes: 24 },
  { tier: VoteTier.FIRST_APPLAUSE, minVotes: 1, maxVotes: 9 },
];

export type VoteSubmissionInput = {
  projectId: string;
  clicksClaimed: number;
  durationMs?: number;
  honeypotFilled: boolean;
};

export type VoteSubmissionParseResult =
  | { ok: true; data: VoteSubmissionInput }
  | { ok: false; message: string };

export type VoteBatchEvaluation = {
  clicksValid: number;
  intensityTier: VoteIntensityTier;
  isFlaggedBot: boolean;
  flagReason: string | null;
  remainingWindowClicks: number;
};

export function computeIntensityTier(clicksValid: number): VoteIntensityTier {
  if (clicksValid >= 8) {
    return VoteIntensityTier.LEGEND_STATUS;
  }
  if (clicksValid >= 4) {
    return VoteIntensityTier.SUPER_RESPECT;
  }
  return VoteIntensityTier.LIKE;
}

export function resolveVoteTier(
  validatedVotes: number,
  configs: ReadonlyArray<{
    tier: VoteTier;
    minVotes: number;
    maxVotes: number | null;
  }> = DEFAULT_VOTE_TIER_THRESHOLDS,
): VoteTier {
  const sorted = [...configs].sort((a, b) => b.minVotes - a.minVotes);
  for (const config of sorted) {
    if (
      validatedVotes >= config.minVotes &&
      (config.maxVotes === null || validatedVotes <= config.maxVotes)
    ) {
      return config.tier;
    }
  }
  return VoteTier.FIRST_APPLAUSE;
}

export function deriveActorFingerprintHash({
  userId,
  clientIp,
  userAgent,
}: {
  userId?: string | null;
  clientIp?: string | null;
  userAgent?: string | null;
}): string {
  const raw = userId
    ? `user:${userId}`
    : `anon:${(clientIp ?? "unknown").trim()}|${(userAgent ?? "unknown").trim().slice(0, 160)}`;
  return createHash("sha256").update(raw).digest("hex");
}

export function parseVoteSubmissionInput(
  raw: unknown,
): VoteSubmissionParseResult {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, message: "Payload apresiasi tidak valid." };
  }

  const record = raw as Record<string, unknown>;
  const projectId =
    typeof record.projectId === "string" ? record.projectId.trim() : "";
  if (!projectId || projectId.length > 128) {
    return { ok: false, message: "ID proyek wajib disertakan." };
  }

  const rawClicks = Number(record.clicksClaimed);
  if (
    !Number.isInteger(rawClicks) ||
    rawClicks < 1 ||
    rawClicks > 1000
  ) {
    return {
      ok: false,
      message: "Jumlah klik apresiasi harus berupa bilangan bulat positif.",
    };
  }

  let durationMs: number | undefined;
  if (record.durationMs !== undefined && record.durationMs !== null) {
    const numericDuration = Number(record.durationMs);
    if (!Number.isFinite(numericDuration) || numericDuration < 0) {
      return { ok: false, message: "Durasi batch tidak valid." };
    }
    durationMs = numericDuration;
  }

  const honeypotFilled =
    typeof record.website === "string" && record.website.trim().length > 0;

  return {
    ok: true,
    data: {
      projectId,
      clicksClaimed: rawClicks,
      durationMs,
      honeypotFilled,
    },
  };
}

/**
 * Evaluates a claimed vote batch for bot/rate-limit signals.
 * Bot or out-of-budget batches always yield clicksValid = 0 and isFlaggedBot = true.
 */
export function evaluateVoteBatch({
  projectStatus,
  clicksClaimed,
  durationMs,
  honeypotFilled,
  recentValidClicksInWindow,
}: {
  projectStatus: PublicationStatus;
  clicksClaimed: number;
  durationMs?: number;
  honeypotFilled?: boolean;
  recentValidClicksInWindow: number;
}): { ok: true; evaluation: VoteBatchEvaluation } | { ok: false; message: string } {
  if (projectStatus !== PublicationStatus.PUBLISHED) {
    return {
      ok: false,
      message: "Vote hanya dapat diberikan untuk proyek yang sudah PUBLISHED.",
    };
  }

  const remainingBefore = Math.max(
    0,
    MAX_CLICKS_PER_WINDOW - Math.max(0, recentValidClicksInWindow),
  );

  if (honeypotFilled) {
    return {
      ok: true,
      evaluation: {
        clicksValid: 0,
        intensityTier: VoteIntensityTier.LIKE,
        isFlaggedBot: true,
        flagReason: "HONEYPOT_TRIGGERED",
        remainingWindowClicks: remainingBefore,
      },
    };
  }

  if (clicksClaimed > MAX_CLICKS_PER_BATCH) {
    return {
      ok: true,
      evaluation: {
        clicksValid: 0,
        intensityTier: VoteIntensityTier.LIKE,
        isFlaggedBot: true,
        flagReason: "EXCESSIVE_BATCH_BURST",
        remainingWindowClicks: remainingBefore,
      },
    };
  }

  if (
    durationMs !== undefined &&
    clicksClaimed > 1 &&
    durationMs < clicksClaimed * MIN_HUMAN_DURATION_MS_PER_CLICK
  ) {
    return {
      ok: true,
      evaluation: {
        clicksValid: 0,
        intensityTier: VoteIntensityTier.LIKE,
        isFlaggedBot: true,
        flagReason: "IMPOSSIBLE_CLICK_RATE",
        remainingWindowClicks: remainingBefore,
      },
    };
  }

  if (remainingBefore <= 0) {
    return {
      ok: true,
      evaluation: {
        clicksValid: 0,
        intensityTier: VoteIntensityTier.LIKE,
        isFlaggedBot: true,
        flagReason: "WINDOW_LIMIT_EXCEEDED",
        remainingWindowClicks: 0,
      },
    };
  }

  const clicksValid = Math.min(clicksClaimed, remainingBefore);
  return {
    ok: true,
    evaluation: {
      clicksValid,
      intensityTier: computeIntensityTier(clicksValid),
      isFlaggedBot: false,
      flagReason: null,
      remainingWindowClicks: remainingBefore - clicksValid,
    },
  };
}

import { describe, expect, it } from "bun:test";
import { PublicationStatus, VoteIntensityTier, VoteTier } from "@prisma/client";
import {
  MAX_CLICKS_PER_BATCH,
  MAX_CLICKS_PER_WINDOW,
  deriveActorFingerprintHash,
  evaluateVoteBatch,
  parseVoteSubmissionInput,
  resolveVoteTier,
} from "./validation";

describe("vote submission parsing & actor fingerprint", () => {
  it("parses valid vote batch input and detects filled honeypot", () => {
    expect(
      parseVoteSubmissionInput({
        projectId: " proj-1 ",
        clicksClaimed: 5,
        durationMs: 1200,
      }),
    ).toEqual({
      ok: true,
      data: {
        projectId: "proj-1",
        clicksClaimed: 5,
        durationMs: 1200,
        honeypotFilled: false,
      },
    });

    expect(
      parseVoteSubmissionInput({
        projectId: "proj-1",
        clicksClaimed: 3,
        website: "https://spam.example",
      }),
    ).toEqual({
      ok: true,
      data: {
        projectId: "proj-1",
        clicksClaimed: 3,
        durationMs: undefined,
        honeypotFilled: true,
      },
    });
  });

  it("rejects non-integer or non-positive clicksClaimed", () => {
    expect(
      parseVoteSubmissionInput({ projectId: "proj-1", clicksClaimed: 0 }).ok,
    ).toBe(false);
    expect(
      parseVoteSubmissionInput({ projectId: "proj-1", clicksClaimed: 1.5 }).ok,
    ).toBe(false);
  });

  it("produces stable SHA-256 fingerprint hashes without storing raw PII", () => {
    const hashA = deriveActorFingerprintHash({
      userId: "user-1",
      clientIp: "10.0.0.1",
      userAgent: "Mozilla/5.0",
    });
    const hashB = deriveActorFingerprintHash({
      userId: "user-1",
      clientIp: "10.0.0.2",
      userAgent: "Other",
    });
    expect(hashA).toBe(hashB);
    expect(hashA).toHaveLength(64);
  });
});

describe("anti-bot vote evaluation", () => {
  it("rejects votes for unpublished projects", () => {
    for (const status of [
      PublicationStatus.DRAFT,
      PublicationStatus.PENDING_REVIEW,
      PublicationStatus.REVISION_REQUESTED,
      PublicationStatus.ARCHIVED,
      PublicationStatus.UNAVAILABLE,
    ]) {
      expect(
        evaluateVoteBatch({
          projectStatus: status,
          clicksClaimed: 1,
          recentValidClicksInWindow: 0,
        }),
      ).toEqual({
        ok: false,
        message: "Vote hanya dapat diberikan untuk proyek yang sudah PUBLISHED.",
      });
    }
  });

  it("flags honeypot, excessive batch burst, and impossible click rates with clicksValid = 0", () => {
    expect(
      evaluateVoteBatch({
        projectStatus: PublicationStatus.PUBLISHED,
        clicksClaimed: 3,
        honeypotFilled: true,
        recentValidClicksInWindow: 0,
      }),
    ).toEqual({
      ok: true,
      evaluation: {
        clicksValid: 0,
        intensityTier: VoteIntensityTier.LIKE,
        isFlaggedBot: true,
        flagReason: "HONEYPOT_TRIGGERED",
        remainingWindowClicks: MAX_CLICKS_PER_WINDOW,
      },
    });

    expect(
      evaluateVoteBatch({
        projectStatus: PublicationStatus.PUBLISHED,
        clicksClaimed: MAX_CLICKS_PER_BATCH + 1,
        durationMs: 5000,
        recentValidClicksInWindow: 0,
      }),
    ).toEqual({
      ok: true,
      evaluation: {
        clicksValid: 0,
        intensityTier: VoteIntensityTier.LIKE,
        isFlaggedBot: true,
        flagReason: "EXCESSIVE_BATCH_BURST",
        remainingWindowClicks: MAX_CLICKS_PER_WINDOW,
      },
    });

    expect(
      evaluateVoteBatch({
        projectStatus: PublicationStatus.PUBLISHED,
        clicksClaimed: 5,
        durationMs: 20, // < 5 * 35ms
        recentValidClicksInWindow: 0,
      }),
    ).toEqual({
      ok: true,
      evaluation: {
        clicksValid: 0,
        intensityTier: VoteIntensityTier.LIKE,
        isFlaggedBot: true,
        flagReason: "IMPOSSIBLE_CLICK_RATE",
        remainingWindowClicks: MAX_CLICKS_PER_WINDOW,
      },
    });
  });

  it("enforces rolling window budget and assigns valid intensity tiers", () => {
    const legendBatch = evaluateVoteBatch({
      projectStatus: PublicationStatus.PUBLISHED,
      clicksClaimed: 8,
      durationMs: 1200,
      recentValidClicksInWindow: 0,
    });
    expect(legendBatch).toEqual({
      ok: true,
      evaluation: {
        clicksValid: 8,
        intensityTier: VoteIntensityTier.LEGEND_STATUS,
        isFlaggedBot: false,
        flagReason: null,
        remainingWindowClicks: MAX_CLICKS_PER_WINDOW - 8,
      },
    });

    const partialCap = evaluateVoteBatch({
      projectStatus: PublicationStatus.PUBLISHED,
      clicksClaimed: 6,
      durationMs: 1000,
      recentValidClicksInWindow: MAX_CLICKS_PER_WINDOW - 2,
    });
    expect(partialCap).toEqual({
      ok: true,
      evaluation: {
        clicksValid: 2,
        intensityTier: VoteIntensityTier.LIKE,
        isFlaggedBot: false,
        flagReason: null,
        remainingWindowClicks: 0,
      },
    });

    const exhausted = evaluateVoteBatch({
      projectStatus: PublicationStatus.PUBLISHED,
      clicksClaimed: 1,
      durationMs: 200,
      recentValidClicksInWindow: MAX_CLICKS_PER_WINDOW,
    });
    expect(exhausted).toEqual({
      ok: true,
      evaluation: {
        clicksValid: 0,
        intensityTier: VoteIntensityTier.LIKE,
        isFlaggedBot: true,
        flagReason: "WINDOW_LIMIT_EXCEEDED",
        remainingWindowClicks: 0,
      },
    });
  });

  it("resolves vote tiers from validated vote counts", () => {
    expect(resolveVoteTier(1)).toBe(VoteTier.FIRST_APPLAUSE);
    expect(resolveVoteTier(10)).toBe(VoteTier.NOTICED);
    expect(resolveVoteTier(25)).toBe(VoteTier.RESPECTED);
    expect(resolveVoteTier(50)).toBe(VoteTier.BELOVED);
    expect(resolveVoteTier(100)).toBe(VoteTier.LEGENDARY);
  });
});

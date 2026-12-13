import { describe, expect, it } from "bun:test";
import { PositionTitle, PublicationStatus, VoteTier } from "@prisma/client";
import {
  aggregateValidatedVotes,
  computeRankedLeaderboard,
} from "./leaderboard";

describe("validated vote aggregation & leaderboard tie-breaks", () => {
  it("counts only non-bot clicksValid for PUBLISHED projects", () => {
    const publishedIds = new Set(["proj-a", "proj-b"]);
    const totals = aggregateValidatedVotes(
      [
        { projectId: "proj-a", clicksValid: 8, isFlaggedBot: false },
        { projectId: "proj-a", clicksValid: 50, isFlaggedBot: true }, // bot excluded
        { projectId: "proj-a", clicksValid: 0, isFlaggedBot: false }, // invalid 0 excluded
        { projectId: "proj-b", clicksValid: 5, isFlaggedBot: false },
        { projectId: "proj-draft", clicksValid: 100, isFlaggedBot: false }, // unpublished excluded
      ],
      publishedIds,
    );

    expect(totals.get("proj-a")).toBe(8);
    expect(totals.get("proj-b")).toBe(5);
    expect(totals.has("proj-draft")).toBe(false);
  });

  it("applies competition ranking (1, 1, 3), marks joint ranks, and resolves tie ordering deterministically", () => {
    const projects = [
      {
        id: "proj-later",
        title: "Alpha System",
        publicationStatus: PublicationStatus.PUBLISHED,
        createdAt: new Date("2026-10-02T00:00:00.000Z"),
        reviewedAt: new Date("2026-10-10T00:00:00.000Z"),
      },
      {
        id: "proj-earlier",
        title: "Zulu System",
        publicationStatus: PublicationStatus.PUBLISHED,
        createdAt: new Date("2026-10-01T00:00:00.000Z"),
        reviewedAt: new Date("2026-10-05T00:00:00.000Z"),
      },
      {
        id: "proj-third",
        title: "Beta App",
        publicationStatus: PublicationStatus.PUBLISHED,
        createdAt: new Date("2026-10-03T00:00:00.000Z"),
        reviewedAt: new Date("2026-10-11T00:00:00.000Z"),
      },
      {
        id: "proj-zero",
        title: "Zero Votes",
        publicationStatus: PublicationStatus.PUBLISHED,
        createdAt: new Date("2026-10-03T00:00:00.000Z"),
        reviewedAt: new Date("2026-10-12T00:00:00.000Z"),
      },
      {
        id: "proj-draft",
        title: "Draft Winner",
        publicationStatus: PublicationStatus.DRAFT,
        createdAt: new Date("2026-09-01T00:00:00.000Z"),
        reviewedAt: null,
      },
    ];

    const batches = [
      // proj-earlier & proj-later tie at 30 valid votes
      { projectId: "proj-earlier", clicksValid: 30, isFlaggedBot: false },
      { projectId: "proj-later", clicksValid: 30, isFlaggedBot: false },
      // bot burst ignored for proj-later
      { projectId: "proj-later", clicksValid: 99, isFlaggedBot: true },
      // proj-third has 12 valid votes -> should receive rankPosition = 3 (skips #2)
      { projectId: "proj-third", clicksValid: 12, isFlaggedBot: false },
      // draft project has 500 votes -> ignored
      { projectId: "proj-draft", clicksValid: 500, isFlaggedBot: false },
    ];

    const ranked = computeRankedLeaderboard(projects, batches);

    expect(ranked).toEqual([
      {
        projectId: "proj-earlier",
        rankPosition: 1,
        isJointRank: true,
        validatedVotes: 30,
        positionTitle: PositionTitle.ETERNAL_LEGEND,
        voteTier: VoteTier.RESPECTED,
      },
      {
        projectId: "proj-later",
        rankPosition: 1,
        isJointRank: true,
        validatedVotes: 30,
        positionTitle: PositionTitle.ETERNAL_LEGEND,
        voteTier: VoteTier.RESPECTED,
      },
      {
        projectId: "proj-third",
        rankPosition: 3,
        isJointRank: false,
        validatedVotes: 12,
        positionTitle: PositionTitle.GRAND_LAUREATE,
        voteTier: VoteTier.NOTICED,
      },
    ]);
  });
});

import { describe, expect, it } from "bun:test";
import { ProjectAchievementLevel } from "@prisma/client";
import { getPrimaryProjectAchievement } from "./achievements";

describe("getPrimaryProjectAchievement", () => {
  it("returns null when there are no achievements", () => {
    expect(getPrimaryProjectAchievement([])).toBeNull();
  });

  it("prioritizes achievement level before numeric placement", () => {
    const primary = getPrimaryProjectAchievement([
      {
        level: ProjectAchievementLevel.NATIONAL,
        placementRank: 1,
        awardedAt: "2026-01-01T00:00:00.000Z",
        title: "Juara Nasional",
      },
      {
        level: ProjectAchievementLevel.INTERNATIONAL,
        placementRank: null,
        awardedAt: "2025-01-01T00:00:00.000Z",
        title: "Finalis Internasional",
      },
    ]);

    expect(primary?.title).toBe("Finalis Internasional");
  });

  it("uses placement rank and then newest awarded date within the same level", () => {
    const primary = getPrimaryProjectAchievement([
      {
        level: ProjectAchievementLevel.NATIONAL,
        placementRank: 2,
        awardedAt: "2026-06-01T00:00:00.000Z",
        title: "Juara 2 Terbaru",
      },
      {
        level: ProjectAchievementLevel.NATIONAL,
        placementRank: 1,
        awardedAt: "2025-06-01T00:00:00.000Z",
        title: "Juara 1",
      },
      {
        level: ProjectAchievementLevel.NATIONAL,
        placementRank: null,
        awardedAt: "2026-12-01T00:00:00.000Z",
        title: "Finalis Terbaru",
      },
    ]);

    expect(primary?.title).toBe("Juara 1");
  });
});

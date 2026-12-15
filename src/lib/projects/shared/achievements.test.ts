import { describe, expect, it } from "bun:test";
import { ProjectAchievementLevel } from "@prisma/client";
import {
  getPrimaryProjectAchievement,
  getProjectAchievementMedal,
} from "./achievements";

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

describe("getProjectAchievementMedal", () => {
  it("prioritizes explicit placementRank over placementLabel", () => {
    expect(
      getProjectAchievementMedal({ placementRank: 2, placementLabel: "Juara 1" }),
    ).toEqual({ tier: "SILVER", rank: 2, tierLabel: "Perak" });
  });

  it("maps ranks 1, 2, and 3 to gold, silver, and bronze", () => {
    expect(
      getProjectAchievementMedal({ placementRank: 1, placementLabel: "Pemenang" }),
    ).toEqual({ tier: "GOLD", rank: 1, tierLabel: "Emas" });
    expect(
      getProjectAchievementMedal({ placementRank: 3, placementLabel: "Peringkat 3" }),
    ).toEqual({ tier: "BRONZE", rank: 3, tierLabel: "Perunggu" });
  });

  it("parses rank from common Indonesian and English placement labels", () => {
    expect(
      getProjectAchievementMedal({ placementRank: null, placementLabel: "Juara 1" }),
    ).toEqual({ tier: "GOLD", rank: 1, tierLabel: "Emas" });
    expect(
      getProjectAchievementMedal({ placementRank: null, placementLabel: "2nd Place" }),
    ).toEqual({ tier: "SILVER", rank: 2, tierLabel: "Perak" });
    expect(
      getProjectAchievementMedal({ placementRank: null, placementLabel: "Medali Perunggu" }),
    ).toEqual({ tier: "BRONZE", rank: 3, tierLabel: "Perunggu" });
  });

  it("falls back to a standard award when no rank can be derived", () => {
    expect(
      getProjectAchievementMedal({
        placementRank: null,
        placementLabel: "Finalis",
      }),
    ).toEqual({ tier: "STANDARD", rank: null, tierLabel: "Penghargaan" });
    expect(
      getProjectAchievementMedal({ placementRank: 4, placementLabel: "Finalis" }),
    ).toEqual({ tier: "STANDARD", rank: 4, tierLabel: "Penghargaan" });
  });
});

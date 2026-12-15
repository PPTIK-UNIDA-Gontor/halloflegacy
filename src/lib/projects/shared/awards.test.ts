import { describe, expect, it } from "bun:test";
import { AwardType, NominationSource } from "@prisma/client";
import {
  computeAssessmentAverages,
  deriveSystemNominations,
  MIN_ASSESSORS_FOR_NOMINATION,
  MIN_AVERAGE_ASSESSMENT_SCORE,
} from "@/lib/projects/shared/awards";

const scores = (v: number) => ({
  architectureScore: v,
  uiUxScore: v,
  impactScore: v,
  productionReadyScore: v,
  innovationScore: v,
});

const project = (id: string, daysOffset = 0) => ({
  id,
  publishedAt: new Date(Date.UTC(2026, 0, 10 + daysOffset)),
  createdAt: new Date(Date.UTC(2026, 0, 1 + daysOffset)),
});

describe("system nomination derivation from user assessments", () => {
  it("awards a dimension nomination only at >=3 assessors and >=4.0 average", () => {
    const derived = deriveSystemNominations({
      projects: [project("p1")],
      assessmentsByProject: new Map([["p1", [scores(5), scores(5)]]]),
      validatedVotesByProject: new Map(),
    });
    expect(derived).toEqual([]);

    const eligible = deriveSystemNominations({
      projects: [project("p1")],
      assessmentsByProject: new Map([
        ["p1", [scores(5), scores(4), scores(4)]],
      ]),
      validatedVotesByProject: new Map(),
    });

    expect(MIN_ASSESSORS_FOR_NOMINATION).toBe(3);
    expect(MIN_AVERAGE_ASSESSMENT_SCORE).toBe(4.0);
    // architecture: (5+4+4)/3 = 4.33 -> all dimensions eligible here
    expect(eligible).toHaveLength(5);
    expect(
      eligible.every((item) => item.source === NominationSource.USER_ASSESSMENT),
    ).toBe(true);
    expect(
      eligible.find(
        (item) => item.awardType === AwardType.MOST_COMPLEX_ARCH,
      )?.assessmentScore,
    ).toBeCloseTo(13 / 3);
  });

  it("does not nominate dimensions below the threshold average", () => {
    const mixed = {
      architectureScore: 5,
      uiUxScore: 2,
      impactScore: 2,
      productionReadyScore: 2,
      innovationScore: 2,
    };
    const derived = deriveSystemNominations({
      projects: [project("p1")],
      assessmentsByProject: new Map([
        ["p1", [mixed, mixed, mixed]],
      ]),
      validatedVotesByProject: new Map(),
    });
    expect(derived.map((item) => item.awardType)).toEqual([
      AwardType.MOST_COMPLEX_ARCH,
    ]);
  });

  it("multiple projects can hold the same dimension nomination", () => {
    const derived = deriveSystemNominations({
      projects: [project("p1"), project("p2", 1)],
      assessmentsByProject: new Map([
        ["p1", [scores(5), scores(5), scores(5)]],
        ["p2", [scores(4), scores(4), scores(4)]],
      ]),
      validatedVotesByProject: new Map(),
    });
    const arch = derived.filter(
      (item) => item.awardType === AwardType.MOST_COMPLEX_ARCH,
    );
    expect(arch.map((item) => item.projectId).sort()).toEqual(["p1", "p2"]);
  });

  it("averages are computed per dimension", () => {
    const averages = computeAssessmentAverages([
      { ...scores(4), architectureScore: 2 },
      { ...scores(4), architectureScore: 4 },
    ]);
    expect(averages.architectureScore).toEqual({
      average: 3,
      assessorCount: 2,
    });
    expect(averages.uiUxScore.average).toBe(4);
  });
});

describe("system People's Choice from validated votes", () => {
  it("goes to the highest validated votes, requiring at least 10", () => {
    const none = deriveSystemNominations({
      projects: [project("p1")],
      assessmentsByProject: new Map(),
      validatedVotesByProject: new Map([["p1", 9]]),
    });
    expect(none).toEqual([]);

    const derived = deriveSystemNominations({
      projects: [project("p1"), project("p2", 5)],
      assessmentsByProject: new Map(),
      validatedVotesByProject: new Map([
        ["p1", 30],
        ["p2", 42],
      ]),
    });
    expect(derived).toHaveLength(1);
    expect(derived[0]).toMatchObject({
      projectId: "p2",
      awardType: AwardType.PEOPLES_CHOICE,
      source: NominationSource.USER_VOTE,
      validatedVotes: 42,
    });
  });

  it("breaks vote ties toward the earlier published project", () => {
    const derived = deriveSystemNominations({
      projects: [project("later", 10), project("earlier", 0)],
      assessmentsByProject: new Map(),
      validatedVotesByProject: new Map([
        ["later", 20],
        ["earlier", 20],
      ]),
    });
    expect(derived[0]?.projectId).toBe("earlier");
  });
});

import { describe, expect, it } from "bun:test";
import { parseAssessmentInput } from "./validation";

const validPayload = {
  projectId: " proj-1 ",
  architectureScore: 5,
  uiUxScore: 4,
  impactScore: 4,
  productionReadyScore: 3,
  innovationScore: 5,
  comment: "  Arsitekturnya rapi. ",
};

describe("parseAssessmentInput", () => {
  it("parses and trims a complete assessment", () => {
    expect(parseAssessmentInput(validPayload)).toEqual({
      ok: true,
      data: {
        projectId: "proj-1",
        architectureScore: 5,
        uiUxScore: 4,
        impactScore: 4,
        productionReadyScore: 3,
        innovationScore: 5,
        comment: "Arsitekturnya rapi.",
      },
    });
  });

  it("rejects scores outside 1-5 or non-integers", () => {
    for (const bad of [0, 6, 2.5, "abc", undefined]) {
      expect(
        parseAssessmentInput({ ...validPayload, uiUxScore: bad }).ok,
      ).toBe(false);
    }
  });

  it("rejects missing projectId and overlong comments", () => {
    expect(parseAssessmentInput({ ...validPayload, projectId: " " }).ok).toBe(
      false,
    );
    expect(
      parseAssessmentInput({ ...validPayload, comment: "x".repeat(501) }).ok,
    ).toBe(false);
  });
});

import { describe, expect, it } from "bun:test";
import { validateLecturerReview } from "./validation";

const validReview = {
  publicationStatus: "PUBLISHED",
  repoAccess: "OPEN_SOURCE",
  isRepoArchived: false,
  accessReason: "",
};

describe("validateLecturerReview", () => {
  it("accepts a valid publication decision", () => {
    expect(validateLecturerReview(validReview).ok).toBe(true);
  });

  it("rejects a status outside the available review decisions", () => {
    const result = validateLecturerReview({
      ...validReview,
      publicationStatus: "DRAFT",
    });

    expect(result).toEqual({
      ok: false,
      message: "Status verifikasi tidak valid.",
    });
  });

  it("rejects an invalid repository archive flag", () => {
    const result = validateLecturerReview({
      ...validReview,
      isRepoArchived: "false",
    });

    expect(result).toEqual({
      ok: false,
      message: "Status arsip repositori tidak valid.",
    });
  });
});

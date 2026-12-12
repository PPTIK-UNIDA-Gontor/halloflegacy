import { describe, expect, it } from "bun:test";
import { validateLecturerReview } from "./validation";

const validReview = {
  publicationStatus: "PUBLISHED",
  repoAccess: "OPEN_SOURCE",
  isRepoArchived: false,
  accessReason: "",
  reviewNote: "",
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

  it("requires a note when requesting revisions", () => {
    const result = validateLecturerReview({
      ...validReview,
      publicationStatus: "REVISION_REQUESTED",
      reviewNote: "   ",
    });

    expect(result).toEqual({
      ok: false,
      message: "Catatan revisi wajib diisi dan maksimal 2000 karakter.",
    });
  });

  it("accepts a revision request with a note", () => {
    const result = validateLecturerReview({
      ...validReview,
      publicationStatus: "REVISION_REQUESTED",
      reviewNote: "Mohon lengkapi deskripsi dampak proyek.",
    });

    expect(result).toMatchObject({
      ok: true,
      data: {
        publicationStatus: "REVISION_REQUESTED",
        reviewNote: "Mohon lengkapi deskripsi dampak proyek.",
      },
    });
  });
});

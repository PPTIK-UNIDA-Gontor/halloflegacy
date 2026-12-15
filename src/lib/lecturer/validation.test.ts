import { describe, expect, it } from "bun:test";
import { PublicationStatus } from "@prisma/client";
import {
  canLecturerTransition,
  lecturerActionRequiresNote,
  validateLecturerAchievementReview,
  validateLecturerPublishedRevisionReview,
  validateLecturerReview,
} from "./validation";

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

describe("validateLecturerAchievementReview", () => {
  it("accepts verification with or without a note", () => {
    expect(
      validateLecturerAchievementReview({ decision: "VERIFIED", note: "" }),
    ).toMatchObject({
      ok: true,
      data: { decision: "VERIFIED", note: null },
    });
    expect(
      validateLecturerAchievementReview({
        decision: "VERIFIED",
        note: " Bukti resmi sesuai. ",
      }),
    ).toMatchObject({
      ok: true,
      data: { decision: "VERIFIED", note: "Bukti resmi sesuai." },
    });
  });

  it("requires a note for revision requests and rejections", () => {
    for (const decision of ["REVISION_REQUESTED", "REJECTED"] as const) {
      expect(
        validateLecturerAchievementReview({ decision, note: "   " }),
      ).toEqual({
        ok: false,
        message:
          "Catatan wajib diisi saat menolak atau meminta revisi penghargaan.",
      });
    }
  });

  it("rejects invalid decisions and excessively long notes", () => {
    expect(
      validateLecturerAchievementReview({ decision: "PENDING", note: "" }),
    ).toMatchObject({ ok: false });

    expect(
      validateLecturerAchievementReview({
        decision: "VERIFIED",
        note: "x".repeat(2001),
      }),
    ).toMatchObject({ ok: false });
  });
});

describe("validateLecturerPublishedRevisionReview", () => {
  it("accepts applying a revision with an optional note", () => {
    expect(
      validateLecturerPublishedRevisionReview({
        decision: "APPLIED",
        note: "  Perubahan sesuai. ",
      }),
    ).toMatchObject({
      ok: true,
      data: { decision: "APPLIED", note: "Perubahan sesuai." },
    });
  });

  it("requires a note for revision requests and rejections", () => {
    for (const decision of ["REVISION_REQUESTED", "REJECTED"] as const) {
      expect(
        validateLecturerPublishedRevisionReview({ decision, note: "" }),
      ).toEqual({
        ok: false,
        message:
          "Catatan wajib diisi saat menolak atau meminta revisi perubahan proyek.",
      });
    }

    expect(
      validateLecturerPublishedRevisionReview({
        decision: "PENDING_REVIEW",
        note: "",
      }),
    ).toMatchObject({ ok: false });
  });
});

describe("lecturer transitions incl. cancelling published projects", () => {
  it("allows cancelling a PUBLISHED project via revision/archive/unavailable", () => {
    expect(
      canLecturerTransition(PublicationStatus.PUBLISHED, "ARCHIVED"),
    ).toBe(true);
    expect(
      canLecturerTransition(PublicationStatus.PUBLISHED, "UNAVAILABLE"),
    ).toBe(true);
    expect(
      canLecturerTransition(
        PublicationStatus.PUBLISHED,
        "REVISION_REQUESTED",
      ),
    ).toBe(true);
    expect(
      canLecturerTransition(PublicationStatus.PUBLISHED, "PUBLISHED"),
    ).toBe(false);
  });

  it("allows re-publishing archived/unavailable projects but blocks revision-requested", () => {
    expect(canLecturerTransition(PublicationStatus.ARCHIVED, "PUBLISHED")).toBe(
      true,
    );
    expect(
      canLecturerTransition(PublicationStatus.UNAVAILABLE, "PUBLISHED"),
    ).toBe(true);
    expect(
      canLecturerTransition(
        PublicationStatus.REVISION_REQUESTED,
        "PUBLISHED",
      ),
    ).toBe(false);
    expect(canLecturerTransition(PublicationStatus.DRAFT, "PUBLISHED")).toBe(
      false,
    );
  });

  it("requires a note when cancelling a published project", () => {
    expect(
      lecturerActionRequiresNote(PublicationStatus.PUBLISHED, "ARCHIVED"),
    ).toBe(true);
    expect(
      lecturerActionRequiresNote(PublicationStatus.PUBLISHED, "UNAVAILABLE"),
    ).toBe(true);
    expect(
      lecturerActionRequiresNote(
        PublicationStatus.PENDING_REVIEW,
        "ARCHIVED",
      ),
    ).toBe(false);
    expect(
      lecturerActionRequiresNote(PublicationStatus.PUBLISHED, "PUBLISHED"),
    ).toBe(false);
  });
});

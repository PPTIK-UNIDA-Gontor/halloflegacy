import { describe, expect, it } from "bun:test";
import { AwardType, PublicationStatus, UserRole } from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import { MODERATOR_ALLOWED_ROLES } from "@/lib/moderator/validation";
import {
  CURATED_AWARD_TYPES,
  getCuratedAwardLabel,
  validateNominationCreationRules,
  validateNominationInput,
} from "./awards";

describe("curated award authorization", () => {
  const messages = {
    unauthenticatedMessage: "Masuk untuk mengelola penghargaan proyek.",
    forbiddenMessage:
      "Hanya moderator atau admin yang dapat mengelola penghargaan.",
  };

  it("rejects unauthenticated requests with 401", async () => {
    const request = new Request("http://localhost/api/moderator/nominations", {
      method: "POST",
    });

    const result = await requireRoleApi(
      request,
      MODERATOR_ALLOWED_ROLES,
      messages,
      {
        getSession: async () => null,
        findActor: async () => null,
      },
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(401);
    }
  });

  it("rejects STUDENT and LECTURER roles with 403", async () => {
    for (const role of [UserRole.STUDENT, UserRole.LECTURER]) {
      const request = new Request(
        "http://localhost/api/moderator/nominations",
        { method: "POST" },
      );

      const result = await requireRoleApi(
        request,
        MODERATOR_ALLOWED_ROLES,
        messages,
        {
          getSession: async () => ({ user: { id: "user-1" } }),
          findActor: async () => ({
            id: "user-1",
            name: "Pengguna",
            email: "user@example.ac.id",
            role,
          }),
        },
      );

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.response.status).toBe(403);
      }
    }
  });

  it("allows MODERATOR and ADMIN roles", async () => {
    for (const role of [UserRole.MODERATOR, UserRole.ADMIN]) {
      const request = new Request(
        "http://localhost/api/moderator/nominations",
        { method: "POST" },
      );

      const result = await requireRoleApi(
        request,
        MODERATOR_ALLOWED_ROLES,
        messages,
        {
          getSession: async () => ({ user: { id: "curator-1" } }),
          findActor: async () => ({
            id: "curator-1",
            name: "Kurator",
            email: "curator@example.ac.id",
            role,
          }),
        },
      );

      expect(result).toEqual({
        ok: true,
        actor: {
          id: "curator-1",
          name: "Kurator",
          email: "curator@example.ac.id",
          role,
        },
      });
    }
  });
});

describe("curated award validation and creation rules", () => {
  it("requires verified votes (> 0) to award PEOPLES_CHOICE", () => {
    expect(CURATED_AWARD_TYPES).not.toContain(AwardType.PEOPLES_CHOICE);
    expect(getCuratedAwardLabel(AwardType.PEOPLES_CHOICE)).toBeNull();

    const parsed = validateNominationInput({
      projectId: "proj-1",
      awardType: AwardType.PEOPLES_CHOICE,
      periodLabel: "Semester Ganjil 2026/2027",
    });
    expect(parsed.ok).toBe(true);

    if (parsed.ok) {
      expect(
        validateNominationCreationRules({
          projectStatus: PublicationStatus.PUBLISHED,
          existingNominations: [],
          input: parsed.data,
          verifiedVoteCount: 0,
        }),
      ).toEqual({
        ok: false,
        message:
          "Penghargaan People's Choice hanya dapat diberikan untuk proyek yang memiliki vote tervalidasi.",
      });

      expect(
        validateNominationCreationRules({
          projectStatus: PublicationStatus.PUBLISHED,
          existingNominations: [],
          input: parsed.data,
          verifiedVoteCount: 15,
        }),
      ).toEqual({ ok: true });
    }
  });

  it("validates and normalizes valid curated award payloads", () => {
    const valid = validateNominationInput({
      projectId: " proj-1 ",
      awardType: AwardType.BEST_UI_UX,
      periodLabel: "  Semester   Ganjil 2026/2027 ",
      notes: "  Alur navigasi sangat intuitif.  ",
    });

    expect(valid).toEqual({
      ok: true,
      data: {
        projectId: "proj-1",
        awardType: AwardType.BEST_UI_UX,
        periodLabel: "Semester Ganjil 2026/2027",
        notes: "Alur navigasi sangat intuitif.",
      },
    });
  });

  it("rejects unpublished projects", () => {
    const input = {
      projectId: "proj-draft",
      awardType: AwardType.PRODUCTION_READY,
      periodLabel: "Semester Ganjil 2026/2027",
      notes: null,
    } as const;

    for (const status of [
      PublicationStatus.DRAFT,
      PublicationStatus.PENDING_REVIEW,
      PublicationStatus.REVISION_REQUESTED,
      PublicationStatus.ARCHIVED,
      PublicationStatus.UNAVAILABLE,
    ]) {
      const result = validateNominationCreationRules({
        projectStatus: status,
        existingNominations: [],
        input,
      });

      expect(result).toEqual({
        ok: false,
        message:
          "Penghargaan hanya dapat diberikan kepada proyek yang berstatus PUBLISHED.",
      });
    }
  });

  it("rejects duplicate awards for the same project, awardType, and period", () => {
    const duplicateWithPeriod = validateNominationCreationRules({
      projectStatus: PublicationStatus.PUBLISHED,
      existingNominations: [
        {
          awardType: AwardType.MOST_COMPLEX_ARCH,
          periodLabel: "Semester Ganjil 2026/2027",
        },
      ],
      input: {
        projectId: "proj-1",
        awardType: AwardType.MOST_COMPLEX_ARCH,
        periodLabel: "semester ganjil 2026/2027",
        notes: null,
      },
    });
    expect(duplicateWithPeriod).toEqual({
      ok: false,
      message:
        "Penghargaan dengan jenis dan periode yang sama sudah terdaftar untuk proyek ini.",
    });

    const duplicateWithoutPeriod = validateNominationCreationRules({
      projectStatus: PublicationStatus.PUBLISHED,
      existingNominations: [
        {
          awardType: AwardType.THE_PIONEER,
          periodLabel: null,
        },
      ],
      input: {
        projectId: "proj-1",
        awardType: AwardType.THE_PIONEER,
        periodLabel: null,
        notes: "Catatan lain",
      },
    });
    expect(duplicateWithoutPeriod).toEqual({
      ok: false,
      message:
        "Penghargaan dengan jenis dan periode yang sama sudah terdaftar untuk proyek ini.",
    });

    const differentPeriod = validateNominationCreationRules({
      projectStatus: PublicationStatus.PUBLISHED,
      existingNominations: [
        {
          awardType: AwardType.BEST_UI_UX,
          periodLabel: "Semester Ganjil 2025/2026",
        },
      ],
      input: {
        projectId: "proj-1",
        awardType: AwardType.BEST_UI_UX,
        periodLabel: "Semester Ganjil 2026/2027",
        notes: null,
      },
    });
    expect(differentPeriod).toEqual({ ok: true });
  });
});

import { describe, expect, it } from "bun:test";
import {
  validateProjectSubmission,
  validateTechStackTaxonomySelection,
} from "./validation";
import { MAX_PROJECT_COLLABORATORS } from "@/lib/projects/shared/options";
import { MAX_PROJECT_ACHIEVEMENTS } from "@/lib/projects/shared/achievements";
import { MAX_PROJECT_TECH_STACK } from "@/lib/projects/shared/tech-stack";

const validSubmission = {
  academicTermId: "term-1",
  title: "Sistem Informasi Perpustakaan",
  description:
    "Sistem untuk mengelola koleksi perpustakaan dan peminjaman buku secara daring.",
  studyLevel: "ROOKIE",
  projectType: "COURSEWORK",
  repoAccess: "PRIVATE",
};

describe("validateProjectSubmission", () => {
  it("accepts a valid initial project submission", () => {
    expect(validateProjectSubmission(validSubmission).ok).toBe(true);
  });

  it("accepts and trims collaborator account IDs", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      collaboratorIds: [" student-1 "],
    });

    expect(result).toMatchObject({
      ok: true,
      data: { collaboratorIds: ["student-1"] },
    });
  });

  it("rejects duplicate or excessive collaborator IDs", () => {
    expect(
      validateProjectSubmission({
        ...validSubmission,
        collaboratorIds: ["student-1", "student-1"],
      }),
    ).toMatchObject({ ok: false });

    expect(
      validateProjectSubmission({
        ...validSubmission,
        collaboratorIds: Array.from(
          { length: MAX_PROJECT_COLLABORATORS + 1 },
          (_, index) => `student-${index}`,
        ),
      }),
    ).toMatchObject({ ok: false });
  });

  it("rejects a collaborator list with invalid values", () => {
    expect(
      validateProjectSubmission({
        ...validSubmission,
        collaboratorIds: "student-1",
      }),
    ).toMatchObject({ ok: false });
  });

  it("accepts Gmail invitations and normalizes email casing", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      collaboratorEmails: ["  Teammate.Gmail@gmail.com  "],
    });

    expect(result).toMatchObject({
      ok: true,
      data: { collaboratorEmails: ["teammate.gmail@gmail.com"] },
    });
  });

  it("rejects invalid or duplicate invitation emails", () => {
    expect(
      validateProjectSubmission({
        ...validSubmission,
        collaboratorEmails: ["not-an-email"],
      }),
    ).toMatchObject({ ok: false });

    expect(
      validateProjectSubmission({
        ...validSubmission,
        collaboratorEmails: ["teammate@gmail.com", "TEAMMATE@gmail.com"],
      }),
    ).toMatchObject({ ok: false });
  });

  it("enforces the collaborator limit across accounts and email invitations", () => {
    expect(
      validateProjectSubmission({
        ...validSubmission,
        collaboratorIds: Array.from({ length: MAX_PROJECT_COLLABORATORS }, (_, index) =>
          `student-${index}`,
        ),
        collaboratorEmails: ["teammate@gmail.com"],
      }),
    ).toMatchObject({ ok: false });
  });

  it("requires a repository URL and license for open-source projects", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      repoAccess: "OPEN_SOURCE",
    });

    expect(result).toEqual({
      ok: false,
      message: "URL repositori wajib diisi untuk proyek open source.",
    });
  });

  it("rejects non-HTTP repository URLs", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      repoUrl: "javascript:alert(1)",
    });

    expect(result).toEqual({
      ok: false,
      message: "URL repositori harus berupa URL HTTP atau HTTPS.",
    });
  });

  it("accepts and trims selected supervisor IDs", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      supervisorIds: ["  supervisor-1 ", "supervisor-2"],
    });

    expect(result).toMatchObject({
      ok: true,
      data: { supervisorIds: ["supervisor-1", "supervisor-2"] },
    });
  });

  it("rejects duplicate supervisor IDs", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      supervisorIds: ["supervisor-1", "supervisor-1"],
    });

    expect(result).toEqual({
      ok: false,
      message: "Dosen pembimbing tidak boleh dipilih lebih dari sekali.",
    });
  });

  it("rejects an invalid supervisor ID", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      supervisorIds: ["  "],
    });

    expect(result).toEqual({
      ok: false,
      message: "Daftar dosen pembimbing tidak valid.",
    });
  });

  it("accepts and trims optional techStackIds", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      techStackIds: [" tax-ts ", "tax-next"],
    });

    expect(result).toMatchObject({
      ok: true,
      data: { techStackIds: ["tax-ts", "tax-next"] },
    });
  });

  it("rejects invalid, duplicate, or excessive techStackIds", () => {
    expect(
      validateProjectSubmission({
        ...validSubmission,
        techStackIds: "tax-ts",
      }),
    ).toMatchObject({ ok: false });

    expect(
      validateProjectSubmission({
        ...validSubmission,
        techStackIds: ["tax-ts", "tax-ts"],
      }),
    ).toMatchObject({
      ok: false,
      message: "Tech stack tidak boleh dipilih lebih dari sekali.",
    });

    expect(
      validateProjectSubmission({
        ...validSubmission,
        techStackIds: Array.from(
          { length: MAX_PROJECT_TECH_STACK + 1 },
          (_, index) => `tax-${index}`,
        ),
      }),
    ).toMatchObject({ ok: false });
  });

  it("accepts and normalizes valid customTechStacks", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      customTechStacks: [
        { category: "TECH_LANGUAGE", name: "  C  " },
        { category: "TECH_FRAMEWORK", name: "  Astro   SSR " },
      ],
    });

    expect(result).toMatchObject({
      ok: true,
      data: {
        customTechStacks: [
          { category: "TECH_LANGUAGE", name: "C" },
          { category: "TECH_FRAMEWORK", name: "Astro SSR" },
        ],
      },
    });
  });

  it("rejects invalid category, duplicate, or excessive combined customTechStacks", () => {
    expect(
      validateProjectSubmission({
        ...validSubmission,
        customTechStacks: [{ category: "PLATFORM", name: "Web" }],
      }),
    ).toMatchObject({
      ok: false,
      message: "Kategori tech stack custom tidak diizinkan.",
    });

    expect(
      validateProjectSubmission({
        ...validSubmission,
        customTechStacks: [
          { category: "TECH_LANGUAGE", name: "Zig" },
          { category: "TECH_LANGUAGE", name: "zig" },
        ],
      }),
    ).toMatchObject({
      ok: false,
      message: "Tech stack custom tidak boleh duplikat dalam kategori yang sama.",
    });

    expect(
      validateProjectSubmission({
        ...validSubmission,
        techStackIds: Array.from(
          { length: MAX_PROJECT_TECH_STACK },
          (_, index) => `tax-${index}`,
        ),
        customTechStacks: [{ category: "TECH_INFRA_TOOLS", name: "Coolify" }],
      }),
    ).toMatchObject({ ok: false });
  });

  it("accepts and normalizes verified external achievement claims", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      achievements: [
        {
          title: "  Gemastik   2025 ",
          organizer: " Kemendiktisaintek ",
          level: "NATIONAL",
          category: "COMPETITION",
          placementLabel: " Juara 1 ",
          placementRank: "1",
          awardedAt: "2025-11-01T00:00:00.000Z",
          description: " Divisi pengembangan perangkat lunak. ",
          evidenceUrl: "https://example.com/gemastik-2025",
        },
      ],
    });

    expect(result).toMatchObject({
      ok: true,
      data: {
        achievements: [
          {
            title: "Gemastik 2025",
            organizer: "Kemendiktisaintek",
            placementLabel: "Juara 1",
            placementRank: 1,
            evidenceUrl: "https://example.com/gemastik-2025",
          },
        ],
      },
    });
  });

  it("rejects achievement claims without evidence, with future dates, or with invalid rank", () => {
    const validAchievement = {
      title: "Gemastik 2025",
      organizer: "Kemendiktisaintek",
      level: "NATIONAL",
      category: "COMPETITION",
      placementLabel: "Juara 1",
      placementRank: 1,
      awardedAt: "2025-11-01T00:00:00.000Z",
      evidenceUrl: "https://example.com/gemastik-2025",
    };

    expect(
      validateProjectSubmission({
        ...validSubmission,
        achievements: [{ ...validAchievement, evidenceUrl: "" }],
      }),
    ).toMatchObject({ ok: false });

    expect(
      validateProjectSubmission({
        ...validSubmission,
        achievements: [
          { ...validAchievement, awardedAt: "2999-01-01T00:00:00.000Z" },
        ],
      }),
    ).toMatchObject({ ok: false });

    expect(
      validateProjectSubmission({
        ...validSubmission,
        achievements: [{ ...validAchievement, placementRank: 0 }],
      }),
    ).toMatchObject({ ok: false });

    expect(
      validateProjectSubmission({
        ...validSubmission,
        achievements: [{ ...validAchievement, level: "GALAXY" }],
      }),
    ).toMatchObject({ ok: false });
  });

  it("rejects duplicate or excessive achievement claims", () => {
    const validAchievement = {
      title: "Gemastik 2025",
      organizer: "Kemendiktisaintek",
      level: "NATIONAL",
      category: "COMPETITION",
      placementLabel: "Juara 1",
      placementRank: 1,
      awardedAt: "2025-11-01T00:00:00.000Z",
      evidenceUrl: "https://example.com/gemastik-2025",
    };

    expect(
      validateProjectSubmission({
        ...validSubmission,
        achievements: [validAchievement, { ...validAchievement }],
      }),
    ).toMatchObject({ ok: false });

    expect(
      validateProjectSubmission({
        ...validSubmission,
        achievements: Array.from(
          { length: MAX_PROJECT_ACHIEVEMENTS + 1 },
          (_, index) => ({
            ...validAchievement,
            title: `Penghargaan ${index}`,
          }),
        ),
      }),
    ).toMatchObject({ ok: false });
  });
});

describe("validateTechStackTaxonomySelection", () => {
  it("accepts allowed tech stack categories", () => {
    const result = validateTechStackTaxonomySelection(
      ["t-lang", "t-fw", "t-db", "t-infra"],
      [
        { id: "t-lang", category: "TECH_LANGUAGE" },
        { id: "t-fw", category: "TECH_FRAMEWORK" },
        { id: "t-db", category: "TECH_DATABASE" },
        { id: "t-infra", category: "TECH_INFRA_TOOLS" },
      ],
    );

    expect(result).toEqual({
      ok: true,
      ids: ["t-lang", "t-fw", "t-db", "t-infra"],
    });
  });

  it("rejects missing taxonomy IDs", () => {
    const result = validateTechStackTaxonomySelection(
      ["t-lang", "missing-id"],
      [{ id: "t-lang", category: "TECH_LANGUAGE" }],
    );

    expect(result).toEqual({
      ok: false,
      message: "Sebagian pilihan tech stack tidak ditemukan.",
    });
  });

  it("rejects disallowed taxonomy categories such as PLATFORM or USE_CASE", () => {
    const result = validateTechStackTaxonomySelection(
      ["t-platform"],
      [{ id: "t-platform", category: "PLATFORM" }],
    );

    expect(result).toEqual({
      ok: false,
      message: "Kategori taxonomy tech stack tidak diizinkan.",
    });
  });
});

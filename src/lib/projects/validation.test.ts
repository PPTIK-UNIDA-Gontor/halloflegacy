import { describe, expect, it } from "bun:test";
import {
  validateProjectSubmission,
  validateTechStackTaxonomySelection,
} from "./validation";
import { MAX_PROJECT_COLLABORATORS } from "@/lib/projects/shared/options";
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

  it("trims a manually entered supervisor name", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      supervisorName: "  Dr. Dosen  ",
    });

    expect(result).toMatchObject({
      ok: true,
      data: { supervisorName: "Dr. Dosen" },
    });
  });

  it("rejects a supervisor name longer than 160 characters", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      supervisorName: "D".repeat(161),
    });

    expect(result).toEqual({
      ok: false,
      message: "Nama dosen pembimbing maksimal 160 karakter.",
    });
  });

  it("accepts and trims a selected supervisorId", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      supervisorId: "  supervisor-1 ",
    });

    expect(result).toMatchObject({
      ok: true,
      data: { supervisorId: "supervisor-1" },
    });
  });

  it("rejects a supervisorId longer than 128 characters", () => {
    const result = validateProjectSubmission({
      ...validSubmission,
      supervisorId: "s".repeat(129),
    });

    expect(result).toEqual({
      ok: false,
      message: "Dosen pembimbing maksimal 128 karakter.",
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

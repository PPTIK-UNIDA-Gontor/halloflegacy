import { describe, expect, it } from "bun:test";
import { RepoAccess } from "@prisma/client";
import { validateProjectMetadata } from "./validation";

const validMetadata = {
  academicTermId: "term-1",
  title: "Sistem Informasi Perpustakaan",
  description:
    "Sistem untuk mengelola koleksi perpustakaan dan peminjaman buku secara daring.",
  angkatan: 2023,
  studyLevel: "ROOKIE" as const,
  projectType: "COURSEWORK" as const,
  repoUrl: "https://github.com/example/library",
  licenseName: "MIT",
};

describe("validateProjectMetadata", () => {
  it("accepts metadata without exposing publication or repository decisions", () => {
    const result = validateProjectMetadata(
      {
        ...validMetadata,
        publicationStatus: "PUBLISHED",
        repoAccess: "PRIVATE",
      },
      RepoAccess.OPEN_SOURCE,
    );

    expect(result).toEqual({
      ok: true,
      data: {
        ...validMetadata,
      },
    });
  });

  it("validates repository requirements against the stored access classification", () => {
    const result = validateProjectMetadata(
      {
        ...validMetadata,
        repoUrl: "",
        licenseName: "",
        repoAccess: "PRIVATE",
      },
      RepoAccess.OPEN_SOURCE,
    );

    expect(result).toEqual({
      ok: false,
      message: "URL repositori wajib diisi untuk proyek open source.",
    });
  });

  it("validates optional techStackIds on moderator metadata updates", () => {
    const accepted = validateProjectMetadata(
      {
        ...validMetadata,
        techStackIds: [" tax-1 ", "tax-2"],
        customTechStacks: [{ category: "TECH_INFRA_TOOLS", name: " Coolify " }],
      },
      RepoAccess.OPEN_SOURCE,
    );
    expect(accepted).toMatchObject({
      ok: true,
      data: {
        techStackIds: ["tax-1", "tax-2"],
        customTechStacks: [{ category: "TECH_INFRA_TOOLS", name: "Coolify" }],
      },
    });

    const rejected = validateProjectMetadata(
      {
        ...validMetadata,
        techStackIds: ["tax-1", "tax-1"],
      },
      RepoAccess.OPEN_SOURCE,
    );
    expect(rejected).toMatchObject({
      ok: false,
      message: "Tech stack tidak boleh dipilih lebih dari sekali.",
    });
  });
});

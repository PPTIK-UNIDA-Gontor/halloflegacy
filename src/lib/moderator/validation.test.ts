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
});

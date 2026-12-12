import { describe, expect, it } from "bun:test";
import { validateProjectSubmission } from "./validation";

const validSubmission = {
  academicTermId: "term-1",
  title: "Sistem Informasi Perpustakaan",
  description:
    "Sistem untuk mengelola koleksi perpustakaan dan peminjaman buku secara daring.",
  angkatan: 2023,
  studyLevel: "ROOKIE",
  projectType: "COURSEWORK",
  repoAccess: "PRIVATE",
};

describe("validateProjectSubmission", () => {
  it("accepts a valid initial project submission", () => {
    expect(validateProjectSubmission(validSubmission).ok).toBe(true);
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
});

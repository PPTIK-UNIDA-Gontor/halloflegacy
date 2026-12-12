import { describe, expect, it } from "bun:test";
import { validateProjectSubmission } from "./validation";
import { MAX_PROJECT_COLLABORATORS } from "./options";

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
});

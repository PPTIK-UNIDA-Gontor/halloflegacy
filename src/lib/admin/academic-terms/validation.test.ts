import { describe, expect, it } from "bun:test";
import { validateAcademicTerm } from "@/lib/admin/academic-terms/validation";

const validTerm = {
  academicYear: "2025/2026",
  semesterType: "ODD",
  semesterNumber: 1,
  startDate: "2025-08-01",
  endDate: "2026-01-31",
  label: "Semester Ganjil 2025/2026",
};

describe("validateAcademicTerm", () => {
  it("accepts a valid academic term", () => {
    expect(validateAcademicTerm(validTerm).ok).toBe(true);
  });

  it("requires consecutive academic years", () => {
    const result = validateAcademicTerm({
      ...validTerm,
      academicYear: "2025/2027",
    });

    expect(result).toEqual({
      ok: false,
      message:
        "Tahun akademik harus berformat berurutan, misalnya 2025/2026.",
    });
  });

  it("rejects an end date that is not after the start date", () => {
    const result = validateAcademicTerm({
      ...validTerm,
      endDate: "2025-07-31",
    });

    expect(result).toEqual({
      ok: false,
      message: "Tanggal selesai harus setelah tanggal mulai.",
    });
  });
});

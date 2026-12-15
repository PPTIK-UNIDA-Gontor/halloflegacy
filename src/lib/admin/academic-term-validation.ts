export type AcademicTermInput = {
  academicYear: string;
  startDate: Date;
  endDate: Date;
  label: string;
};

export type AcademicTermValidation =
  { ok: true; data: AcademicTermInput } | { ok: false; message: string };

function isDateOnly(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function validateAcademicTerm(
  raw: Record<string, unknown>,
): AcademicTermValidation {
  const academicYear =
    typeof raw.academicYear === "string" ? raw.academicYear.trim() : "";
  const academicYearParts = /^(\d{4})\/(\d{4})$/.exec(academicYear);
  if (
    !academicYearParts ||
    Number(academicYearParts[2]) !== Number(academicYearParts[1]) + 1
  ) {
    return {
      ok: false,
      message: "Tahun akademik harus berformat berurutan, misalnya 2025/2026.",
    };
  }

  if (!isDateOnly(raw.startDate) || !isDateOnly(raw.endDate)) {
    return {
      ok: false,
      message:
        "Tanggal mulai dan selesai harus diisi dengan tanggal yang valid.",
    };
  }

  const startDate = new Date(`${raw.startDate}T00:00:00.000Z`);
  const endDate = new Date(`${raw.endDate}T00:00:00.000Z`);
  if (endDate <= startDate) {
    return {
      ok: false,
      message: "Tanggal selesai harus setelah tanggal mulai.",
    };
  }

  const label = typeof raw.label === "string" ? raw.label.trim() : "";
  if (label.length < 3 || label.length > 120) {
    return {
      ok: false,
      message: "Label periode harus terdiri dari 3-120 karakter.",
    };
  }

  return {
    ok: true,
    data: {
      academicYear,
      startDate,
      endDate,
      label,
    },
  };
}

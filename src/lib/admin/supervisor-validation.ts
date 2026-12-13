export type SupervisorInput = {
  name: string;
  nidn?: string;
  email?: string;
  isActive: boolean;
};

export type SupervisorValidation =
  | { ok: true; data: SupervisorInput }
  | { ok: false; message: string };

function parseOptionalText(
  value: unknown,
  label: string,
  maxLength: number,
): { ok: true; value?: string } | { ok: false; message: string } {
  if (value === undefined || value === null || value === "") {
    return { ok: true };
  }
  if (typeof value !== "string") {
    return { ok: false, message: `${label} tidak valid.` };
  }

  const trimmed = value.trim().replace(/\s+/g, " ");
  if (trimmed.length > maxLength) {
    return {
      ok: false,
      message: `${label} maksimal ${maxLength} karakter.`,
    };
  }
  return { ok: true, ...(trimmed ? { value: trimmed } : {}) };
}

export function validateSupervisor(
  raw: Record<string, unknown>,
): SupervisorValidation {
  const name =
    typeof raw.name === "string"
      ? raw.name.trim().replace(/\s+/g, " ")
      : "";
  if (name.length < 2 || name.length > 160) {
    return {
      ok: false,
      message: "Nama dosen pembimbing harus terdiri dari 2-160 karakter.",
    };
  }

  const nidn = parseOptionalText(raw.nidn, "NIDN", 64);
  if (!nidn.ok) return nidn;
  if (nidn.value && !/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(nidn.value)) {
    return {
      ok: false,
      message: "NIDN hanya boleh berisi huruf, angka, dan tanda hubung.",
    };
  }

  const email = parseOptionalText(raw.email, "Email", 254);
  if (!email.ok) return email;
  if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    return { ok: false, message: "Email dosen pembimbing tidak valid." };
  }

  if (
    raw.isActive !== undefined &&
    raw.isActive !== null &&
    typeof raw.isActive !== "boolean"
  ) {
    return { ok: false, message: "Status aktif supervisor tidak valid." };
  }

  return {
    ok: true,
    data: {
      name,
      ...(nidn.value ? { nidn: nidn.value } : {}),
      ...(email.value ? { email: email.value.toLowerCase() } : {}),
      isActive: raw.isActive === undefined || raw.isActive === null ? true : raw.isActive,
    },
  };
}

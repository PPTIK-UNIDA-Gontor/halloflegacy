export const ANGKATAN_MIN_YEAR = 1990;
export const ANGKATAN_MAX_YEAR = 2100;

export type ParsedAngkatan = {
  id: number;
};

export type AngkatanValidation =
  | { ok: true; data: ParsedAngkatan }
  | { ok: false; message: string };

export function validateAngkatanPayload(
  raw: Record<string, unknown>,
): AngkatanValidation {
  const value = raw.id;
  const parsed =
    typeof value === "number" ? value : Number(String(value ?? "").trim());

  if (
    !Number.isInteger(parsed) ||
    parsed < ANGKATAN_MIN_YEAR ||
    parsed > ANGKATAN_MAX_YEAR
  ) {
    return {
      ok: false,
      message: `Angkatan harus berupa tahun yang valid (${ANGKATAN_MIN_YEAR}-${ANGKATAN_MAX_YEAR}).`,
    };
  }

  return { ok: true, data: { id: parsed } };
}

export function parseAngkatanId(raw: unknown): number | null {
  const validation = validateAngkatanPayload({ id: raw });
  return validation.ok ? validation.data.id : null;
}

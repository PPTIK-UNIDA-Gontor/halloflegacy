import { ASSESSMENT_DIMENSIONS, type AssessmentScoreSet } from "@/lib/projects/shared/awards";

export const MIN_ASSESSMENT_SCORE = 1;
export const MAX_ASSESSMENT_SCORE = 5;
export const MAX_ASSESSMENT_COMMENT_LENGTH = 500;

export type ValidatedAssessmentInput = AssessmentScoreSet & {
  projectId: string;
  comment: string | null;
};

export type AssessmentInputValidationResult =
  | { ok: true; data: ValidatedAssessmentInput }
  | { ok: false; message: string };

function parseScore(
  value: unknown,
  label: string,
): { ok: true; value: number } | { ok: false; message: string } {
  const numeric = Number(value);
  if (
    !Number.isInteger(numeric) ||
    numeric < MIN_ASSESSMENT_SCORE ||
    numeric > MAX_ASSESSMENT_SCORE
  ) {
    return {
      ok: false,
      message: `Penilaian ${label} harus bilangan bulat ${MIN_ASSESSMENT_SCORE}-${MAX_ASSESSMENT_SCORE}.`,
    };
  }
  return { ok: true, value: numeric };
}

export function parseAssessmentInput(
  raw: unknown,
): AssessmentInputValidationResult {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, message: "Payload penilaian tidak valid." };
  }

  const record = raw as Record<string, unknown>;
  const projectId =
    typeof record.projectId === "string" ? record.projectId.trim() : "";
  if (!projectId || projectId.length > 128) {
    return { ok: false, message: "Proyek yang dinilai wajib disertakan." };
  }

  const scores = {} as AssessmentScoreSet;
  for (const { dimension, label } of ASSESSMENT_DIMENSIONS) {
    const parsed = parseScore(record[dimension], label);
    if (!parsed.ok) return parsed;
    scores[dimension] = parsed.value;
  }

  let comment: string | null = null;
  if (record.comment !== undefined && record.comment !== null) {
    if (typeof record.comment !== "string") {
      return { ok: false, message: "Komentar penilaian tidak valid." };
    }
    const trimmed = record.comment.trim();
    if (trimmed.length > MAX_ASSESSMENT_COMMENT_LENGTH) {
      return {
        ok: false,
        message: `Komentar penilaian maksimal ${MAX_ASSESSMENT_COMMENT_LENGTH} karakter.`,
      };
    }
    comment = trimmed || null;
  }

  return { ok: true, data: { projectId, comment, ...scores } };
}

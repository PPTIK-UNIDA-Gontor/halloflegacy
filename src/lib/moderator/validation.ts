import { UserRole, type RepoAccess } from "@prisma/client";

export const MODERATOR_ALLOWED_ROLES = [
  UserRole.MODERATOR,
  UserRole.ADMIN,
] as const;
import {
  parseLineageDraftList,
  type LineageDraftInput,
  type NormalizedLineageDraft,
} from "@/lib/projects/shared/lineage";
import {
  validateProjectSubmission,
  type ProjectSubmissionInput,
} from "@/lib/projects/validation";

export type ProjectMetadataInput = Omit<
  ProjectSubmissionInput,
  "repoAccess" | "collaboratorIds" | "collaboratorEmails"
> & {
  incomingLineages?: LineageDraftInput[];
  outgoingLineages?: LineageDraftInput[];
};

export type ValidatedProjectMetadata = Omit<
  ProjectMetadataInput,
  "incomingLineages" | "outgoingLineages"
> & {
  incomingLineages?: NormalizedLineageDraft[];
  outgoingLineages?: NormalizedLineageDraft[];
};

export type ProjectMetadataValidation =
  | { ok: true; data: ValidatedProjectMetadata }
  | { ok: false; message: string };

export function validateProjectMetadata(
  raw: Record<string, unknown>,
  repoAccess: RepoAccess,
  currentProjectId = "",
): ProjectMetadataValidation {
  const validation = validateProjectSubmission({
    ...raw,
    repoAccess,
  });
  if (!validation.ok) return validation;

  const { repoAccess: validatedRepoAccess, ...data } = validation.data;
  if (validatedRepoAccess !== repoAccess) {
    return { ok: false, message: "Status akses repositori tidak valid." };
  }

  const incomingLineages = parseLineageDraftList(
    raw.incomingLineages,
    currentProjectId,
    "proyek asal",
  );
  if (!incomingLineages.ok) return incomingLineages;

  const outgoingLineages = parseLineageDraftList(
    raw.outgoingLineages,
    currentProjectId,
    "karya lanjutan",
  );
  if (!outgoingLineages.ok) return outgoingLineages;

  if (incomingLineages.value && outgoingLineages.value) {
    const incomingIds = new Set(
      incomingLineages.value.map((item) => item.projectId),
    );
    const conflict = outgoingLineages.value.find((item) =>
      incomingIds.has(item.projectId),
    );
    if (conflict) {
      return {
        ok: false,
        message:
          "Proyek yang sama tidak boleh menjadi proyek asal sekaligus karya lanjutan (siklus).",
      };
    }
  }

  return {
    ok: true,
    data: {
      ...data,
      ...(incomingLineages.value !== undefined
        ? { incomingLineages: incomingLineages.value }
        : {}),
      ...(outgoingLineages.value !== undefined
        ? { outgoingLineages: outgoingLineages.value }
        : {}),
    },
  };
}

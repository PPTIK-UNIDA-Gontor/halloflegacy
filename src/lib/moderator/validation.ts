import type { RepoAccess } from "@prisma/client";
import {
  validateProjectSubmission,
  type ProjectSubmissionInput,
} from "@/lib/projects/validation";

export type ProjectMetadataInput = Omit<
  ProjectSubmissionInput,
  "repoAccess" | "collaboratorIds" | "collaboratorEmails"
>;

export type ProjectMetadataValidation =
  | { ok: true; data: ProjectMetadataInput }
  | { ok: false; message: string };

export function validateProjectMetadata(
  raw: Record<string, unknown>,
  repoAccess: RepoAccess,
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
  return { ok: true, data };
}

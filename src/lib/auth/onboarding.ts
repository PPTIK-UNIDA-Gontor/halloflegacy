const GITHUB_USERNAME_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

export const MAX_NIM_OR_NIDN_LENGTH = 60;

export type OnboardingPatchInput = {
  angkatan?: number;
  nimOrNidn?: string | null;
  githubUsername?: string | null;
};

export type OnboardingPatchValidation =
  | { ok: true; data: OnboardingPatchInput }
  | { ok: false; message: string };

export function resolveSafeRedirectTarget(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/";
  }
  return raw;
}

export function buildOnboardingUrl(params: {
  redirect?: string | null;
  invite?: string | null;
  email?: string | null;
}): string {
  const search = new URLSearchParams();
  if (params.redirect && params.redirect !== "/") {
    search.set("redirect", resolveSafeRedirectTarget(params.redirect));
  }
  if (params.invite) {
    search.set("invite", params.invite);
  }
  if (params.email) {
    search.set("email", params.email);
  }
  const query = search.toString();
  return query ? `/lengkapi-profil?${query}` : "/lengkapi-profil";
}

export function validateOnboardingPatch(
  rawPayload: unknown,
): OnboardingPatchValidation {
  if (
    !rawPayload ||
    typeof rawPayload !== "object" ||
    Array.isArray(rawPayload)
  ) {
    return { ok: false, message: "Format data tidak valid." };
  }

  const raw = rawPayload as Record<string, unknown>;
  const data: OnboardingPatchInput = {};

  if ("angkatan" in raw) {
    const rawAngkatan = raw.angkatan;
    if (rawAngkatan === null || rawAngkatan === "") {
      return { ok: false, message: "Angkatan wajib dipilih." };
    }
    const parsed =
      typeof rawAngkatan === "number"
        ? rawAngkatan
        : Number(String(rawAngkatan).trim());
    if (!Number.isInteger(parsed) || parsed < 1990 || parsed > 2100) {
      return {
        ok: false,
        message: "Angkatan harus berupa tahun yang valid (1990-2100).",
      };
    }
    data.angkatan = parsed;
  }

  if ("nimOrNidn" in raw) {
    const rawNim = raw.nimOrNidn;
    if (rawNim === null || rawNim === undefined) {
      data.nimOrNidn = null;
    } else if (typeof rawNim !== "string") {
      return { ok: false, message: "NIM / NIDN tidak valid." };
    } else {
      const trimmed = rawNim.trim();
      if (trimmed.length > MAX_NIM_OR_NIDN_LENGTH) {
        return {
          ok: false,
          message: `NIM / NIDN maksimal ${MAX_NIM_OR_NIDN_LENGTH} karakter.`,
        };
      }
      data.nimOrNidn = trimmed.length > 0 ? trimmed : null;
    }
  }

  if ("githubUsername" in raw) {
    const rawGithub = raw.githubUsername;
    if (rawGithub === null || rawGithub === undefined) {
      data.githubUsername = null;
    } else if (typeof rawGithub !== "string") {
      return { ok: false, message: "Username GitHub tidak valid." };
    } else {
      const cleaned = rawGithub.trim().replace(/^@+/, "");
      if (cleaned.length > 0 && !GITHUB_USERNAME_PATTERN.test(cleaned)) {
        return {
          ok: false,
          message:
            "Username GitHub hanya boleh berisi huruf, angka, dan tanda hubung (tanpa spasi atau URL).",
        };
      }
      data.githubUsername = cleaned.length > 0 ? cleaned : null;
    }
  }

  if (Object.keys(data).length === 0) {
    return { ok: false, message: "Tidak ada perubahan profil yang dikirim." };
  }

  return { ok: true, data };
}

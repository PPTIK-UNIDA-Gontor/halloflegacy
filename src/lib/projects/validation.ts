import {
  ProjectAchievementCategory,
  ProjectAchievementLevel,
  ProjectType,
  RepoAccess,
  StudyLevel,
} from "@prisma/client";
import {
  MAX_PROJECT_ACHIEVEMENTS,
  getProjectAchievementDuplicateKey,
  type ProjectAchievementInput,
} from "@/lib/projects/shared/achievements";
import { MAX_PROJECT_COLLABORATORS } from "@/lib/projects/shared/options";
import {
  isAllowedTechStackCategory,
  MAX_CUSTOM_TECH_STACK_NAME_LENGTH,
  MAX_PROJECT_TECH_STACK,
  type CustomTechStackInput,
} from "@/lib/projects/shared/tech-stack";

export type ProjectSubmissionInput = {
  academicTermId: string;
  title: string;
  tagline?: string;
  description: string;
  studyLevel: StudyLevel;
  projectType: ProjectType;
  domain?: string;
  courseName?: string;
  repoAccess: RepoAccess;
  repoUrl?: string;
  licenseName?: string;
  supervisorIds?: string[];
  liveDemoUrl?: string;
  videoDemoUrl?: string;
  collaboratorIds?: string[];
  collaboratorEmails?: string[];
  techStackIds?: string[];
  customTechStacks?: CustomTechStackInput[];
  achievements?: ProjectAchievementInput[];
};

export type ProjectSubmissionValidation =
  | { ok: true; data: ProjectSubmissionInput }
  | { ok: false; message: string };

function isValueIn<T extends string>(
  value: unknown,
  values: readonly T[],
): value is T {
  return values.some((candidate) => candidate === value);
}

function parseOptionalText(
  raw: Record<string, unknown>,
  key: string,
  label: string,
  maxLength: number,
): { ok: true; value?: string } | { ok: false; message: string } {
  const value = raw[key];
  if (value === undefined || value === null || value === "") {
    return { ok: true };
  }
  if (typeof value !== "string") {
    return { ok: false, message: `${label} tidak valid.` };
  }

  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    return {
      ok: false,
      message: `${label} maksimal ${maxLength} karakter.`,
    };
  }
  return { ok: true, ...(trimmed ? { value: trimmed } : {}) };
}

function parseOptionalUrl(
  raw: Record<string, unknown>,
  key: string,
  label: string,
): { ok: true; value?: string } | { ok: false; message: string } {
  const parsedText = parseOptionalText(raw, key, label, 2048);
  if (!parsedText.ok) return parsedText;
  if (!parsedText.value) return { ok: true };

  try {
    const url = new URL(parsedText.value);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error("Unsupported URL protocol");
    }
  } catch {
    return { ok: false, message: `${label} harus berupa URL HTTP atau HTTPS.` };
  }
  return parsedText;
}

function parseRequiredText(
  raw: Record<string, unknown>,
  key: string,
  label: string,
  minLength: number,
  maxLength: number,
): { ok: true; value: string } | { ok: false; message: string } {
  const value = raw[key];
  if (typeof value !== "string") {
    return { ok: false, message: `${label} wajib diisi.` };
  }

  const trimmed = value.trim().replace(/\s+/g, " ");
  if (trimmed.length < minLength || trimmed.length > maxLength) {
    return {
      ok: false,
      message: `${label} harus terdiri dari ${minLength}-${maxLength} karakter.`,
    };
  }

  return { ok: true, value: trimmed };
}

function parseRequiredUrl(
  raw: Record<string, unknown>,
  key: string,
  label: string,
): { ok: true; value: string } | { ok: false; message: string } {
  const parsedText = parseRequiredText(raw, key, label, 1, 2048);
  if (!parsedText.ok) return parsedText;

  try {
    const url = new URL(parsedText.value);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error("Unsupported URL protocol");
    }
  } catch {
    return { ok: false, message: `${label} harus berupa URL HTTP atau HTTPS.` };
  }

  return parsedText;
}

function parsePlacementRank(
  value: unknown,
): { ok: true; value?: number } | { ok: false; message: string } {
  if (value === undefined || value === null || value === "") {
    return { ok: true };
  }

  const rank =
    typeof value === "number"
      ? value
      : typeof value === "string" && /^\d+$/.test(value.trim())
        ? Number(value.trim())
        : Number.NaN;

  if (!Number.isInteger(rank) || rank < 1 || rank > 1000) {
    return {
      ok: false,
      message: "Peringkat penghargaan harus berupa angka bulat antara 1-1000.",
    };
  }

  return { ok: true, value: rank };
}

function parseAwardedAt(
  value: unknown,
): { ok: true; value: string } | { ok: false; message: string } {
  if (typeof value !== "string" || !value.trim()) {
    return { ok: false, message: "Tanggal penghargaan wajib diisi." };
  }

  const date = new Date(value.trim());
  if (Number.isNaN(date.getTime())) {
    return { ok: false, message: "Tanggal penghargaan tidak valid." };
  }
  if (date < new Date("2000-01-01T00:00:00.000Z")) {
    return { ok: false, message: "Tanggal penghargaan minimal tahun 2000." };
  }
  if (date.getTime() > Date.now()) {
    return {
      ok: false,
      message: "Tanggal penghargaan tidak boleh di masa depan.",
    };
  }

  return { ok: true, value: date.toISOString() };
}

export function validateProjectAchievementInput(
  candidate: unknown,
): { ok: true; data: ProjectAchievementInput } | { ok: false; message: string } {
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
    return { ok: false, message: "Data penghargaan tidak valid." };
  }

  const raw = candidate as Record<string, unknown>;
  const title = parseRequiredText(raw, "title", "Nama penghargaan", 3, 160);
  if (!title.ok) return title;
  const organizer = parseRequiredText(
    raw,
    "organizer",
    "Penyelenggara penghargaan",
    2,
    120,
  );
  if (!organizer.ok) return organizer;
  const placementLabel = parseRequiredText(
    raw,
    "placementLabel",
    "Peringkat atau gelar penghargaan",
    1,
    120,
  );
  if (!placementLabel.ok) return placementLabel;

  if (!isValueIn(raw.level, Object.values(ProjectAchievementLevel))) {
    return { ok: false, message: "Tingkat penghargaan tidak valid." };
  }
  if (!isValueIn(raw.category, Object.values(ProjectAchievementCategory))) {
    return { ok: false, message: "Kategori penghargaan tidak valid." };
  }

  const placementRank = parsePlacementRank(raw.placementRank);
  if (!placementRank.ok) return placementRank;
  const awardedAt = parseAwardedAt(raw.awardedAt);
  if (!awardedAt.ok) return awardedAt;
  const description = parseOptionalText(
    raw,
    "description",
    "Deskripsi penghargaan",
    500,
  );
  if (!description.ok) return description;
  const evidenceUrl = parseRequiredUrl(
    raw,
    "evidenceUrl",
    "URL bukti penghargaan",
  );
  if (!evidenceUrl.ok) return evidenceUrl;

  return {
    ok: true,
    data: {
      title: title.value,
      organizer: organizer.value,
      level: raw.level,
      category: raw.category,
      placementLabel: placementLabel.value,
      ...(placementRank.value !== undefined
        ? { placementRank: placementRank.value }
        : {}),
      awardedAt: awardedAt.value,
      ...(description.value ? { description: description.value } : {}),
      evidenceUrl: evidenceUrl.value,
    },
  };
}

function parseProjectAchievements(
  value: unknown,
): { ok: true; value: ProjectAchievementInput[] } | { ok: false; message: string } {
  if (value === undefined) return { ok: true, value: [] };
  if (!Array.isArray(value)) {
    return { ok: false, message: "Daftar penghargaan tidak valid." };
  }
  if (value.length > MAX_PROJECT_ACHIEVEMENTS) {
    return {
      ok: false,
      message: `Maksimal ${MAX_PROJECT_ACHIEVEMENTS} penghargaan untuk satu proyek.`,
    };
  }

  const achievements: ProjectAchievementInput[] = [];
  const seenKeys = new Set<string>();
  for (const candidate of value) {
    const parsed = validateProjectAchievementInput(candidate);
    if (!parsed.ok) return parsed;
    const key = getProjectAchievementDuplicateKey(parsed.data);
    if (seenKeys.has(key)) {
      return {
        ok: false,
        message: "Penghargaan yang sama tidak boleh diajukan lebih dari sekali.",
      };
    }
    seenKeys.add(key);
    achievements.push(parsed.data);
  }

  return { ok: true, value: achievements };
}

function parseCollaboratorIds(
  value: unknown,
  maxCount: number,
):
  | { ok: true; value: string[] }
  | { ok: false; message: string } {
  if (value === undefined) return { ok: true, value: [] };
  if (!Array.isArray(value)) {
    return { ok: false, message: "Daftar collaborator tidak valid." };
  }
  if (value.length > maxCount) {
    return {
      ok: false,
      message: "Jumlah collaborator melebihi batas.",
    };
  }

  const ids: string[] = [];
  for (const candidate of value) {
    if (
      typeof candidate !== "string" ||
      candidate.trim().length === 0 ||
      candidate.trim().length > 128
    ) {
      return { ok: false, message: "Daftar collaborator tidak valid." };
    }

    const id = candidate.trim();
    if (ids.includes(id)) {
      return {
        ok: false,
        message: "Akun collaborator tidak boleh dipilih lebih dari sekali.",
      };
    }
    ids.push(id);
  }

  return { ok: true, value: ids };
}

function parseCollaboratorEmails(
  value: unknown,
  maxCount: number,
):
  | { ok: true; value: string[] }
  | { ok: false; message: string } {
  if (value === undefined) return { ok: true, value: [] };
  if (!Array.isArray(value) || value.length > maxCount) {
    return { ok: false, message: "Daftar email undangan tidak valid." };
  }

  const emails: string[] = [];
  for (const candidate of value) {
    if (
      typeof candidate !== "string" ||
      candidate.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate.trim())
    ) {
      return {
        ok: false,
        message: "Setiap undangan harus menggunakan alamat email yang valid.",
      };
    }

    const email = candidate.trim().toLowerCase();
    if (emails.includes(email)) {
      return {
        ok: false,
        message: "Alamat email undangan tidak boleh duplikat.",
      };
    }
    emails.push(email);
  }

  return { ok: true, value: emails };
}

function parseSupervisorIds(
  value: unknown,
):
  | { ok: true; value?: string[] }
  | { ok: false; message: string } {
  if (value === undefined) return { ok: true };
  if (!Array.isArray(value)) {
    return { ok: false, message: "Daftar dosen pembimbing tidak valid." };
  }
  const ids: string[] = [];
  for (const candidate of value) {
    if (
      typeof candidate !== "string" ||
      candidate.trim().length === 0 ||
      candidate.trim().length > 128
    ) {
      return { ok: false, message: "Daftar dosen pembimbing tidak valid." };
    }
    const id = candidate.trim();
    if (ids.includes(id)) {
      return {
        ok: false,
        message: "Dosen pembimbing tidak boleh dipilih lebih dari sekali.",
      };
    }
    ids.push(id);
  }
  return { ok: true, value: ids };
}

function parseTechStackIds(
  value: unknown,
  maxCount: number,
):
  | { ok: true; value?: string[] }
  | { ok: false; message: string } {
  if (value === undefined) return { ok: true };
  if (!Array.isArray(value)) {
    return { ok: false, message: "Daftar tech stack tidak valid." };
  }
  if (value.length > maxCount) {
    return {
      ok: false,
      message: `Maksimal ${maxCount} tech stack untuk satu proyek.`,
    };
  }

  const ids: string[] = [];
  for (const candidate of value) {
    if (
      typeof candidate !== "string" ||
      candidate.trim().length === 0 ||
      candidate.trim().length > 128
    ) {
      return { ok: false, message: "ID taxonomy tech stack tidak valid." };
    }

    const id = candidate.trim();
    if (ids.includes(id)) {
      return {
        ok: false,
        message: "Tech stack tidak boleh dipilih lebih dari sekali.",
      };
    }
    ids.push(id);
  }

  return { ok: true, value: ids };
}

function parseCustomTechStacks(
  value: unknown,
  maxCount: number,
):
  | { ok: true; value?: CustomTechStackInput[] }
  | { ok: false; message: string } {
  if (value === undefined) return { ok: true };
  if (!Array.isArray(value)) {
    return { ok: false, message: "Daftar tech stack custom tidak valid." };
  }
  if (value.length > maxCount) {
    return {
      ok: false,
      message: `Maksimal ${MAX_PROJECT_TECH_STACK} tech stack untuk satu proyek.`,
    };
  }

  const items: CustomTechStackInput[] = [];
  const seenKeys = new Set<string>();

  for (const candidate of value) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
      return { ok: false, message: "Item tech stack custom tidak valid." };
    }

    const record = candidate as Record<string, unknown>;
    if (!isAllowedTechStackCategory(record.category)) {
      return {
        ok: false,
        message: "Kategori tech stack custom tidak diizinkan.",
      };
    }

    const rawName = typeof record.name === "string" ? record.name : "";
    const normalizedName = rawName.trim().replace(/\s+/g, " ");
    if (
      normalizedName.length < 1 ||
      normalizedName.length > MAX_CUSTOM_TECH_STACK_NAME_LENGTH
    ) {
      return {
        ok: false,
        message: `Nama tech stack custom harus terdiri dari 1-${MAX_CUSTOM_TECH_STACK_NAME_LENGTH} karakter.`,
      };
    }

    const dedupeKey = `${record.category}:${normalizedName.toLowerCase()}`;
    if (seenKeys.has(dedupeKey)) {
      return {
        ok: false,
        message: "Tech stack custom tidak boleh duplikat dalam kategori yang sama.",
      };
    }

    seenKeys.add(dedupeKey);
    items.push({
      category: record.category,
      name: normalizedName,
    });
  }

  return { ok: true, value: items };
}

export function validateTechStackTaxonomySelection(
  requestedIds: readonly string[],
  foundTaxonomies: ReadonlyArray<{ id: string; category: string }>,
): { ok: true; ids: string[] } | { ok: false; message: string } {
  const uniqueIds = new Set<string>();
  for (const id of requestedIds) {
    if (uniqueIds.has(id)) {
      return {
        ok: false,
        message: "Tech stack tidak boleh dipilih lebih dari sekali.",
      };
    }
    uniqueIds.add(id);
  }

  const taxonomyById = new Map(
    foundTaxonomies.map((taxonomy) => [taxonomy.id, taxonomy]),
  );

  for (const id of uniqueIds) {
    const taxonomy = taxonomyById.get(id);
    if (!taxonomy) {
      return {
        ok: false,
        message: "Sebagian pilihan tech stack tidak ditemukan.",
      };
    }
    if (!isAllowedTechStackCategory(taxonomy.category)) {
      return {
        ok: false,
        message: "Kategori taxonomy tech stack tidak diizinkan.",
      };
    }
  }

  return { ok: true, ids: [...uniqueIds] };
}

export function validateProjectSubmission(
  raw: Record<string, unknown>,
): ProjectSubmissionValidation {
  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (title.length < 3 || title.length > 120) {
    return {
      ok: false,
      message: "Judul proyek harus terdiri dari 3-120 karakter.",
    };
  }

  const description =
    typeof raw.description === "string" ? raw.description.trim() : "";
  if (description.length < 30 || description.length > 5000) {
    return {
      ok: false,
      message: "Deskripsi proyek harus terdiri dari 30-5000 karakter.",
    };
  }

  if (
    typeof raw.academicTermId !== "string" ||
    raw.academicTermId.trim().length === 0
  ) {
    return { ok: false, message: "Term akademik wajib dipilih." };
  }

  if (!isValueIn(raw.studyLevel, Object.values(StudyLevel))) {
    return { ok: false, message: "Jenjang proyek tidak valid." };
  }
  if (!isValueIn(raw.projectType, Object.values(ProjectType))) {
    return { ok: false, message: "Jenis proyek tidak valid." };
  }
  if (!isValueIn(raw.repoAccess, Object.values(RepoAccess))) {
    return { ok: false, message: "Status akses repositori tidak valid." };
  }
  const rawCollaboratorCount = Array.isArray(raw.collaboratorIds)
    ? raw.collaboratorIds.length
    : 0;
  const collaboratorIds = parseCollaboratorIds(
    raw.collaboratorIds,
    MAX_PROJECT_COLLABORATORS,
  );
  if (!collaboratorIds.ok) return collaboratorIds;
  const collaboratorEmails = parseCollaboratorEmails(
    raw.collaboratorEmails,
    Math.max(0, MAX_PROJECT_COLLABORATORS - rawCollaboratorCount),
  );
  if (!collaboratorEmails.ok) return collaboratorEmails;
  const techStackIds = parseTechStackIds(
    raw.techStackIds,
    MAX_PROJECT_TECH_STACK,
  );
  if (!techStackIds.ok) return techStackIds;
  const customTechStacks = parseCustomTechStacks(
    raw.customTechStacks,
    MAX_PROJECT_TECH_STACK,
  );
  if (!customTechStacks.ok) return customTechStacks;
  if (
    (techStackIds.value?.length ?? 0) + (customTechStacks.value?.length ?? 0) >
    MAX_PROJECT_TECH_STACK
  ) {
    return {
      ok: false,
      message: `Maksimal ${MAX_PROJECT_TECH_STACK} tech stack untuk satu proyek.`,
    };
  }
  if (
    collaboratorIds.value.length + collaboratorEmails.value.length >
    MAX_PROJECT_COLLABORATORS
  ) {
    return {
      ok: false,
      message: `Maksimal ${MAX_PROJECT_COLLABORATORS} collaborator untuk satu proyek.`,
    };
  }
  const supervisorIds = parseSupervisorIds(raw.supervisorIds);
  if (!supervisorIds.ok) return supervisorIds;
  const achievements = parseProjectAchievements(raw.achievements);
  if (!achievements.ok) return achievements;
  const tagline = parseOptionalText(raw, "tagline", "Tagline", 160);
  if (!tagline.ok) return tagline;
  const domain = parseOptionalText(raw, "domain", "Bidang proyek", 100);
  if (!domain.ok) return domain;
  const courseName = parseOptionalText(
    raw,
    "courseName",
    "Nama mata kuliah",
    120,
  );
  if (!courseName.ok) return courseName;
  const licenseName = parseOptionalText(
    raw,
    "licenseName",
    "Lisensi",
    100,
  );
  if (!licenseName.ok) return licenseName;
  const repoUrl = parseOptionalUrl(raw, "repoUrl", "URL repositori");
  if (!repoUrl.ok) return repoUrl;
  const liveDemoUrl = parseOptionalUrl(
    raw,
    "liveDemoUrl",
    "URL demo langsung",
  );
  if (!liveDemoUrl.ok) return liveDemoUrl;
  const videoDemoUrl = parseOptionalUrl(
    raw,
    "videoDemoUrl",
    "URL video demo",
  );
  if (!videoDemoUrl.ok) return videoDemoUrl;

  if (raw.repoAccess === RepoAccess.OPEN_SOURCE) {
    if (!repoUrl.value) {
      return {
        ok: false,
        message: "URL repositori wajib diisi untuk proyek open source.",
      };
    }
    if (!licenseName.value) {
      return {
        ok: false,
        message: "Lisensi wajib dicantumkan untuk proyek open source.",
      };
    }
  }

  return {
    ok: true,
    data: {
      academicTermId: raw.academicTermId.trim(),
      title,
      description,
      studyLevel: raw.studyLevel,
      projectType: raw.projectType,
      repoAccess: raw.repoAccess,
      ...(raw.collaboratorIds !== undefined
        ? { collaboratorIds: collaboratorIds.value }
        : {}),
      ...(raw.collaboratorEmails !== undefined
        ? { collaboratorEmails: collaboratorEmails.value }
        : {}),
      ...(techStackIds.value !== undefined
        ? { techStackIds: techStackIds.value }
        : {}),
      ...(customTechStacks.value !== undefined
        ? { customTechStacks: customTechStacks.value }
        : {}),
      ...(tagline.value ? { tagline: tagline.value } : {}),
      ...(domain.value ? { domain: domain.value } : {}),
      ...(courseName.value ? { courseName: courseName.value } : {}),
      ...(supervisorIds.value !== undefined
        ? { supervisorIds: supervisorIds.value }
        : {}),
      ...(raw.achievements !== undefined
        ? { achievements: achievements.value }
        : {}),
      ...(licenseName.value ? { licenseName: licenseName.value } : {}),
      ...(repoUrl.value ? { repoUrl: repoUrl.value } : {}),
      ...(liveDemoUrl.value ? { liveDemoUrl: liveDemoUrl.value } : {}),
      ...(videoDemoUrl.value ? { videoDemoUrl: videoDemoUrl.value } : {}),
    },
  };
}

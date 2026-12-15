import {
  AwardType,
  BadgeMode,
  BadgeTheme,
  BadgeType,
  NominationSource,
  ProjectMemberRole,
  PublicationStatus,
  VoteTier,
} from "@prisma/client";
import {
  ALL_AWARD_META,
  MIN_VALIDATED_VOTES_FOR_PEOPLES_CHOICE,
} from "@/lib/projects/shared/awards";
import { resolveVoteTier } from "@/lib/votes/validation";

export const BADGE_TYPES = [
  BadgeType.MEMBERSHIP,
  BadgeType.RANK_TITLE,
  BadgeType.VOTE_TIER,
  BadgeType.LEADERBOARD_POS,
  BadgeType.PERIOD_META,
  BadgeType.AWARD,
] as const;

export const BADGE_TYPE_LABELS: Record<BadgeType, string> = {
  MEMBERSHIP: "Keanggotaan Terverifikasi",
  RANK_TITLE: "Gelar Peringkat",
  VOTE_TIER: "Tier Apresiasi",
  LEADERBOARD_POS: "Posisi Leaderboard",
  PERIOD_META: "Angkatan & Periode",
  AWARD: "Nominasi Sistem Pengguna",
};

export const BADGE_MODES = [BadgeMode.DYNAMIC, BadgeMode.SNAPSHOT] as const;

export const BADGE_MODE_LABELS: Record<BadgeMode, string> = {
  DYNAMIC: "Dynamic (mengikuti pembaruan terbaru)",
  SNAPSHOT: "Snapshot (data terkunci saat dibuat/dikunci)",
};

export const BADGE_THEMES = [
  BadgeTheme.DARK_GOLD,
  BadgeTheme.DARK_NEON,
  BadgeTheme.LIGHT,
] as const;

export const BADGE_THEME_LABELS: Record<BadgeTheme, string> = {
  DARK_GOLD: "Dark Gold",
  DARK_NEON: "Dark Neon",
  LIGHT: "Light Parchment",
};

const POSITION_LABELS: Record<string, string> = {
  ETERNAL_LEGEND: "Eternal Legend",
  HALL_CHAMPION: "Hall Champion",
  GRAND_LAUREATE: "Grand Laureate",
  ICONIC_LEGACY: "Iconic Legacy",
  RISING_LEGACY: "Rising Legacy",
  FEATURED_LEGACY: "Featured Legacy",
};

const VOTE_TIER_LABELS: Record<VoteTier, string> = {
  LEGENDARY: "Legendary",
  BELOVED: "Beloved",
  RESPECTED: "Respected",
  NOTICED: "Noticed",
  FIRST_APPLAUSE: "First Applause",
};

export type BadgeCreateInput = {
  projectId: string;
  badgeType: BadgeType;
  mode: BadgeMode;
  theme: BadgeTheme;
};

export type BadgePatchAction =
  | { action: "REGENERATE_TOKEN" }
  | { action: "LOCK_SNAPSHOT" }
  | { action: "REVOKE" };

export type BadgeSnapshotPayload = {
  label: string;
  value: string;
  projectTitle: string;
};

export type BadgeProjectContext = {
  title: string;
  angkatan: number;
  publicationStatus: PublicationStatus;
  academicTermLabel: string;
  totalVotesCached: number;
  memberRole: ProjectMemberRole | null;
  globalRank: {
    rankPosition: number;
    positionTitle: string;
    validatedVotes: number;
  } | null;
  awards: ReadonlyArray<{
    awardType: AwardType;
    source?: NominationSource;
    validatedVotes?: number | null;
  }>;
};

export function validateBadgeCreateInput(
  raw: unknown,
): { ok: true; data: BadgeCreateInput } | { ok: false; message: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, message: "Payload pembuatan badge tidak valid." };
  }

  const record = raw as Record<string, unknown>;
  const projectId =
    typeof record.projectId === "string" ? record.projectId.trim() : "";
  if (!projectId || projectId.length > 128) {
    return { ok: false, message: "Proyek wajib dipilih." };
  }

  if (!BADGE_TYPES.some((item) => item === record.badgeType)) {
    return { ok: false, message: "Jenis GitBadge tidak valid." };
  }

  const mode = record.mode ?? BadgeMode.DYNAMIC;
  if (!BADGE_MODES.some((item) => item === mode)) {
    return { ok: false, message: "Mode GitBadge tidak valid." };
  }

  const theme = record.theme ?? BadgeTheme.DARK_GOLD;
  if (!BADGE_THEMES.some((item) => item === theme)) {
    return { ok: false, message: "Tema GitBadge tidak valid." };
  }

  return {
    ok: true,
    data: {
      projectId,
      badgeType: record.badgeType as BadgeType,
      mode: mode as BadgeMode,
      theme: theme as BadgeTheme,
    },
  };
}

export function validateBadgePatchInput(
  raw: unknown,
): { ok: true; data: BadgePatchAction } | { ok: false; message: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, message: "Aksi badge tidak valid." };
  }

  const action = (raw as Record<string, unknown>).action;
  if (
    action === "REGENERATE_TOKEN" ||
    action === "LOCK_SNAPSHOT" ||
    action === "REVOKE"
  ) {
    return { ok: true, data: { action } };
  }

  return { ok: false, message: "Aksi pengelolaan badge tidak dikenali." };
}

export function canOwnProjectBadge(
  publicationStatus: PublicationStatus,
  memberRole: ProjectMemberRole | null,
): { ok: true } | { ok: false; message: string } {
  if (
    memberRole !== ProjectMemberRole.CREATOR &&
    memberRole !== ProjectMemberRole.CONTRIBUTOR
  ) {
    return {
      ok: false,
      message: "Hanya kreator atau kolaborator proyek yang dapat membuat badge.",
    };
  }

  if (publicationStatus !== PublicationStatus.PUBLISHED) {
    return {
      ok: false,
      message: "GitBadge hanya dapat dibuat untuk proyek yang sudah PUBLISHED.",
    };
  }

  return { ok: true };
}

export function buildBadgeSnapshotPayload(
  badgeType: BadgeType,
  project: BadgeProjectContext,
): BadgeSnapshotPayload {
  switch (badgeType) {
    case BadgeType.MEMBERSHIP: {
      const roleText =
        project.memberRole === ProjectMemberRole.CREATOR
          ? "Verified Creator"
          : "Verified Contributor";
      return {
        label: "HALL OF LEGACY",
        value: roleText,
        projectTitle: project.title,
      };
    }

    case BadgeType.RANK_TITLE: {
      const titleText = project.globalRank
        ? (POSITION_LABELS[project.globalRank.positionTitle] ??
          project.globalRank.positionTitle)
        : "Verified Archive";
      return {
        label: "RANK TITLE",
        value: titleText,
        projectTitle: project.title,
      };
    }

    case BadgeType.VOTE_TIER: {
      const votes = project.totalVotesCached;
      const valueText =
        votes > 0
          ? `${VOTE_TIER_LABELS[resolveVoteTier(votes)]} (${votes})`
          : "Published Archive";
      return {
        label: "VOTE TIER",
        value: valueText,
        projectTitle: project.title,
      };
    }

    case BadgeType.LEADERBOARD_POS: {
      const posText = project.globalRank
        ? `#${project.globalRank.rankPosition} Global`
        : "Unranked";
      return {
        label: "LEADERBOARD",
        value: posText,
        projectTitle: project.title,
      };
    }

    case BadgeType.PERIOD_META:
      return {
        label: `ANGKATAN ${project.angkatan}`,
        value: project.academicTermLabel,
        projectTitle: project.title,
      };

    case BadgeType.AWARD: {
      // Daftar awards publik hanya berisi nominasi sistem (penilaian/vote
      // pengguna); badge menampilkan nominasi pertama proyek tersebut.
      // People's Choice tetap mensyaratkan bukti vote tervalidasi.
      const eligibleAward = project.awards?.find(
        (award) =>
          award.source !== NominationSource.LEGACY_CURATED &&
          (award.awardType !== AwardType.PEOPLES_CHOICE ||
            (award.validatedVotes ?? project.totalVotesCached) >=
              MIN_VALIDATED_VOTES_FOR_PEOPLES_CHOICE),
      );
      return {
        label: "AWARD",
        value: eligibleAward
          ? ALL_AWARD_META[eligibleAward.awardType].label
          : "Hall of Legacy",
        projectTitle: project.title,
      };
    }
  }
}

export function parseStoredSnapshotPayload(
  json: unknown,
): BadgeSnapshotPayload | null {
  if (!json || typeof json !== "object" || Array.isArray(json)) {
    return null;
  }

  const record = json as Record<string, unknown>;
  if (
    typeof record.label !== "string" ||
    typeof record.value !== "string" ||
    typeof record.projectTitle !== "string"
  ) {
    return null;
  }

  return {
    label: record.label,
    value: record.value,
    projectTitle: record.projectTitle,
  };
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

const THEME_PALETTES: Record<
  BadgeTheme,
  {
    leftBg: string;
    leftText: string;
    rightBg: string;
    rightText: string;
    border: string;
  }
> = {
  DARK_GOLD: {
    leftBg: "#141414",
    leftText: "#f2eeda",
    rightBg: "#e2a66f",
    rightText: "#141414",
    border: "#e2a66f",
  },
  DARK_NEON: {
    leftBg: "#111318",
    leftText: "#f2eeda",
    rightBg: "#ee6436",
    rightText: "#141414",
    border: "#ee6436",
  },
  LIGHT: {
    leftBg: "#f2eeda",
    leftText: "#141414",
    rightBg: "#9e3f1f",
    rightText: "#f2eeda",
    border: "#141414",
  },
};

export function renderGitBadgeSvg(
  payload: BadgeSnapshotPayload,
  theme: BadgeTheme,
): string {
  const palette = THEME_PALETTES[theme] ?? THEME_PALETTES.DARK_GOLD;
  const labelText = payload.label.slice(0, 32);
  const valueText = payload.value.slice(0, 44);
  const ariaTitle = `${labelText}: ${valueText} (${payload.projectTitle.slice(0, 60)})`;

  const leftWidth = Math.max(88, Math.round(labelText.length * 7.4 + 26));
  const rightWidth = Math.max(110, Math.round(valueText.length * 7.2 + 28));
  const totalWidth = leftWidth + rightWidth;
  const height = 28;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${height}" viewBox="0 0 ${totalWidth} ${height}" role="img" aria-label="${escapeXml(ariaTitle)}">`,
    `<title>${escapeXml(ariaTitle)}</title>`,
    `<clipPath id="badge-clip"><rect width="${totalWidth}" height="${height}" rx="4"/></clipPath>`,
    `<g clip-path="url(#badge-clip)">`,
    `<rect width="${leftWidth}" height="${height}" fill="${palette.leftBg}"/>`,
    `<rect x="${leftWidth}" width="${rightWidth}" height="${height}" fill="${palette.rightBg}"/>`,
    `</g>`,
    `<rect x="0.5" y="0.5" width="${totalWidth - 1}" height="${height - 1}" rx="3.5" fill="none" stroke="${palette.border}" stroke-opacity="0.45"/>`,
    `<g font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11" font-weight="600" text-anchor="middle" dominant-baseline="central">`,
    `<text x="${Math.round(leftWidth / 2)}" y="${height / 2}" fill="${palette.leftText}">${escapeXml(labelText)}</text>`,
    `<text x="${leftWidth + Math.round(rightWidth / 2)}" y="${height / 2}" fill="${palette.rightText}">${escapeXml(valueText)}</text>`,
    `</g>`,
    `</svg>`,
  ].join("");
}

export function renderRevokedBadgeSvg(theme: BadgeTheme): string {
  return renderGitBadgeSvg(
    {
      label: "HALL OF LEGACY",
      value: "BADGE REVOKED",
      projectTitle: "Revoked Badge",
    },
    theme,
  );
}

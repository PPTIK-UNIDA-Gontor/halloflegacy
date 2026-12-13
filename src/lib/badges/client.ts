import type {
  BadgeAuditAction,
  BadgeMode,
  BadgeStatus,
  BadgeTheme,
  BadgeType,
  PublicationStatus,
} from "@prisma/client";
import { parseApiResponse } from "@/lib/api-response";

export type StudentBadgeAuditItem = {
  id: string;
  action: BadgeAuditAction;
  createdAt: string;
};

export type StudentBadgeItem = {
  id: string;
  publicToken: string;
  projectId: string;
  badgeType: BadgeType;
  mode: BadgeMode;
  theme: BadgeTheme;
  status: BadgeStatus;
  revokedAt: string | null;
  createdAt: string;
  updatedAt: string;
  project: {
    id: string;
    slug: string;
    title: string;
    publicationStatus: PublicationStatus;
  };
  auditLogs: StudentBadgeAuditItem[];
};

export type EligibleBadgeProject = {
  id: string;
  slug: string;
  title: string;
  angkatan: number;
};

export type StudentBadgesResponse = {
  badges: StudentBadgeItem[];
  eligibleProjects: EligibleBadgeProject[];
};

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  return parseApiResponse<T>(response, "Permintaan GitBadge gagal diproses.");
}

export async function getStudentBadges(): Promise<StudentBadgesResponse> {
  return requestJson<StudentBadgesResponse>("/api/projects/mine/badges", {
    cache: "no-store",
  });
}

export async function createStudentBadge(payload: {
  projectId: string;
  badgeType: BadgeType;
  mode: BadgeMode;
  theme: BadgeTheme;
}): Promise<{ badge: StudentBadgeItem }> {
  return requestJson<{ badge: StudentBadgeItem }>("/api/projects/mine/badges", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateStudentBadge(
  badgeId: string,
  action: "REGENERATE_TOKEN" | "LOCK_SNAPSHOT" | "REVOKE",
): Promise<{ badge: StudentBadgeItem }> {
  return requestJson<{ badge: StudentBadgeItem }>(
    `/api/projects/mine/badges/${encodeURIComponent(badgeId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ action }),
    },
  );
}

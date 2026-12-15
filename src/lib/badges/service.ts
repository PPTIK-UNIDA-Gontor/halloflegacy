import "server-only";

import { randomBytes } from "node:crypto";
import {
  BadgeAuditAction,
  BadgeMode,
  BadgeStatus,
  NominationSource,
  Prisma,
  ProjectMemberRole,
  PublicationStatus,
  RankingScopeType,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import {
  buildBadgeSnapshotPayload,
  canOwnProjectBadge,
  parseStoredSnapshotPayload,
  renderGitBadgeSvg,
  renderRevokedBadgeSvg,
  validateBadgeCreateInput,
  validateBadgePatchInput,
  type BadgeProjectContext,
} from "./git-badge";

function generatePublicBadgeToken(): string {
  return `hol_${randomBytes(14).toString("hex")}`;
}

async function loadBadgeProjectContext(
  db: Prisma.TransactionClient | typeof prisma,
  projectId: string,
  ownerUserId: string,
): Promise<BadgeProjectContext | null> {
  const project = await db.project.findUnique({
    where: { id: projectId },
    select: {
      title: true,
      angkatan: true,
      publicationStatus: true,
      totalVotesCached: true,
      academicTerm: { select: { label: true } },
      members: {
        where: { userId: ownerUserId },
        select: { memberRole: true },
        take: 1,
      },
      rankingSnapshots: {
        where: { scopeType: RankingScopeType.GLOBAL, scopeKey: "global" },
        select: {
          rankPosition: true,
          positionTitle: true,
          validatedVotes: true,
        },
        take: 1,
      },
      nominations: {
        where: {
          source: {
            in: [NominationSource.USER_ASSESSMENT, NominationSource.USER_VOTE],
          },
        },
        orderBy: { awardedAt: "desc" },
        select: { awardType: true, source: true, validatedVotes: true },
        take: 5,
      },
    },
  });

  if (!project) return null;

  return {
    title: project.title,
    angkatan: project.angkatan,
    publicationStatus: project.publicationStatus,
    academicTermLabel: project.academicTerm.label,
    totalVotesCached: project.totalVotesCached,
    memberRole: project.members[0]?.memberRole ?? null,
    globalRank: project.rankingSnapshots[0] ?? null,
    awards: project.nominations,
  };
}

const studentBadgeSelect = {
  id: true,
  publicToken: true,
  projectId: true,
  badgeType: true,
  mode: true,
  theme: true,
  status: true,
  revokedAt: true,
  createdAt: true,
  updatedAt: true,
  project: {
    select: {
      id: true,
      slug: true,
      title: true,
      publicationStatus: true,
    },
  },
  auditLogs: {
    orderBy: { createdAt: "desc" as const },
    take: 5,
    select: {
      id: true,
      action: true,
      createdAt: true,
    },
  },
} satisfies Prisma.GitBadgeSelect;

export async function getStudentBadges(ownerUserId: string) {
  const [badges, eligibleProjects] = await Promise.all([
    prisma.gitBadge.findMany({
      where: { ownerUserId },
      orderBy: [{ createdAt: "desc" }],
      select: studentBadgeSelect,
    }),
    prisma.project.findMany({
      where: {
        publicationStatus: PublicationStatus.PUBLISHED,
        members: {
          some: {
            userId: ownerUserId,
            memberRole: {
              in: [ProjectMemberRole.CREATOR, ProjectMemberRole.CONTRIBUTOR],
            },
          },
        },
      },
      orderBy: [{ title: "asc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        angkatan: true,
      },
    }),
  ]);

  return { badges, eligibleProjects };
}

export async function createStudentGitBadge(
  rawInput: unknown,
  actorUserId: string,
) {
  const parsed = validateBadgeCreateInput(rawInput);
  if (!parsed.ok) {
    return {
      ok: false as const,
      reason: "invalid" as const,
      message: parsed.message,
    };
  }

  const input = parsed.data;

  return prisma.$transaction(async (tx) => {
    const context = await loadBadgeProjectContext(
      tx,
      input.projectId,
      actorUserId,
    );
    if (!context) {
      return {
        ok: false as const,
        reason: "not-found" as const,
        message: "Proyek tidak ditemukan.",
      };
    }

    const eligibility = canOwnProjectBadge(
      context.publicationStatus,
      context.memberRole,
    );
    if (!eligibility.ok) {
      return {
        ok: false as const,
        reason: "invalid" as const,
        message: eligibility.message,
      };
    }

    const snapshotPayload =
      input.mode === BadgeMode.SNAPSHOT
        ? buildBadgeSnapshotPayload(input.badgeType, context)
        : undefined;

    const created = await tx.gitBadge.create({
      data: {
        publicToken: generatePublicBadgeToken(),
        projectId: input.projectId,
        ownerUserId: actorUserId,
        badgeType: input.badgeType,
        mode: input.mode,
        theme: input.theme,
        snapshotDataJson: snapshotPayload
          ? (snapshotPayload as Prisma.InputJsonValue)
          : Prisma.JsonNull,
        auditLogs: {
          create: {
            actorUserId,
            action: BadgeAuditAction.CREATED,
            metadataJson: {
              badgeType: input.badgeType,
              mode: input.mode,
              theme: input.theme,
            },
          },
        },
      },
      select: studentBadgeSelect,
    });

    return { ok: true as const, badge: created };
  });
}

export async function updateStudentGitBadge(
  badgeId: string,
  rawInput: unknown,
  actorUserId: string,
) {
  const parsed = validateBadgePatchInput(rawInput);
  if (!parsed.ok) {
    return {
      ok: false as const,
      reason: "invalid" as const,
      message: parsed.message,
    };
  }

  const actionPayload = parsed.data;

  return prisma.$transaction(async (tx) => {
    const existing = await tx.gitBadge.findUnique({
      where: { id: badgeId },
      select: {
        id: true,
        projectId: true,
        ownerUserId: true,
        badgeType: true,
        mode: true,
        status: true,
      },
    });

    if (!existing) {
      return {
        ok: false as const,
        reason: "not-found" as const,
        message: "GitBadge tidak ditemukan.",
      };
    }

    if (existing.ownerUserId !== actorUserId) {
      return {
        ok: false as const,
        reason: "forbidden" as const,
        message: "Anda tidak memiliki izin mengubah badge ini.",
      };
    }

    if (existing.status === BadgeStatus.REVOKED) {
      return {
        ok: false as const,
        reason: "invalid" as const,
        message: "Badge yang sudah dicabut tidak dapat diubah lagi.",
      };
    }

    if (actionPayload.action === "REVOKE") {
      const updated = await tx.gitBadge.update({
        where: { id: badgeId },
        data: {
          status: BadgeStatus.REVOKED,
          revokedAt: new Date(),
          auditLogs: {
            create: {
              actorUserId,
              action: BadgeAuditAction.REVOKED,
            },
          },
        },
        select: studentBadgeSelect,
      });
      return { ok: true as const, badge: updated };
    }

    if (actionPayload.action === "REGENERATE_TOKEN") {
      const nextToken = generatePublicBadgeToken();
      const updated = await tx.gitBadge.update({
        where: { id: badgeId },
        data: {
          publicToken: nextToken,
          auditLogs: {
            create: {
              actorUserId,
              action: BadgeAuditAction.REGENERATED,
            },
          },
        },
        select: studentBadgeSelect,
      });
      return { ok: true as const, badge: updated };
    }

    // LOCK_SNAPSHOT
    const context = await loadBadgeProjectContext(
      tx,
      existing.projectId,
      actorUserId,
    );
    if (!context || context.publicationStatus !== PublicationStatus.PUBLISHED) {
      return {
        ok: false as const,
        reason: "invalid" as const,
        message:
          "Snapshot hanya dapat dikunci ketika proyek berstatus PUBLISHED.",
      };
    }

    const lockedPayload = buildBadgeSnapshotPayload(existing.badgeType, context);
    const updated = await tx.gitBadge.update({
      where: { id: badgeId },
      data: {
        mode: BadgeMode.SNAPSHOT,
        snapshotDataJson: lockedPayload as Prisma.InputJsonValue,
        auditLogs: {
          create: {
            actorUserId,
            action: BadgeAuditAction.SNAPSHOT_LOCKED,
          },
        },
      },
      select: studentBadgeSelect,
    });
    return { ok: true as const, badge: updated };
  });
}

export async function resolvePublicBadgeSvgByToken(
  token: string,
): Promise<
  | { ok: true; status: 200; svg: string }
  | { ok: false; status: 404 | 410; svg?: string }
> {
  const normalizedToken = token.trim();
  if (!normalizedToken || normalizedToken.length > 128) {
    return { ok: false, status: 404 };
  }

  const badge = await prisma.gitBadge.findUnique({
    where: { publicToken: normalizedToken },
    select: {
      projectId: true,
      ownerUserId: true,
      badgeType: true,
      mode: true,
      snapshotDataJson: true,
      theme: true,
      status: true,
      project: {
        select: {
          publicationStatus: true,
        },
      },
    },
  });

  if (!badge) {
    return { ok: false, status: 404 };
  }

  if (badge.status === BadgeStatus.REVOKED) {
    return {
      ok: false,
      status: 410,
      svg: renderRevokedBadgeSvg(badge.theme),
    };
  }

  if (badge.project.publicationStatus !== PublicationStatus.PUBLISHED) {
    return { ok: false, status: 404 };
  }

  if (badge.mode === BadgeMode.SNAPSHOT) {
    const stored = parseStoredSnapshotPayload(badge.snapshotDataJson);
    if (stored) {
      return {
        ok: true,
        status: 200,
        svg: renderGitBadgeSvg(stored, badge.theme),
      };
    }
  }

  const context = await loadBadgeProjectContext(
    prisma,
    badge.projectId,
    badge.ownerUserId,
  );
  if (!context || context.publicationStatus !== PublicationStatus.PUBLISHED) {
    return { ok: false, status: 404 };
  }

  const payload = buildBadgeSnapshotPayload(badge.badgeType, context);
  return {
    ok: true,
    status: 200,
    svg: renderGitBadgeSvg(payload, badge.theme),
  };
}

import { describe, expect, it } from "bun:test";
import {
  AwardType,
  BadgeMode,
  BadgeTheme,
  BadgeType,
  ProjectMemberRole,
  PublicationStatus,
  UserRole,
} from "@prisma/client";
import { requireRoleApi } from "@/lib/auth/server";
import {
  buildBadgeSnapshotPayload,
  canOwnProjectBadge,
  parseStoredSnapshotPayload,
  renderGitBadgeSvg,
  renderRevokedBadgeSvg,
  validateBadgeCreateInput,
  validateBadgePatchInput,
} from "./git-badge";

describe("git badge authorization and eligibility", () => {
  const authMessages = {
    unauthenticatedMessage: "Masuk ke akun mahasiswa untuk mengelola GitBadge.",
    forbiddenMessage:
      "Pengelolaan GitBadge proyek hanya tersedia untuk mahasiswa.",
  };

  it("allows only STUDENT role for student GitBadge management", async () => {
    const unauth = await requireRoleApi(
      new Request("http://localhost/api/projects/mine/badges"),
      [UserRole.STUDENT],
      authMessages,
      {
        getSession: async () => null,
        findActor: async () => null,
      },
    );
    expect(unauth.ok).toBe(false);
    if (!unauth.ok) expect(unauth.response.status).toBe(401);

    const nonStudent = await requireRoleApi(
      new Request("http://localhost/api/projects/mine/badges"),
      [UserRole.STUDENT],
      authMessages,
      {
        getSession: async () => ({ user: { id: "lec-1" } }),
        findActor: async () => ({
          id: "lec-1",
          name: "Dosen",
          email: "dosen@example.ac.id",
          role: UserRole.LECTURER,
        }),
      },
    );
    expect(nonStudent.ok).toBe(false);
    if (!nonStudent.ok) expect(nonStudent.response.status).toBe(403);

    const student = await requireRoleApi(
      new Request("http://localhost/api/projects/mine/badges"),
      [UserRole.STUDENT],
      authMessages,
      {
        getSession: async () => ({ user: { id: "stu-1" } }),
        findActor: async () => ({
          id: "stu-1",
          name: "Mahasiswa",
          email: "mhs@example.ac.id",
          role: UserRole.STUDENT,
        }),
      },
    );
    expect(student.ok).toBe(true);
  });

  it("rejects unpublished projects and non-creator/contributor members", () => {
    expect(
      canOwnProjectBadge(PublicationStatus.PUBLISHED, null),
    ).toEqual({
      ok: false,
      message: "Hanya kreator atau kolaborator proyek yang dapat membuat badge.",
    });

    expect(
      canOwnProjectBadge(PublicationStatus.PUBLISHED, ProjectMemberRole.SUPERVISOR),
    ).toEqual({
      ok: false,
      message: "Hanya kreator atau kolaborator proyek yang dapat membuat badge.",
    });

    for (const status of [
      PublicationStatus.DRAFT,
      PublicationStatus.PENDING_REVIEW,
      PublicationStatus.REVISION_REQUESTED,
      PublicationStatus.ARCHIVED,
      PublicationStatus.UNAVAILABLE,
    ]) {
      expect(canOwnProjectBadge(status, ProjectMemberRole.CREATOR)).toEqual({
        ok: false,
        message: "GitBadge hanya dapat dibuat untuk proyek yang sudah PUBLISHED.",
      });
    }

    expect(
      canOwnProjectBadge(PublicationStatus.PUBLISHED, ProjectMemberRole.CREATOR),
    ).toEqual({ ok: true });
    expect(
      canOwnProjectBadge(
        PublicationStatus.PUBLISHED,
        ProjectMemberRole.CONTRIBUTOR,
      ),
    ).toEqual({ ok: true });
  });
});

describe("git badge input validation, payloads, and SVG output", () => {
  it("validates create and patch payloads", () => {
    expect(
      validateBadgeCreateInput({
        projectId: " proj-1 ",
        badgeType: BadgeType.MEMBERSHIP,
        mode: BadgeMode.SNAPSHOT,
        theme: BadgeTheme.DARK_NEON,
      }),
    ).toEqual({
      ok: true,
      data: {
        projectId: "proj-1",
        badgeType: BadgeType.MEMBERSHIP,
        mode: BadgeMode.SNAPSHOT,
        theme: BadgeTheme.DARK_NEON,
      },
    });

    expect(
      validateBadgeCreateInput({
        projectId: "proj-1",
        badgeType: "INVALID_TYPE",
      }).ok,
    ).toBe(false);

    expect(validateBadgePatchInput({ action: "REGENERATE_TOKEN" })).toEqual({
      ok: true,
      data: { action: "REGENERATE_TOKEN" },
    });
    expect(validateBadgePatchInput({ action: "REVOKE" })).toEqual({
      ok: true,
      data: { action: "REVOKE" },
    });
    expect(validateBadgePatchInput({ action: "LOCK_SNAPSHOT" })).toEqual({
      ok: true,
      data: { action: "LOCK_SNAPSHOT" },
    });
    expect(validateBadgePatchInput({ action: "DELETE_ALL" }).ok).toBe(false);
  });

  it("builds dynamic/snapshot payloads across badge types and excludes unverified PEOPLES_CHOICE", () => {
    const context = {
      title: "Telemetry <Campus>",
      angkatan: 2023,
      publicationStatus: PublicationStatus.PUBLISHED,
      academicTermLabel: "Ganjil 2026/2027",
      totalVotesCached: 0,
      memberRole: ProjectMemberRole.CREATOR,
      globalRank: {
        rankPosition: 1,
        positionTitle: "ETERNAL_LEGEND",
        validatedVotes: 42,
      },
      awards: [{ awardType: AwardType.PEOPLES_CHOICE }],
    };

    expect(buildBadgeSnapshotPayload(BadgeType.MEMBERSHIP, context)).toEqual({
      label: "HALL OF LEGACY",
      value: "Verified Creator",
      projectTitle: "Telemetry <Campus>",
    });
    expect(buildBadgeSnapshotPayload(BadgeType.LEADERBOARD_POS, context).value).toBe(
      "#1 Global",
    );
    expect(buildBadgeSnapshotPayload(BadgeType.RANK_TITLE, context).value).toBe(
      "Eternal Legend",
    );
    // totalVotesCached = 0 => PEOPLES_CHOICE award must not display
    expect(buildBadgeSnapshotPayload(BadgeType.AWARD, context).value).toBe(
      "Hall of Legacy",
    );

    const verifiedContext = {
      ...context,
      totalVotesCached: 28,
      awards: [{ awardType: AwardType.PEOPLES_CHOICE }],
    };
    expect(buildBadgeSnapshotPayload(BadgeType.VOTE_TIER, verifiedContext).value).toBe(
      "Respected (28)",
    );
    expect(buildBadgeSnapshotPayload(BadgeType.AWARD, verifiedContext).value).toBe(
      "The People's Choice",
    );

    expect(parseStoredSnapshotPayload({ label: "A", value: "B", projectTitle: "C" })).toEqual({
      label: "A",
      value: "B",
      projectTitle: "C",
    });
    expect(parseStoredSnapshotPayload({ label: "A" })).toBeNull();
  });

  it("renders valid, XML-escaped SVG badges for active and revoked states", () => {
    const svg = renderGitBadgeSvg(
      {
        label: "HALL & LEGACY",
        value: "<Script>Creator",
        projectTitle: 'Proj "Test"',
      },
      BadgeTheme.DARK_GOLD,
    );

    expect(svg).toContain('<svg xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain("HALL &amp; LEGACY");
    expect(svg).toContain("&lt;Script&gt;Creator");
    expect(svg).not.toContain("<Script>");

    const revoked = renderRevokedBadgeSvg(BadgeTheme.LIGHT);
    expect(revoked).toContain("BADGE REVOKED");
  });
});

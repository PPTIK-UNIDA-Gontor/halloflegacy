import { describe, expect, it } from "bun:test";
import {
  ProjectMemberRole,
  ProjectType,
  PublicationStatus,
  RepoAccess,
  StudyLevel,
  UserRole,
} from "@prisma/client";
import {
  mapPublicCreatorProfile,
  resolveGithubProfileLink,
  safeLinkedInProfileUrl,
  type RawPublicCreatorProfile,
  type RawPublicProjectSummary,
} from "@/lib/public-projects/project/mapper";

function makeProjectSummary(
  overrides: Partial<RawPublicProjectSummary> = {},
): RawPublicProjectSummary {
  return {
    id: "proj-1",
    slug: "portal-alumni",
    title: "Portal Alumni",
    tagline: "Direktori alumni Teknik Informatika",
    description:
      "Sistem informasi jejaring alumni lintas angkatan dan kolaborasi karier.",
    angkatan: 2022,
    studyLevel: StudyLevel.VANGUARD,
    projectType: ProjectType.COURSEWORK,
    domain: "Komunitas",
    courseName: "Rekayasa Perangkat Lunak",
    projectSupervisors: [{ supervisor: { name: "Dr. Hendra Wijaya, M.Kom." } }],
    publicationStatus: PublicationStatus.PUBLISHED,
    repoAccess: RepoAccess.OPEN_SOURCE,
    repoUrl: "https://github.com/hol/portal-alumni",
    licenseName: "MIT",
    liveDemoUrl: "https://portal.halloflegacy.ac.id",
    videoDemoUrl: null,
    totalVotesCached: 5,
    createdAt: new Date("2026-09-01T00:00:00.000Z"),
    reviewedAt: new Date("2026-09-10T00:00:00.000Z"),
    academicTerm: { label: "Semester Ganjil 2026/2027" },
    members: [{ user: { name: "Nadia Putri" } }],
    taxonomies: [],
    ...overrides,
  };
}

function makeRawCreator(
  overrides: Partial<RawPublicCreatorProfile> = {},
): RawPublicCreatorProfile {
  return {
    id: "user-nadia",
    name: "Nadia Putri",
    role: UserRole.STUDENT,
    angkatan: 2023,
    graduationYear: null,
    bio: "Fokus pada UI/UX dan arsitektur frontend.",
    githubUsername: "@nadiaputri-ui",
    linkedinUrl: "https://www.linkedin.com/in/nadia-putri",
    projectMemberships: [
      {
        memberRole: ProjectMemberRole.CREATOR,
        project: makeProjectSummary(),
      },
    ],
    ...overrides,
  };
}

describe("external profile URL validation", () => {
  it("normalizes valid GitHub usernames and rejects unsafe values", () => {
    expect(resolveGithubProfileLink("@nadiaputri-ui")).toEqual({
      username: "nadiaputri-ui",
      url: "https://github.com/nadiaputri-ui",
    });
    expect(resolveGithubProfileLink("https://evil.com/phish")).toBeNull();
    expect(resolveGithubProfileLink("invalid user/name")).toBeNull();
    expect(resolveGithubProfileLink(null)).toBeNull();
  });

  it("allows only valid HTTP(S) LinkedIn URLs", () => {
    expect(
      safeLinkedInProfileUrl("https://www.linkedin.com/in/nadia-putri"),
    ).toBe("https://www.linkedin.com/in/nadia-putri");
    expect(safeLinkedInProfileUrl("https://id.linkedin.com/in/nadia")).toBe(
      "https://id.linkedin.com/in/nadia",
    );
    expect(safeLinkedInProfileUrl("javascript:alert(1)")).toBeNull();
    expect(safeLinkedInProfileUrl("https://evil.example.com/in/nadia")).toBeNull();
    expect(safeLinkedInProfileUrl("not-a-url")).toBeNull();
  });
});

describe("mapPublicCreatorProfile", () => {
  it("returns null for missing users or non-student roles", () => {
    expect(mapPublicCreatorProfile(null)).toBeNull();

    for (const role of [
      UserRole.LECTURER,
      UserRole.MODERATOR,
      UserRole.ADMIN,
    ]) {
      expect(mapPublicCreatorProfile(makeRawCreator({ role }))).toBeNull();
    }
  });

  it("returns null when student has no published CREATOR or CONTRIBUTOR projects", () => {
    expect(
      mapPublicCreatorProfile(
        makeRawCreator({
          projectMemberships: [
            {
              memberRole: ProjectMemberRole.CREATOR,
              project: makeProjectSummary({
                publicationStatus: PublicationStatus.DRAFT,
              }),
            },
            {
              memberRole: ProjectMemberRole.CONTRIBUTOR,
              project: makeProjectSummary({
                id: "proj-pending",
                publicationStatus: PublicationStatus.PENDING_REVIEW,
              }),
            },
            {
              memberRole: ProjectMemberRole.SUPERVISOR,
              project: makeProjectSummary({
                id: "proj-sup",
                publicationStatus: PublicationStatus.PUBLISHED,
              }),
            },
          ],
        }),
      ),
    ).toBeNull();
  });

  it("returns only published projects, preserves repo privacy, and omits private account fields", () => {
    const rawWithExtraPrivateKeys = {
      ...makeRawCreator({
        linkedinUrl: "javascript:alert(1)",
        projectMemberships: [
          {
            memberRole: ProjectMemberRole.CREATOR,
            project: makeProjectSummary({
              id: "proj-draft",
              slug: "draft-secret",
              publicationStatus: PublicationStatus.DRAFT,
            }),
          },
          {
            memberRole: ProjectMemberRole.CONTRIBUTOR,
            project: makeProjectSummary({
              id: "proj-pub-private-repo",
              slug: "internal-audit",
              title: "Internal Audit",
              repoAccess: RepoAccess.PRIVATE,
              repoUrl: "https://github.com/secret/internal-audit",
              liveDemoUrl: "https://internal.example.com",
              publicationStatus: PublicationStatus.PUBLISHED,
            }),
          },
        ],
      }),
      email: "nadia@secret.ac.id",
      nimOrNidn: "2310511014",
    } as RawPublicCreatorProfile;

    const profile = mapPublicCreatorProfile(rawWithExtraPrivateKeys);

    expect(profile).not.toBeNull();
    expect(profile?.githubUrl).toBe("https://github.com/nadiaputri-ui");
    expect(profile?.linkedinUrl).toBeNull();
    expect(profile?.projects).toHaveLength(1);
    expect(profile?.projects[0]?.slug).toBe("internal-audit");
    expect(profile?.projects[0]?.memberRole).toBe(ProjectMemberRole.CONTRIBUTOR);
    expect(profile?.projects[0]?.repoUrl).toBeNull();
    expect(profile?.projects[0]?.liveDemoUrl).toBeNull();
    expect(profile).not.toHaveProperty("email");
    expect(profile).not.toHaveProperty("nimOrNidn");
  });
});

import { describe, expect, it } from "bun:test";
import {
  LineageRelationType,
  MediaType,
  ProjectMemberRole,
  ProjectType,
  PublicationStatus,
  RepoAccess,
  StudyLevel,
  TaxonomyCategory,
} from "@prisma/client";
import {
  mapPublicProjectDetail,
  mapPublicProjectSummary,
  type RawPublicProjectDetail,
} from "./mapper";

function buildRawDetail(
  overrides: Partial<RawPublicProjectDetail> = {},
): RawPublicProjectDetail {
  return {
    id: "proj-1",
    slug: "smart-campus-telemetry",
    title: "Smart Campus Telemetry",
    tagline: "Pemantauan energi ruang kelas berbasis IoT",
    description:
      "Sistem pemantauan konsumsi listrik ruang kuliah secara real-time untuk efisiensi kampus.",
    angkatan: 2023,
    studyLevel: StudyLevel.VANGUARD,
    projectType: ProjectType.RESEARCH,
    domain: "IoT & Energi",
    courseName: "Sistem Tertanam",
    supervisorName: "Dr. Hendra Wijaya, M.Kom.",
    publicationStatus: PublicationStatus.PUBLISHED,
    repoAccess: RepoAccess.OPEN_SOURCE,
    isRepoArchived: false,
    accessReason: "Data internal laboratorium",
    repoUrl: "https://github.com/hol/smart-campus",
    repoPlatform: "GitHub",
    repoOrg: "hol",
    repoBranch: "main",
    licenseName: "MIT",
    liveDemoUrl: "https://demo.halloflegacy.ac.id",
    videoDemoUrl: "https://youtu.be/demo123",
    architectureDiagramUrl: "https://cdn.halloflegacy.ac.id/arch.png",
    erdDiagramUrl: "https://cdn.halloflegacy.ac.id/erd.png",
    totalVotesCached: 12,
    createdAt: new Date("2026-10-01T00:00:00.000Z"),
    reviewedAt: new Date("2026-10-05T00:00:00.000Z"),
    startedAt: null,
    finishedAt: null,
    academicTerm: {
      label: "Semester Ganjil 2026/2027",
      academicYear: "2026/2027",
    },
    members: [
      {
        memberRole: ProjectMemberRole.CREATOR,
        user: {
          id: "user-nadia",
          name: "Nadia Putri",
          angkatan: 2023,
          githubUsername: "nadiaputri",
        },
      },
      {
        memberRole: ProjectMemberRole.CONTRIBUTOR,
        user: {
          id: "user-aulia",
          name: "Aulia Rahman",
          angkatan: 2022,
          githubUsername: null,
        },
      },
    ],
    taxonomies: [
      {
        taxonomy: {
          id: "tax-db",
          category: TaxonomyCategory.TECH_DATABASE,
          name: "PostgreSQL",
          slug: "postgresql",
          iconKey: "postgresql",
        },
      },
      {
        taxonomy: {
          id: "tax-lang",
          category: TaxonomyCategory.TECH_LANGUAGE,
          name: "TypeScript",
          slug: "typescript",
          iconKey: "typescript",
        },
      },
      {
        taxonomy: {
          id: "tax-platform",
          category: TaxonomyCategory.PLATFORM,
          name: "Web",
          slug: "web",
          iconKey: null,
        },
      },
    ],
    media: [
      {
        id: "m-1",
        mediaType: MediaType.SCREENSHOT,
        url: "https://cdn.halloflegacy.ac.id/screen.png",
        caption: "Dashboard utama",
      },
      {
        id: "m-unsafe",
        mediaType: MediaType.SCREENSHOT,
        url: "javascript:alert(1)",
        caption: "Unsafe link",
      },
    ],
    incomingLineages: [],
    outgoingLineages: [],
    ...overrides,
  };
}

describe("public project mappers", () => {
  it("returns null for unpublished or missing projects", () => {
    expect(mapPublicProjectDetail(null)).toBeNull();

    for (const status of [
      PublicationStatus.DRAFT,
      PublicationStatus.PENDING_REVIEW,
      PublicationStatus.REVISION_REQUESTED,
      PublicationStatus.ARCHIVED,
      PublicationStatus.UNAVAILABLE,
    ]) {
      const raw = buildRawDetail({ publicationStatus: status });
      expect(mapPublicProjectDetail(raw)).toBeNull();
      expect(
        mapPublicProjectSummary({
          ...raw,
          members: raw.members.map((m) => ({ user: { name: m.user.name } })),
        }),
      ).toBeNull();
    }
  });

  it("maps published open-source project details and filters tech stack to allowed categories", () => {
    const detail = mapPublicProjectDetail(buildRawDetail());

    expect(detail).not.toBeNull();
    expect(detail?.slug).toBe("smart-campus-telemetry");
    expect(detail?.repoUrl).toBe("https://github.com/hol/smart-campus");
    expect(detail?.liveDemoUrl).toBe("https://demo.halloflegacy.ac.id/");
    expect(detail?.videoDemoUrl).toBe("https://youtu.be/demo123");
    expect(detail?.licenseName).toBe("MIT");
    expect(detail?.accessReason).toBeNull();
    expect(detail?.techStack.map((item) => item.name)).toEqual([
      "TypeScript",
      "PostgreSQL",
    ]);
    expect(detail?.media).toHaveLength(1);
    expect(detail?.media[0]?.id).toBe("m-1");
    expect(detail?.creators).toHaveLength(2);
    expect(detail?.creators[0]?.id).toBe("user-nadia");
    expect(detail?.supervisors).toEqual(["Dr. Hendra Wijaya, M.Kom."]);
  });

  it("redacts repository, demo, video, diagrams, and media for private or restricted projects", () => {
    for (const access of [
      RepoAccess.PRIVATE,
      RepoAccess.INTERNAL_RESTRICTED,
      RepoAccess.UNAVAILABLE,
    ]) {
      const detail = mapPublicProjectDetail(
        buildRawDetail({ repoAccess: access }),
      );

      expect(detail).not.toBeNull();
      expect(detail?.repoUrl).toBeNull();
      expect(detail?.licenseName).toBeNull();
      expect(detail?.liveDemoUrl).toBeNull();
      expect(detail?.videoDemoUrl).toBeNull();
      expect(detail?.architectureDiagramUrl).toBeNull();
      expect(detail?.erdDiagramUrl).toBeNull();
      expect(detail?.repoPlatform).toBeNull();
      expect(detail?.repoOrg).toBeNull();
      expect(detail?.repoBranch).toBeNull();
      expect(detail?.media).toEqual([]);
      expect(detail?.accessReason).toBe("Data internal laboratorium");
    }
  });

  it("maps published bidirectional lineage relations and filters out unpublished related projects", () => {
    const detail = mapPublicProjectDetail(
      buildRawDetail({
        incomingLineages: [
          {
            id: "lin-in-published",
            relationType: LineageRelationType.BUILT_UPON,
            notes: "Menggunakan arsitektur sensor versi 1",
            sourceProject: {
              id: "proj-origin",
              slug: "campus-sensor-v1",
              title: "Campus Sensor v1",
              angkatan: 2022,
              publicationStatus: PublicationStatus.PUBLISHED,
              academicTerm: { label: "Semester Genap 2025/2026" },
            },
          },
          {
            id: "lin-in-draft",
            relationType: LineageRelationType.INSPIRED_BY,
            notes: "Draft rahasia",
            sourceProject: {
              id: "proj-draft",
              slug: "secret-draft",
              title: "Secret Draft",
              angkatan: 2024,
              publicationStatus: PublicationStatus.DRAFT,
              academicTerm: { label: "Semester Ganjil 2026/2027" },
            },
          },
        ],
        outgoingLineages: [
          {
            id: "lin-out-published",
            relationType: LineageRelationType.FORKED_EXTENSION,
            notes: null,
            targetProject: {
              id: "proj-next",
              slug: "smart-campus-ai",
              title: "Smart Campus AI",
              angkatan: 2024,
              publicationStatus: PublicationStatus.PUBLISHED,
              academicTerm: { label: "Semester Ganjil 2026/2027" },
            },
          },
          {
            id: "lin-out-archived",
            relationType: LineageRelationType.BUILT_UPON,
            notes: "Diarsipkan",
            targetProject: {
              id: "proj-archived",
              slug: "old-fork",
              title: "Old Fork",
              angkatan: 2024,
              publicationStatus: PublicationStatus.ARCHIVED,
              academicTerm: { label: "Semester Ganjil 2026/2027" },
            },
          },
        ],
      }),
    );

    expect(detail?.originProjects).toEqual([
      {
        id: "proj-origin",
        slug: "campus-sensor-v1",
        title: "Campus Sensor v1",
        angkatan: 2022,
        relationType: LineageRelationType.BUILT_UPON,
        notes: "Menggunakan arsitektur sensor versi 1",
        academicTermLabel: "Semester Genap 2025/2026",
      },
    ]);
    expect(detail?.continuationProjects).toEqual([
      {
        id: "proj-next",
        slug: "smart-campus-ai",
        title: "Smart Campus AI",
        angkatan: 2024,
        relationType: LineageRelationType.FORKED_EXTENSION,
        notes: null,
        academicTermLabel: "Semester Ganjil 2026/2027",
      },
    ]);
  });
});

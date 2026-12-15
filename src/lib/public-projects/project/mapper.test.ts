import { describe, expect, it } from "bun:test";
import {
  AwardType,
  LineageRelationType,
  MediaType,
  NominationSource,
  ProjectAchievementCategory,
  ProjectAchievementLevel,
  ProjectAchievementVerificationStatus,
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
  mapPublicSystemNominations,
  type RawPublicProjectDetail,
} from "@/lib/public-projects/project/mapper";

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
    projectSupervisors: [{ supervisor: { name: "Dr. Hendra Wijaya, M.Kom." } }],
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

  it("maps system awards for published projects and hides legacy-curated nominations", () => {
    const nominations = [
      {
        id: "nom-1",
        awardType: AwardType.BEST_UI_UX,
        source: NominationSource.USER_ASSESSMENT,
        periodLabel: null,
        notes: "Rata-rata penilaian pengguna pada UI/UX 4,50/5 dari 4 penilai.",
        assessmentScore: 4.5,
        assessorCount: 4,
        validatedVotes: 12,
        awardedAt: new Date("2026-11-01T00:00:00.000Z"),
      },
      {
        id: "nom-peoples",
        awardType: AwardType.PEOPLES_CHOICE,
        source: NominationSource.USER_VOTE,
        periodLabel: null,
        notes: "Vote tervalidasi tertinggi (12) di antara proyek terbit.",
        assessmentScore: null,
        assessorCount: null,
        validatedVotes: 12,
        awardedAt: new Date("2026-11-02T00:00:00.000Z"),
      },
      {
        id: "nom-legacy",
        awardType: AwardType.THE_PIONEER,
        source: NominationSource.LEGACY_CURATED,
        periodLabel: "Semester Ganjil 2026/2027",
        notes: "Kurasi lama moderator, tidak boleh tampil publik.",
        assessmentScore: null,
        assessorCount: null,
        validatedVotes: null,
        awardedAt: new Date("2026-11-03T00:00:00.000Z"),
      },
    ];

    const detail = mapPublicProjectDetail(
      buildRawDetail({ totalVotesCached: 0, nominations }),
    );
    expect(detail?.awards).toEqual([
      {
        id: "nom-1",
        awardType: AwardType.BEST_UI_UX,
        source: NominationSource.USER_ASSESSMENT,
        periodLabel: null,
        notes: "Rata-rata penilaian pengguna pada UI/UX 4,50/5 dari 4 penilai.",
        assessmentScore: 4.5,
        assessorCount: 4,
        validatedVotes: 12,
        awardedAt: "2026-11-01T00:00:00.000Z",
      },
      {
        id: "nom-peoples",
        awardType: AwardType.PEOPLES_CHOICE,
        source: NominationSource.USER_VOTE,
        periodLabel: null,
        notes: "Vote tervalidasi tertinggi (12) di antara proyek terbit.",
        assessmentScore: null,
        assessorCount: null,
        validatedVotes: 12,
        awardedAt: "2026-11-02T00:00:00.000Z",
      },
    ]);

    const summaryRaw = buildRawDetail({ totalVotesCached: 0, nominations });
    const summary = mapPublicProjectSummary({
      ...summaryRaw,
      members: summaryRaw.members.map((m) => ({ user: { name: m.user.name } })),
    });
    expect(summary?.awards).toHaveLength(2);

    const draftWithAwards = buildRawDetail({
      publicationStatus: PublicationStatus.DRAFT,
      nominations,
    });
    expect(mapPublicProjectDetail(draftWithAwards)).toBeNull();
  });

  it("maps only verified external achievements with safe evidence URLs", () => {
    const detail = mapPublicProjectDetail(
      buildRawDetail({
        achievements: [
          {
            id: "ach-verified",
            title: "Gemastik 2025",
            organizer: "Kemendiktisaintek",
            level: ProjectAchievementLevel.NATIONAL,
            category: ProjectAchievementCategory.COMPETITION,
            placementLabel: "Juara 1",
            placementRank: 1,
            awardedAt: new Date("2025-11-01T00:00:00.000Z"),
            description: "Divisi pengembangan perangkat lunak.",
            evidenceUrl: "https://example.com/gemastik-2025",
            verificationStatus: ProjectAchievementVerificationStatus.VERIFIED,
            lecturerReviewedAt: new Date("2025-11-03T00:00:00.000Z"),
          },
          {
            id: "ach-pending",
            title: "Belum terverifikasi",
            organizer: "Penyelenggara",
            level: ProjectAchievementLevel.REGIONAL,
            category: ProjectAchievementCategory.COMPETITION,
            placementLabel: "Finalis",
            placementRank: null,
            awardedAt: new Date("2025-12-01T00:00:00.000Z"),
            description: null,
            evidenceUrl: "https://example.com/pending",
            verificationStatus: ProjectAchievementVerificationStatus.PENDING,
            lecturerReviewedAt: null,
          },
          {
            id: "ach-unsafe",
            title: "Bukti tidak aman",
            organizer: "Penyelenggara",
            level: ProjectAchievementLevel.NATIONAL,
            category: ProjectAchievementCategory.COMPETITION,
            placementLabel: "Finalis",
            placementRank: null,
            awardedAt: new Date("2025-12-02T00:00:00.000Z"),
            description: null,
            evidenceUrl: "javascript:alert(1)",
            verificationStatus: ProjectAchievementVerificationStatus.VERIFIED,
            lecturerReviewedAt: new Date("2025-12-03T00:00:00.000Z"),
          },
        ],
      }),
    );

    expect(detail?.achievements).toEqual([
      {
        id: "ach-verified",
        title: "Gemastik 2025",
        organizer: "Kemendiktisaintek",
        level: ProjectAchievementLevel.NATIONAL,
        category: ProjectAchievementCategory.COMPETITION,
        placementLabel: "Juara 1",
        placementRank: 1,
        awardedAt: "2025-11-01T00:00:00.000Z",
        description: "Divisi pengembangan perangkat lunak.",
        evidenceUrl: "https://example.com/gemastik-2025",
        lecturerReviewedAt: "2025-11-03T00:00:00.000Z",
      },
    ]);
  });

  it("maps system home award highlights only for published projects and excludes legacy nominations", () => {
    const highlights = mapPublicSystemNominations([
      {
        id: "hl-1",
        awardType: AwardType.THE_PIONEER,
        source: NominationSource.USER_ASSESSMENT,
        periodLabel: null,
        notes: "Rata-rata penilaian pengguna pada inovasi 4,67/5 dari 3 penilai.",
        assessmentScore: 14 / 3,
        assessorCount: 3,
        validatedVotes: null,
        awardedAt: new Date("2026-11-10T00:00:00.000Z"),
        project: {
          id: "proj-pub",
          slug: "edge-vision-lab",
          title: "Edge Vision Lab",
          angkatan: 2023,
          publicationStatus: PublicationStatus.PUBLISHED,
          totalVotesCached: 0,
          academicTerm: { label: "Semester Ganjil 2026/2027" },
        },
      },
      {
        id: "hl-legacy",
        awardType: AwardType.PEOPLES_CHOICE,
        source: NominationSource.LEGACY_CURATED,
        periodLabel: "Semester Ganjil 2026/2027",
        notes: null,
        assessmentScore: null,
        assessorCount: null,
        validatedVotes: null,
        awardedAt: new Date("2026-11-11T00:00:00.000Z"),
        project: {
          id: "proj-pub",
          slug: "edge-vision-lab",
          title: "Edge Vision Lab",
          angkatan: 2023,
          publicationStatus: PublicationStatus.PUBLISHED,
          totalVotesCached: 0,
          academicTerm: { label: "Semester Ganjil 2026/2027" },
        },
      },
      {
        id: "hl-draft",
        awardType: AwardType.PRODUCTION_READY,
        source: NominationSource.USER_ASSESSMENT,
        periodLabel: null,
        notes: null,
        assessmentScore: 5,
        assessorCount: 3,
        validatedVotes: null,
        awardedAt: new Date("2026-11-12T00:00:00.000Z"),
        project: {
          id: "proj-draft",
          slug: "hidden-project",
          title: "Hidden Project",
          angkatan: 2024,
          publicationStatus: PublicationStatus.DRAFT,
          academicTerm: { label: "Semester Ganjil 2026/2027" },
        },
      },
    ]);

    expect(highlights).toEqual([
      {
        id: "hl-1",
        awardType: AwardType.THE_PIONEER,
        source: NominationSource.USER_ASSESSMENT,
        periodLabel: null,
        notes: "Rata-rata penilaian pengguna pada inovasi 4,67/5 dari 3 penilai.",
        assessmentScore: 14 / 3,
        assessorCount: 3,
        validatedVotes: null,
        awardedAt: "2026-11-10T00:00:00.000Z",
        project: {
          id: "proj-pub",
          slug: "edge-vision-lab",
          title: "Edge Vision Lab",
          angkatan: 2023,
          academicTermLabel: "Semester Ganjil 2026/2027",
        },
      },
    ]);
  });
});

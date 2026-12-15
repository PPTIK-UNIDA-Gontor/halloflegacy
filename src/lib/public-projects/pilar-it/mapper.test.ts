import { describe, expect, it } from "bun:test";
import {
  ProjectType,
  PublicationStatus,
  RepoAccess,
  StudyLevel,
  TaxonomyCategory,
} from "@prisma/client";
import { buildTechStackAtlasData } from "@/lib/public-projects/tech-stack-atlas/mapper";
import { mapPilarItOverview } from "@/lib/public-projects/pilar-it/mapper";
import type { PublicProject } from "@/lib/public-projects/project/types";

describe("mapPilarItOverview", () => {
  it("maps published projects and featured technology counts into the two IT pillars", () => {
    const dockerTax = {
      id: "tax-docker",
      name: "Docker",
      slug: "docker",
      category: TaxonomyCategory.TECH_INFRA_TOOLS,
      iconKey: "docker",
    };
    const pythonTax = {
      id: "tax-python",
      name: "Python",
      slug: "python",
      category: TaxonomyCategory.TECH_LANGUAGE,
      iconKey: "python",
    };

    const atlas = buildTechStackAtlasData(
      [dockerTax, pythonTax],
      [
        {
          id: "p-cloud",
          slug: "zero-trust-gateway",
          title: "Zero Trust Campus Gateway",
          tagline: "Isolasi layanan berbasis Docker",
          angkatan: 2023,
          projectType: ProjectType.SKRIPSI_TA,
          studyLevel: StudyLevel.MASTERPIECE,
          domain: "Keamanan Siber",
          publicationStatus: PublicationStatus.PUBLISHED,
          totalVotesCached: 8,
          createdAt: new Date("2026-10-01T00:00:00.000Z"),
          reviewedAt: new Date("2026-10-02T00:00:00.000Z"),
          academicTerm: { label: "Semester Ganjil 2026/2027" },
          members: [{ user: { name: "Nadia Putri" } }],
          taxonomies: [{ taxonomy: dockerTax }],
        },
        {
          id: "p-ai",
          slug: "vision-attendance",
          title: "Vision Attendance AI",
          tagline: "Inferensi wajah real-time",
          angkatan: 2022,
          projectType: ProjectType.RESEARCH,
          studyLevel: StudyLevel.VANGUARD,
          domain: "Computer Vision",
          publicationStatus: PublicationStatus.PUBLISHED,
          totalVotesCached: 15,
          createdAt: new Date("2026-09-01T00:00:00.000Z"),
          reviewedAt: new Date("2026-09-05T00:00:00.000Z"),
          academicTerm: { label: "Semester Ganjil 2026/2027" },
          members: [{ user: { name: "Dimas Prasetyo" } }],
          taxonomies: [{ taxonomy: pythonTax }],
        },
      ],
    );

    const publishedProjects: PublicProject[] = [
      {
        id: "p-cloud",
        slug: "zero-trust-gateway",
        title: "Zero Trust Campus Gateway",
        tagline: "Isolasi layanan berbasis Docker",
        description: "Gateway autentikasi internal kampus.",
        angkatan: 2023,
        studyLevel: StudyLevel.MASTERPIECE,
        projectType: ProjectType.SKRIPSI_TA,
        domain: "Keamanan Siber",
        courseName: null,
        supervisorName: null,
        repoAccess: RepoAccess.PRIVATE,
        repoUrl: null,
        licenseName: null,
        liveDemoUrl: null,
        videoDemoUrl: null,
        totalVotesCached: 8,
        createdAt: "2026-10-01T00:00:00.000Z",
        publishedAt: "2026-10-02T00:00:00.000Z",
        academicTermLabel: "Semester Ganjil 2026/2027",
        members: ["Nadia Putri"],
        techStack: [
          {
            id: "tax-docker",
            category: "TECH_INFRA_TOOLS",
            name: "Docker",
            slug: "docker",
            iconKey: "docker",
          },
        ],
      },
      {
        id: "p-ai",
        slug: "vision-attendance",
        title: "Vision Attendance AI",
        tagline: "Inferensi wajah real-time",
        description: "Deteksi presensi berbasis Python.",
        angkatan: 2022,
        studyLevel: StudyLevel.VANGUARD,
        projectType: ProjectType.RESEARCH,
        domain: "Computer Vision",
        courseName: null,
        supervisorName: null,
        repoAccess: RepoAccess.OPEN_SOURCE,
        repoUrl: "https://github.com/hol/vision",
        licenseName: "MIT",
        liveDemoUrl: null,
        videoDemoUrl: null,
        totalVotesCached: 15,
        createdAt: "2026-09-01T00:00:00.000Z",
        publishedAt: "2026-09-05T00:00:00.000Z",
        academicTermLabel: "Semester Ganjil 2026/2027",
        members: ["Dimas Prasetyo"],
        techStack: [
          {
            id: "tax-python",
            category: "TECH_LANGUAGE",
            name: "Python",
            slug: "python",
            iconKey: "python",
          },
        ],
      },
    ];

    const overview = mapPilarItOverview(atlas, publishedProjects, 2);

    expect(overview.stats).toEqual({
      publishedProjects: 2,
      cohorts: 2,
      usedTechnologies: 2,
      projectTypes: 2,
    });
    expect(overview.pillars[0]?.relatedProjects.map((p) => p.slug)).toEqual([
      "zero-trust-gateway",
    ]);
    expect(overview.pillars[0]?.technologies).toEqual([
      { name: "Docker", slug: "docker", projectCount: 1 },
    ]);
    expect(overview.pillars[1]?.relatedProjects.map((p) => p.slug)).toEqual([
      "vision-attendance",
    ]);
    expect(overview.pillars[1]?.technologies).toEqual([
      { name: "Python", slug: "python", projectCount: 1 },
    ]);
  });
});

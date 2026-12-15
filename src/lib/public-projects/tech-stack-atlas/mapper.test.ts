import { describe, expect, it } from "bun:test";
import {
  ProjectType,
  PublicationStatus,
  StudyLevel,
  TaxonomyCategory,
} from "@prisma/client";
import {
  buildTechStackAtlasData,
  type RawAtlasProject,
  type RawAtlasTaxonomy,
} from "@/lib/public-projects/tech-stack-atlas/mapper";

const sampleTaxonomies: RawAtlasTaxonomy[] = [
  {
    id: "tax-ts",
    name: "TypeScript",
    slug: "typescript",
    category: TaxonomyCategory.TECH_LANGUAGE,
    iconKey: "typescript",
  },
  {
    id: "tax-next",
    name: "Next.js",
    slug: "nextjs",
    category: TaxonomyCategory.TECH_FRAMEWORK,
    iconKey: "nextjs",
  },
  {
    id: "tax-pg",
    name: "PostgreSQL",
    slug: "postgresql",
    category: TaxonomyCategory.TECH_DATABASE,
    iconKey: "postgresql",
  },
  {
    id: "tax-docker",
    name: "Docker",
    slug: "docker",
    category: TaxonomyCategory.TECH_INFRA_TOOLS,
    iconKey: "docker",
  },
  {
    id: "tax-platform",
    name: "Web",
    slug: "web",
    category: TaxonomyCategory.PLATFORM,
    iconKey: null,
  },
];

function makeProject(
  overrides: Partial<RawAtlasProject>,
): RawAtlasProject {
  return {
    id: "p-1",
    slug: "project-1",
    title: "Project 1",
    tagline: null,
    angkatan: 2023,
    projectType: ProjectType.COURSEWORK,
    studyLevel: StudyLevel.ROOKIE,
    domain: "Pendidikan",
    publicationStatus: PublicationStatus.PUBLISHED,
    totalVotesCached: 0,
    createdAt: new Date("2026-09-01T00:00:00.000Z"),
    reviewedAt: new Date("2026-09-10T00:00:00.000Z"),
    academicTerm: { label: "Semester Ganjil 2026/2027" },
    members: [{ user: { name: "Nadia Putri" } }],
    taxonomies: [],
    ...overrides,
  };
}

describe("buildTechStackAtlasData", () => {
  it("ignores unpublished projects and non-tech-stack taxonomy categories", () => {
    const data = buildTechStackAtlasData(sampleTaxonomies, [
      makeProject({
        id: "p-draft",
        slug: "draft-project",
        publicationStatus: PublicationStatus.DRAFT,
        taxonomies: [{ taxonomy: sampleTaxonomies[0] }],
      }),
      makeProject({
        id: "p-pub-1",
        slug: "pub-1",
        title: "Legacy Portal",
        angkatan: 2022,
        reviewedAt: new Date("2026-08-01T00:00:00.000Z"),
        taxonomies: [
          { taxonomy: sampleTaxonomies[0] },
          { taxonomy: sampleTaxonomies[1] },
          { taxonomy: sampleTaxonomies[4] }, // PLATFORM -> filtered out
        ],
      }),
      makeProject({
        id: "p-pub-2",
        slug: "pub-2",
        title: "Kampus Analytics",
        angkatan: 2023,
        reviewedAt: new Date("2026-10-01T00:00:00.000Z"),
        taxonomies: [
          { taxonomy: sampleTaxonomies[0] },
          { taxonomy: sampleTaxonomies[2] },
        ],
      }),
    ]);

    expect(data.summary.publishedProjectsCount).toBe(2);
    expect(data.summary.projectsWithStackCount).toBe(2);
    expect(data.summary.usedTechnologiesCount).toBe(3);
    expect(data.summary.totalCatalogTechnologiesCount).toBe(4);
    expect(data.summary.topTechnology).toEqual({
      slug: "typescript",
      name: "TypeScript",
      category: "TECH_LANGUAGE",
      projectCount: 2,
      adoptionRate: 100,
    });

    const ts = data.technologies.find((item) => item.slug === "typescript");
    expect(ts?.pioneerProject?.slug).toBe("pub-1");
    expect(ts?.cohorts).toEqual([2023, 2022]);
    expect(data.topPairs.length).toBeGreaterThan(0);
    expect(data.cohortTrends.map((t) => t.angkatan)).toEqual([2023, 2022]);
  });

  it("returns clean empty metrics when no published projects exist", () => {
    const data = buildTechStackAtlasData(sampleTaxonomies, []);

    expect(data.summary.publishedProjectsCount).toBe(0);
    expect(data.summary.usedTechnologiesCount).toBe(0);
    expect(data.summary.topTechnology).toBeNull();
    expect(data.technologies).toHaveLength(4);
    expect(data.topPairs).toEqual([]);
    expect(data.cohortTrends).toEqual([]);
  });
});

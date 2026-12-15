import { describe, expect, it } from "bun:test";
import {
  ProjectAchievementCategory,
  ProjectAchievementLevel,
  ProjectType,
  RepoAccess,
  StudyLevel,
} from "@prisma/client";
import {
  groupTechStackByCategory,
  type TechStackOption,
} from "@/lib/projects/shared/tech-stack";
import {
  buildCatalogUrlWithTech,
  extractUsedTechStackOptions,
  filterAndSortGalleryProjects,
  resolveSelectedTechSlug,
} from "@/lib/public-projects/gallery/filters";
import type { PublicProject } from "@/lib/public-projects/project/types";

const TS: TechStackOption = {
  id: "tax-ts",
  category: "TECH_LANGUAGE",
  name: "TypeScript",
  slug: "typescript",
  iconKey: "typescript",
};

const PY: TechStackOption = {
  id: "tax-py",
  category: "TECH_LANGUAGE",
  name: "Python",
  slug: "python",
  iconKey: "python",
};

const NEXT: TechStackOption = {
  id: "tax-next",
  category: "TECH_FRAMEWORK",
  name: "Next.js",
  slug: "nextjs",
  iconKey: "nextjs",
};

const PG: TechStackOption = {
  id: "tax-pg",
  category: "TECH_DATABASE",
  name: "PostgreSQL",
  slug: "postgresql",
  iconKey: "postgresql",
};

const DOCKER: TechStackOption = {
  id: "tax-docker",
  category: "TECH_INFRA_TOOLS",
  name: "Docker",
  slug: "docker",
  iconKey: "docker",
};

function makePublicProject(
  overrides: Partial<PublicProject>,
): PublicProject {
  return {
    id: "proj-1",
    slug: "proj-1",
    title: "Beta App",
    tagline: null,
    description: "Aplikasi untuk mendukung aktivitas akademik kampus.",
    angkatan: 2023,
    studyLevel: StudyLevel.VANGUARD,
    projectType: ProjectType.COURSEWORK,
    domain: "Pendidikan",
    courseName: null,
    supervisors: [],
    repoAccess: RepoAccess.OPEN_SOURCE,
    repoUrl: "https://github.com/example/proj-1",
    licenseName: "MIT",
    liveDemoUrl: null,
    videoDemoUrl: null,
    totalVotesCached: 0,
    createdAt: "2026-09-01T00:00:00.000Z",
    publishedAt: "2026-09-05T00:00:00.000Z",
    academicTermLabel: "Semester Ganjil 2026/2027",
    members: ["Aulia Rahman"],
    techStack: [],
    ...overrides,
  };
}

const sampleProjects: PublicProject[] = [
  makePublicProject({
    id: "p1",
    slug: "alpha-portal",
    title: "Alpha Portal",
    angkatan: 2022,
    projectType: ProjectType.SKRIPSI_TA,
    domain: "Sistem Informasi",
    publishedAt: "2026-10-01T00:00:00.000Z",
    techStack: [TS, NEXT, PG],
  }),
  makePublicProject({
    id: "p2",
    slug: "gamma-vision",
    title: "Gamma Vision",
    angkatan: 2023,
    projectType: ProjectType.RESEARCH,
    domain: "AI",
    publishedAt: "2026-11-01T00:00:00.000Z",
    achievements: [
      {
        id: "ach-gemastik",
        title: "Gemastik 2025",
        organizer: "Kemendiktisaintek",
        level: ProjectAchievementLevel.NATIONAL,
        category: ProjectAchievementCategory.COMPETITION,
        placementLabel: "Juara 1",
        placementRank: 1,
        awardedAt: "2025-11-01T00:00:00.000Z",
        description: null,
        evidenceUrl: "https://example.com/gemastik-2025",
        lecturerReviewedAt: "2025-11-03T00:00:00.000Z",
      },
    ],
    techStack: [
      PY,
      DOCKER,
      // Duplicate slug with different ID to test deduplication
      { ...TS, id: "tax-ts-dup", slug: "TypeScript" },
    ],
  }),
  makePublicProject({
    id: "p3",
    slug: "zeta-cli",
    title: "Zeta CLI",
    angkatan: 2022,
    projectType: ProjectType.SKRIPSI_TA,
    domain: "DevTools",
    publishedAt: "2026-08-01T00:00:00.000Z",
    techStack: [TS],
  }),
];

describe("extractUsedTechStackOptions", () => {
  it("extracts only technologies used by catalog projects, deduplicated by id/slug, and grouped by category", () => {
    const options = extractUsedTechStackOptions(sampleProjects);
    expect(options.map((item) => item.slug)).toEqual([
      "python",
      "typescript",
      "nextjs",
      "postgresql",
      "docker",
    ]);

    const grouped = groupTechStackByCategory(options);
    expect(grouped.map((group) => group.category)).toEqual([
      "TECH_LANGUAGE",
      "TECH_FRAMEWORK",
      "TECH_DATABASE",
      "TECH_INFRA_TOOLS",
    ]);
  });

  it("returns empty options when no catalog project has a tech stack", () => {
    const options = extractUsedTechStackOptions([
      makePublicProject({ id: "p-empty", techStack: [] }),
    ]);
    expect(options).toEqual([]);
  });
});

describe("resolveSelectedTechSlug", () => {
  it("resolves known slugs case-insensitively and falls back to ALL for unknown slugs", () => {
    const options = extractUsedTechStackOptions(sampleProjects);

    expect(resolveSelectedTechSlug("nextjs", options)).toBe("nextjs");
    expect(resolveSelectedTechSlug("  NextJS  ", options)).toBe("nextjs");
    expect(resolveSelectedTechSlug("rust", options)).toBe("ALL");
    expect(resolveSelectedTechSlug("", options)).toBe("ALL");
    expect(resolveSelectedTechSlug(null, options)).toBe("ALL");
  });
});

describe("filterAndSortGalleryProjects", () => {
  it("filters by techStack and combines with search, projectType, cohort, and sorting", () => {
    const byTechOnly = filterAndSortGalleryProjects(sampleProjects, {
      search: "",
      projectType: "ALL",
      cohort: "ALL",
      techSlug: "typescript",
      sortOrder: "title",
    });
    expect(byTechOnly.map((p) => p.slug)).toEqual([
      "alpha-portal",
      "gamma-vision",
      "zeta-cli",
    ]);

    const combined = filterAndSortGalleryProjects(sampleProjects, {
      search: "portal",
      projectType: ProjectType.SKRIPSI_TA,
      cohort: "2022",
      techSlug: "typescript",
      sortOrder: "newest",
    });
    expect(combined.map((p) => p.slug)).toEqual(["alpha-portal"]);

    const oldestFirst = filterAndSortGalleryProjects(sampleProjects, {
      search: "",
      projectType: ProjectType.SKRIPSI_TA,
      cohort: "2022",
      techSlug: "typescript",
      sortOrder: "oldest",
    });
    expect(oldestFirst.map((p) => p.slug)).toEqual([
      "zeta-cli",
      "alpha-portal",
    ]);
  });

  it("filters only projects with verified achievements and searches achievement text", () => {
    const onlyAchieved = filterAndSortGalleryProjects(sampleProjects, {
      search: "",
      projectType: "ALL",
      cohort: "ALL",
      techSlug: "ALL",
      sortOrder: "newest",
      onlyWithVerifiedAchievements: true,
    });
    expect(onlyAchieved.map((p) => p.slug)).toEqual(["gamma-vision"]);

    const byOrganizer = filterAndSortGalleryProjects(sampleProjects, {
      search: "Kemendiktisaintek",
      projectType: "ALL",
      cohort: "ALL",
      techSlug: "ALL",
      sortOrder: "newest",
    });
    expect(byOrganizer.map((p) => p.slug)).toEqual(["gamma-vision"]);
  });
});

describe("buildCatalogUrlWithTech", () => {
  it("adds or removes the ?tech parameter while preserving unrelated params", () => {
    expect(
      buildCatalogUrlWithTech("/hall-of-legacy", "", "nextjs"),
    ).toBe("/hall-of-legacy?tech=nextjs");

    expect(
      buildCatalogUrlWithTech(
        "/hall-of-legacy",
        "tech=nextjs&ref=atlas",
        "ALL",
      ),
    ).toBe("/hall-of-legacy?ref=atlas");

    expect(
      buildCatalogUrlWithTech("/hall-of-legacy", "tech=unknown", "ALL"),
    ).toBe("/hall-of-legacy");
  });
});

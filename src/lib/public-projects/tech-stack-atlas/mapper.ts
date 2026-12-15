import {
  PublicationStatus,
  TaxonomyCategory,
  type ProjectType,
  type StudyLevel,
} from "@prisma/client";
import {
  TECH_STACK_CATEGORIES,
  TECH_STACK_CATEGORY_META,
  isAllowedTechStackCategory,
  type TechStackCategory,
} from "@/lib/projects/shared/tech-stack";

export type AtlasProjectSummary = {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  angkatan: number;
  projectType: ProjectType;
  studyLevel: StudyLevel;
  domain: string | null;
  academicTermLabel: string;
  members: string[];
  publishedAt: string;
  totalVotesCached: number;
};

export type AtlasTechnologyItem = {
  id: string;
  name: string;
  slug: string;
  category: TechStackCategory;
  iconKey: string | null;
  projectCount: number;
  adoptionRate: number;
  cohorts: number[];
  domains: string[];
  pioneerProject: Pick<
    AtlasProjectSummary,
    "slug" | "title" | "angkatan" | "academicTermLabel"
  > | null;
  projects: AtlasProjectSummary[];
};

export type AtlasCategoryBreakdown = {
  category: TechStackCategory;
  label: string;
  shortLabel: string;
  description: string;
  usedCount: number;
  totalCount: number;
  totalUsages: number;
};

export type AtlasCohortTrend = {
  angkatan: number;
  projectCount: number;
  topTechnologies: Array<{
    slug: string;
    name: string;
    category: TechStackCategory;
    count: number;
  }>;
};

export type AtlasTechPair = {
  left: { slug: string; name: string; category: TechStackCategory };
  right: { slug: string; name: string; category: TechStackCategory };
  projectCount: number;
};

export type TechStackAtlasData = {
  summary: {
    publishedProjectsCount: number;
    projectsWithStackCount: number;
    usedTechnologiesCount: number;
    totalCatalogTechnologiesCount: number;
    cohortsCount: number;
    topTechnology: {
      slug: string;
      name: string;
      category: TechStackCategory;
      projectCount: number;
      adoptionRate: number;
    } | null;
  };
  technologies: AtlasTechnologyItem[];
  categoryBreakdowns: AtlasCategoryBreakdown[];
  cohortTrends: AtlasCohortTrend[];
  topPairs: AtlasTechPair[];
};

export type RawAtlasTaxonomy = {
  id: string;
  name: string;
  slug: string;
  category: TaxonomyCategory;
  iconKey: string | null;
};

export type RawAtlasProject = {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  angkatan: number;
  projectType: ProjectType;
  studyLevel: StudyLevel;
  domain: string | null;
  publicationStatus: PublicationStatus;
  totalVotesCached: number;
  createdAt: Date;
  reviewedAt: Date | null;
  academicTerm: { label: string };
  members: Array<{ user: { name: string } }>;
  taxonomies: Array<{
    taxonomy: RawAtlasTaxonomy;
  }>;
};

export function buildTechStackAtlasData(
  rawTaxonomies: readonly RawAtlasTaxonomy[],
  rawProjects: readonly RawAtlasProject[],
): TechStackAtlasData {
  const publishedProjects = rawProjects.filter(
    (project) => project.publicationStatus === PublicationStatus.PUBLISHED,
  );
  const publishedProjectsCount = publishedProjects.length;

  const taxonomyMap = new Map<
    string,
    {
      id: string;
      name: string;
      slug: string;
      category: TechStackCategory;
      iconKey: string | null;
      projects: AtlasProjectSummary[];
      domains: Set<string>;
      cohorts: Set<number>;
    }
  >();

  for (const tax of rawTaxonomies) {
    if (!isAllowedTechStackCategory(tax.category)) continue;
    taxonomyMap.set(tax.id, {
      id: tax.id,
      name: tax.name,
      slug: tax.slug,
      category: tax.category,
      iconKey: tax.iconKey,
      projects: [],
      domains: new Set<string>(),
      cohorts: new Set<number>(),
    });
  }

  let projectsWithStackCount = 0;
  const cohortMap = new Map<
    number,
    {
      projectCount: number;
      techCounts: Map<
        string,
        { slug: string; name: string; category: TechStackCategory; count: number }
      >;
    }
  >();
  const pairMap = new Map<string, AtlasTechPair>();
  const allCohorts = new Set<number>();

  for (const project of publishedProjects) {
    allCohorts.add(project.angkatan);
    const publishedAt = (project.reviewedAt ?? project.createdAt).toISOString();
    const summary: AtlasProjectSummary = {
      id: project.id,
      slug: project.slug,
      title: project.title,
      tagline: project.tagline,
      angkatan: project.angkatan,
      projectType: project.projectType,
      studyLevel: project.studyLevel,
      domain: project.domain,
      academicTermLabel: project.academicTerm.label,
      members: project.members.map((member) => member.user.name),
      publishedAt,
      totalVotesCached: project.totalVotesCached,
    };

    const projectTechs = project.taxonomies
      .map((link) => link.taxonomy)
      .filter((tax): tax is RawAtlasTaxonomy & { category: TechStackCategory } =>
        isAllowedTechStackCategory(tax.category),
      );

    const uniqueProjectTechs = Array.from(
      new Map(projectTechs.map((tax) => [tax.id, tax])).values(),
    );

    if (uniqueProjectTechs.length > 0) {
      projectsWithStackCount += 1;
    }

    const cohortEntry = cohortMap.get(project.angkatan) ?? {
      projectCount: 0,
      techCounts: new Map(),
    };
    cohortEntry.projectCount += 1;

    for (const tax of uniqueProjectTechs) {
      let bucket = taxonomyMap.get(tax.id);
      if (!bucket) {
        bucket = {
          id: tax.id,
          name: tax.name,
          slug: tax.slug,
          category: tax.category,
          iconKey: tax.iconKey,
          projects: [],
          domains: new Set<string>(),
          cohorts: new Set<number>(),
        };
        taxonomyMap.set(tax.id, bucket);
      }

      bucket.projects.push(summary);
      bucket.cohorts.add(project.angkatan);
      if (project.domain) {
        bucket.domains.add(project.domain);
      }

      const cohortTech = cohortEntry.techCounts.get(tax.id) ?? {
        slug: tax.slug,
        name: tax.name,
        category: tax.category,
        count: 0,
      };
      cohortTech.count += 1;
      cohortEntry.techCounts.set(tax.id, cohortTech);
    }

    cohortMap.set(project.angkatan, cohortEntry);

    for (let i = 0; i < uniqueProjectTechs.length; i += 1) {
      for (let j = i + 1; j < uniqueProjectTechs.length; j += 1) {
        const first = uniqueProjectTechs[i];
        const second = uniqueProjectTechs[j];
        const [left, right] =
          first.slug.localeCompare(second.slug, "en") <= 0
            ? [first, second]
            : [second, first];
        const pairKey = `${left.id}::${right.id}`;
        const existingPair = pairMap.get(pairKey) ?? {
          left: {
            slug: left.slug,
            name: left.name,
            category: left.category,
          },
          right: {
            slug: right.slug,
            name: right.name,
            category: right.category,
          },
          projectCount: 0,
        };
        existingPair.projectCount += 1;
        pairMap.set(pairKey, existingPair);
      }
    }
  }

  const technologies: AtlasTechnologyItem[] = Array.from(taxonomyMap.values())
    .map((entry) => {
      const sortedProjectsDesc = [...entry.projects].sort(
        (left, right) =>
          new Date(right.publishedAt).getTime() -
          new Date(left.publishedAt).getTime(),
      );
      const earliestProject =
        sortedProjectsDesc[sortedProjectsDesc.length - 1] ?? null;
      const projectCount = sortedProjectsDesc.length;
      const adoptionRate =
        publishedProjectsCount > 0
          ? Math.round((projectCount / publishedProjectsCount) * 100)
          : 0;

      return {
        id: entry.id,
        name: entry.name,
        slug: entry.slug,
        category: entry.category,
        iconKey: entry.iconKey,
        projectCount,
        adoptionRate,
        cohorts: [...entry.cohorts].sort((a, b) => b - a),
        domains: [...entry.domains].sort((a, b) => a.localeCompare(b, "id")),
        pioneerProject: earliestProject
          ? {
              slug: earliestProject.slug,
              title: earliestProject.title,
              angkatan: earliestProject.angkatan,
              academicTermLabel: earliestProject.academicTermLabel,
            }
          : null,
        projects: sortedProjectsDesc,
      };
    })
    .sort((left, right) => {
      if (right.projectCount !== left.projectCount) {
        return right.projectCount - left.projectCount;
      }
      const orderDiff =
        TECH_STACK_CATEGORY_META[left.category].order -
        TECH_STACK_CATEGORY_META[right.category].order;
      return orderDiff !== 0
        ? orderDiff
        : left.name.localeCompare(right.name, "id");
    });

  const usedTechnologies = technologies.filter((item) => item.projectCount > 0);
  const topTech = usedTechnologies[0] ?? null;

  const categoryBreakdowns: AtlasCategoryBreakdown[] = TECH_STACK_CATEGORIES.map(
    (category) => {
      const meta = TECH_STACK_CATEGORY_META[category];
      const items = technologies.filter((item) => item.category === category);
      return {
        category,
        label: meta.label,
        shortLabel: meta.shortLabel,
        description: meta.description,
        usedCount: items.filter((item) => item.projectCount > 0).length,
        totalCount: items.length,
        totalUsages: items.reduce((sum, item) => sum + item.projectCount, 0),
      };
    },
  );

  const cohortTrends: AtlasCohortTrend[] = Array.from(cohortMap.entries())
    .sort((left, right) => right[0] - left[0])
    .map(([angkatan, entry]) => ({
      angkatan,
      projectCount: entry.projectCount,
      topTechnologies: Array.from(entry.techCounts.values())
        .sort((left, right) =>
          right.count !== left.count
            ? right.count - left.count
            : left.name.localeCompare(right.name, "id"),
        )
        .slice(0, 5),
    }));

  const topPairs = Array.from(pairMap.values())
    .sort((left, right) => right.projectCount - left.projectCount)
    .slice(0, 8);

  return {
    summary: {
      publishedProjectsCount,
      projectsWithStackCount,
      usedTechnologiesCount: usedTechnologies.length,
      totalCatalogTechnologiesCount: technologies.length,
      cohortsCount: allCohorts.size,
      topTechnology: topTech
        ? {
            slug: topTech.slug,
            name: topTech.name,
            category: topTech.category,
            projectCount: topTech.projectCount,
            adoptionRate: topTech.adoptionRate,
          }
        : null,
    },
    technologies,
    categoryBreakdowns,
    cohortTrends,
    topPairs,
  };
}

import type { ProjectType } from "@prisma/client";
import {
  TECH_STACK_CATEGORY_META,
  isAllowedTechStackCategory,
  type TechStackOption,
} from "@/lib/projects/shared/tech-stack";
import type { PublicProject } from "@/lib/public-projects/project/types";

export type GallerySortOrder = "newest" | "oldest" | "title";

export type GalleryFilters = {
  search: string;
  projectType: ProjectType | "ALL";
  cohort: string;
  techSlug: string | "ALL";
  sortOrder: GallerySortOrder;
  onlyWithVerifiedAchievements?: boolean;
};

export function extractUsedTechStackOptions(
  projects: readonly PublicProject[],
): TechStackOption[] {
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  const collected: TechStackOption[] = [];

  for (const project of projects) {
    for (const tech of project.techStack) {
      if (!isAllowedTechStackCategory(tech.category)) continue;
      const normalizedSlug = tech.slug.trim().toLowerCase();
      if (!normalizedSlug || seenIds.has(tech.id) || seenSlugs.has(normalizedSlug)) {
        continue;
      }

      seenIds.add(tech.id);
      seenSlugs.add(normalizedSlug);
      collected.push({
        ...tech,
        slug: normalizedSlug,
      });
    }
  }

  return collected.sort((left, right) => {
    const orderDiff =
      TECH_STACK_CATEGORY_META[left.category].order -
      TECH_STACK_CATEGORY_META[right.category].order;
    return orderDiff !== 0
      ? orderDiff
      : left.name.localeCompare(right.name, "id");
  });
}

export function resolveSelectedTechSlug(
  rawSlug: string | null | undefined,
  availableOptions: readonly TechStackOption[],
): string | "ALL" {
  if (!rawSlug) return "ALL";
  const normalized = rawSlug.trim().toLowerCase();
  if (!normalized) return "ALL";

  const match = availableOptions.find(
    (option) => option.slug.toLowerCase() === normalized,
  );
  return match ? match.slug : "ALL";
}

export function filterAndSortGalleryProjects(
  projects: readonly PublicProject[],
  filters: GalleryFilters,
): PublicProject[] {
  const query = filters.search.trim().toLocaleLowerCase("id-ID");

  const filtered = projects.filter((project) => {
    if (
      filters.projectType !== "ALL" &&
      project.projectType !== filters.projectType
    ) {
      return false;
    }
    if (
      filters.cohort !== "ALL" &&
      String(project.angkatan) !== filters.cohort
    ) {
      return false;
    }
    if (
      filters.techSlug !== "ALL" &&
      !project.techStack.some(
        (tech) => tech.slug.toLowerCase() === filters.techSlug.toLowerCase(),
      )
    ) {
      return false;
    }
    if (
      filters.onlyWithVerifiedAchievements &&
      !(project.achievements?.length ?? 0)
    ) {
      return false;
    }
    if (!query) return true;

    const searchableText = [
      project.title,
      project.tagline,
      project.description,
      project.domain,
      project.courseName,
      ...project.supervisors,
      project.academicTermLabel,
      ...project.members,
      ...project.techStack.map((item) => item.name),
      ...(project.achievements ?? []).flatMap((achievement) => [
        achievement.title,
        achievement.organizer,
        achievement.placementLabel,
      ]),
    ]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase("id-ID");

    return searchableText.includes(query);
  });

  return filtered.sort((left, right) => {
    if (filters.sortOrder === "title") {
      return left.title.localeCompare(right.title, "id");
    }

    const leftDate = new Date(left.publishedAt).getTime();
    const rightDate = new Date(right.publishedAt).getTime();
    return filters.sortOrder === "newest"
      ? rightDate - leftDate
      : leftDate - rightDate;
  });
}

export function buildCatalogUrlWithTech(
  pathname: string,
  currentSearch: string | URLSearchParams,
  techSlug: string | "ALL",
): string {
  const params = new URLSearchParams(
    typeof currentSearch === "string"
      ? currentSearch
      : currentSearch.toString(),
  );

  if (techSlug === "ALL" || !techSlug.trim()) {
    params.delete("tech");
  } else {
    params.set("tech", techSlug.trim().toLowerCase());
  }

  const queryString = params.toString();
  return queryString ? `${pathname}?${queryString}` : pathname;
}

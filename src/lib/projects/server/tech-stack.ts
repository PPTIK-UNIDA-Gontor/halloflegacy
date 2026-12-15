import "server-only";

import { randomUUID } from "node:crypto";
import type { Prisma, TaxonomyCategory } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import {
  CURATED_TECH_STACK_TAXONOMIES,
  MAX_PROJECT_TECH_STACK,
  TECH_STACK_CATEGORIES,
  TECH_STACK_CATEGORY_META,
  createTaxonomySlug,
  isAllowedTechStackCategory,
  type CustomTechStackInput,
  type TechStackCategory,
  type TechStackOption,
} from "@/lib/projects/shared/tech-stack";
import { validateTechStackTaxonomySelection } from "@/lib/projects/validation";

const CATEGORY_SLUG_SUFFIX: Record<TechStackCategory, string> = {
  TECH_LANGUAGE: "lang",
  TECH_FRAMEWORK: "fw",
  TECH_DATABASE: "db",
  TECH_INFRA_TOOLS: "infra",
};

export const projectTechStackSelect = {
  where: {
    taxonomy: {
      category: { in: [...TECH_STACK_CATEGORIES] as TaxonomyCategory[] },
    },
  },
  select: {
    taxonomy: {
      select: {
        id: true,
        category: true,
        name: true,
        slug: true,
        iconKey: true,
      },
    },
  },
} satisfies Prisma.Project$taxonomiesArgs;

export function mapProjectTechStack(
  rows: ReadonlyArray<{
    taxonomy: {
      id: string;
      category: TaxonomyCategory;
      name: string;
      slug: string;
      iconKey: string | null;
    };
  }>,
): TechStackOption[] {
  return rows
    .flatMap(({ taxonomy }) => {
      if (!isAllowedTechStackCategory(taxonomy.category)) {
        return [];
      }
      return [
        {
          id: taxonomy.id,
          category: taxonomy.category,
          name: taxonomy.name,
          slug: taxonomy.slug,
          iconKey: taxonomy.iconKey,
        },
      ];
    })
    .sort((left, right) => {
      const orderDiff =
        TECH_STACK_CATEGORY_META[left.category].order -
        TECH_STACK_CATEGORY_META[right.category].order;
      return orderDiff !== 0
        ? orderDiff
        : left.name.localeCompare(right.name, "id");
    });
}

export async function getCuratedTechStackOptions(): Promise<TechStackOption[]> {
  const existingCount = await prisma.taxonomy.count({
    where: {
      category: { in: [...TECH_STACK_CATEGORIES] as TaxonomyCategory[] },
    },
  });

  if (existingCount === 0) {
    await prisma.taxonomy.createMany({
      data: CURATED_TECH_STACK_TAXONOMIES.map((item) => ({
        category: item.category,
        name: item.name,
        slug: item.slug,
        iconKey: item.iconKey,
      })),
      skipDuplicates: true,
    });
  }

  const rows = await prisma.taxonomy.findMany({
    where: {
      category: { in: [...TECH_STACK_CATEGORIES] as TaxonomyCategory[] },
    },
    orderBy: [{ name: "asc" }],
    select: {
      id: true,
      category: true,
      name: true,
      slug: true,
      iconKey: true,
    },
  });

  return rows
    .filter((row): row is TechStackOption & { category: TechStackCategory } =>
      isAllowedTechStackCategory(row.category),
    )
    .sort((left, right) => {
      const orderDiff =
        TECH_STACK_CATEGORY_META[left.category].order -
        TECH_STACK_CATEGORY_META[right.category].order;
      return orderDiff !== 0
        ? orderDiff
        : left.name.localeCompare(right.name, "id");
    });
}

async function allocateUniqueTaxonomySlug(
  tx: Prisma.TransactionClient,
  name: string,
  category: TechStackCategory,
): Promise<string> {
  const baseSlug = createTaxonomySlug(name) || "tech";
  const candidates = [
    baseSlug,
    `${baseSlug}-${CATEGORY_SLUG_SUFFIX[category]}`,
  ];

  for (const candidate of candidates) {
    const existing = await tx.taxonomy.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing) {
      return candidate;
    }
  }

  return `${baseSlug}-${CATEGORY_SLUG_SUFFIX[category]}-${randomUUID().slice(0, 6)}`;
}

export async function resolveTechStackTaxonomies(
  tx: Prisma.TransactionClient,
  requestedIds: readonly string[],
  customItems: readonly CustomTechStackInput[] = [],
) {
  let validatedIds: string[] = [];

  if (requestedIds.length > 0) {
    const found = await tx.taxonomy.findMany({
      where: { id: { in: [...requestedIds] } },
      select: { id: true, category: true },
    });

    const validation = validateTechStackTaxonomySelection(requestedIds, found);
    if (!validation.ok) {
      return validation;
    }
    validatedIds = validation.ids;
  }

  const resolvedCustomIds: string[] = [];
  for (const item of customItems) {
    const existing = await tx.taxonomy.findFirst({
      where: {
        category: item.category,
        name: { equals: item.name, mode: "insensitive" },
      },
      select: { id: true },
    });

    if (existing) {
      resolvedCustomIds.push(existing.id);
      continue;
    }

    const slug = await allocateUniqueTaxonomySlug(tx, item.name, item.category);
    const created = await tx.taxonomy.create({
      data: {
        category: item.category,
        name: item.name,
        slug,
        iconKey: null,
      },
      select: { id: true },
    });
    resolvedCustomIds.push(created.id);
  }

  const combinedIds = [...new Set([...validatedIds, ...resolvedCustomIds])];
  if (combinedIds.length > MAX_PROJECT_TECH_STACK) {
    return {
      ok: false as const,
      message: `Maksimal ${MAX_PROJECT_TECH_STACK} tech stack untuk satu proyek.`,
    };
  }

  return { ok: true as const, ids: combinedIds };
}

export async function syncProjectTechStack(
  tx: Prisma.TransactionClient,
  projectId: string,
  taxonomyIds: readonly string[],
) {
  await tx.projectTaxonomy.deleteMany({
    where: {
      projectId,
      taxonomy: {
        category: { in: [...TECH_STACK_CATEGORIES] as TaxonomyCategory[] },
      },
      ...(taxonomyIds.length > 0 ? { taxonomyId: { notIn: [...taxonomyIds] } } : {}),
    },
  });

  if (taxonomyIds.length > 0) {
    await tx.projectTaxonomy.createMany({
      data: taxonomyIds.map((taxonomyId) => ({
        projectId,
        taxonomyId,
      })),
      skipDuplicates: true,
    });
  }
}

export function haveSameIdSet(
  left: readonly string[],
  right: readonly string[],
): boolean {
  if (left.length !== right.length) return false;
  const leftSorted = [...left].sort();
  const rightSorted = [...right].sort();
  return leftSorted.every((value, index) => value === rightSorted[index]);
}

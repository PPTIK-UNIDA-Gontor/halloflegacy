import type { TaxonomyCategory } from "@prisma/client";

export const TECH_STACK_CATEGORIES = [
  "TECH_LANGUAGE",
  "TECH_FRAMEWORK",
  "TECH_DATABASE",
  "TECH_INFRA_TOOLS",
] as const satisfies readonly TaxonomyCategory[];

export type TechStackCategory = (typeof TECH_STACK_CATEGORIES)[number];

export const MAX_PROJECT_TECH_STACK = 24;
export const MAX_CUSTOM_TECH_STACK_NAME_LENGTH = 50;

export type CustomTechStackInput = {
  category: TechStackCategory;
  name: string;
};

export function createTaxonomySlug(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\+/g, "-plus")
    .replace(/#/g, "-sharp")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export const TECH_STACK_CATEGORY_META: Record<
  TechStackCategory,
  {
    label: string;
    shortLabel: string;
    order: number;
    description: string;
  }
> = {
  TECH_LANGUAGE: {
    label: "Bahasa Pemrograman",
    shortLabel: "Bahasa",
    order: 1,
    description: "Bahasa utama yang digunakan dalam pengembangan proyek.",
  },
  TECH_FRAMEWORK: {
    label: "Framework & Library",
    shortLabel: "Framework",
    order: 2,
    description: "Framework web, mobile, backend, AI, atau UI.",
  },
  TECH_DATABASE: {
    label: "Database & Storage",
    shortLabel: "Database",
    order: 3,
    description: "Sistem basis data relasional, dokumen, atau cache.",
  },
  TECH_INFRA_TOOLS: {
    label: "Tools & Infrastruktur",
    shortLabel: "Infrastruktur",
    order: 4,
    description: "Kontainerisasi, CI/CD, cloud, web server, atau platform deploy.",
  },
};

export type TechStackOption = {
  id: string;
  category: TechStackCategory;
  name: string;
  slug: string;
  iconKey: string | null;
};

export type CuratedTechStackSeed = {
  category: TechStackCategory;
  name: string;
  slug: string;
  iconKey: string | null;
};

export const CURATED_TECH_STACK_TAXONOMIES: readonly CuratedTechStackSeed[] = [
  // Bahasa Pemrograman
  { category: "TECH_LANGUAGE", name: "TypeScript", slug: "typescript", iconKey: "typescript" },
  { category: "TECH_LANGUAGE", name: "JavaScript", slug: "javascript", iconKey: "javascript" },
  { category: "TECH_LANGUAGE", name: "Python", slug: "python", iconKey: "python" },
  { category: "TECH_LANGUAGE", name: "Go", slug: "go", iconKey: "go" },
  { category: "TECH_LANGUAGE", name: "Rust", slug: "rust", iconKey: "rust" },
  { category: "TECH_LANGUAGE", name: "Java", slug: "java", iconKey: "java" },
  { category: "TECH_LANGUAGE", name: "PHP", slug: "php", iconKey: "php" },
  { category: "TECH_LANGUAGE", name: "C++", slug: "cpp", iconKey: "cplusplus" },
  { category: "TECH_LANGUAGE", name: "C#", slug: "csharp", iconKey: "csharp" },
  { category: "TECH_LANGUAGE", name: "Kotlin", slug: "kotlin", iconKey: "kotlin" },
  { category: "TECH_LANGUAGE", name: "Dart", slug: "dart", iconKey: "dart" },
  { category: "TECH_LANGUAGE", name: "SQL", slug: "sql", iconKey: "sql" },

  // Framework & Library
  { category: "TECH_FRAMEWORK", name: "Next.js", slug: "nextjs", iconKey: "nextjs" },
  { category: "TECH_FRAMEWORK", name: "React", slug: "react", iconKey: "react" },
  { category: "TECH_FRAMEWORK", name: "Vue.js", slug: "vuejs", iconKey: "vuejs" },
  { category: "TECH_FRAMEWORK", name: "Laravel", slug: "laravel", iconKey: "laravel" },
  { category: "TECH_FRAMEWORK", name: "Express.js", slug: "expressjs", iconKey: "express" },
  { category: "TECH_FRAMEWORK", name: "NestJS", slug: "nestjs", iconKey: "nestjs" },
  { category: "TECH_FRAMEWORK", name: "FastAPI", slug: "fastapi", iconKey: "fastapi" },
  { category: "TECH_FRAMEWORK", name: "Django", slug: "django", iconKey: "django" },
  { category: "TECH_FRAMEWORK", name: "Spring Boot", slug: "spring-boot", iconKey: "spring" },
  { category: "TECH_FRAMEWORK", name: "Flutter", slug: "flutter", iconKey: "flutter" },
  { category: "TECH_FRAMEWORK", name: "Tailwind CSS", slug: "tailwind-css", iconKey: "tailwindcss" },

  // Database & Storage
  { category: "TECH_DATABASE", name: "PostgreSQL", slug: "postgresql", iconKey: "postgresql" },
  { category: "TECH_DATABASE", name: "MySQL", slug: "mysql", iconKey: "mysql" },
  { category: "TECH_DATABASE", name: "MariaDB", slug: "mariadb", iconKey: "mariadb" },
  { category: "TECH_DATABASE", name: "MongoDB", slug: "mongodb", iconKey: "mongodb" },
  { category: "TECH_DATABASE", name: "Redis", slug: "redis", iconKey: "redis" },
  { category: "TECH_DATABASE", name: "SQLite", slug: "sqlite", iconKey: "sqlite" },
  { category: "TECH_DATABASE", name: "Supabase", slug: "supabase", iconKey: "supabase" },
  { category: "TECH_DATABASE", name: "Firebase", slug: "firebase", iconKey: "firebase" },

  // Tools & Infrastruktur
  { category: "TECH_INFRA_TOOLS", name: "Docker", slug: "docker", iconKey: "docker" },
  { category: "TECH_INFRA_TOOLS", name: "Kubernetes", slug: "kubernetes", iconKey: "kubernetes" },
  { category: "TECH_INFRA_TOOLS", name: "GitHub Actions", slug: "github-actions", iconKey: "githubactions" },
  { category: "TECH_INFRA_TOOLS", name: "Nginx", slug: "nginx", iconKey: "nginx" },
  { category: "TECH_INFRA_TOOLS", name: "Linux", slug: "linux", iconKey: "linux" },
  { category: "TECH_INFRA_TOOLS", name: "Vercel", slug: "vercel", iconKey: "vercel" },
  { category: "TECH_INFRA_TOOLS", name: "Cloudflare", slug: "cloudflare", iconKey: "cloudflare" },
  { category: "TECH_INFRA_TOOLS", name: "AWS", slug: "aws", iconKey: "aws" },
  { category: "TECH_INFRA_TOOLS", name: "Google Cloud", slug: "google-cloud", iconKey: "gcp" },
];

export function isAllowedTechStackCategory(
  value: unknown,
): value is TechStackCategory {
  return TECH_STACK_CATEGORIES.some((category) => category === value);
}

export function groupTechStackByCategory<T extends { category: TechStackCategory }>(
  items: readonly T[],
): Array<{
  category: TechStackCategory;
  label: string;
  shortLabel: string;
  description: string;
  items: T[];
}> {
  return TECH_STACK_CATEGORIES.map((category) => ({
    category,
    label: TECH_STACK_CATEGORY_META[category].label,
    shortLabel: TECH_STACK_CATEGORY_META[category].shortLabel,
    description: TECH_STACK_CATEGORY_META[category].description,
    items: items.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0);
}

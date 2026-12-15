import type { TechStackOption } from "@/lib/projects/shared/tech-stack";
import type { PublicProject } from "@/lib/public-projects/project/types";
import type { TechStackAtlasData } from "@/lib/public-projects/tech-stack-atlas/mapper";

export type ItPillarId = "cloud-security" | "ai-hpc";

export type ItPillarSpec = {
  id: ItPillarId;
  code: string;
  title: string;
  subtitle: string;
  summary: string;
  principles: Array<{
    title: string;
    detail: string;
  }>;
  focusKeywords: readonly string[];
  featuredTechSlugs: readonly string[];
};

export type ItPillarWithLiveData = ItPillarSpec & {
  technologies: Array<{
    name: string;
    slug: string;
    projectCount: number;
  }>;
  relatedProjects: PublicProject[];
};

export type PilarItOverviewData = {
  stats: {
    publishedProjects: number;
    cohorts: number;
    usedTechnologies: number;
    projectTypes: number;
  };
  pillars: ItPillarWithLiveData[];
};

export const IT_PILLAR_SPECS: readonly ItPillarSpec[] = [
  {
    id: "cloud-security",
    code: "PILAR 01",
    title: "Infrastruktur Cloud & Keamanan Siber",
    subtitle: "Cloud Sovereign · Zero Trust · DevSecOps",
    summary:
      "Fondasi arsitektur untuk memastikan setiap sistem yang dibangun mahasiswa berjalan andal, terisolasi aman, memiliki kontrol akses berbasis peran, serta patuh terhadap klasifikasi kerahasiaan kode.",
    principles: [
      {
        title: "Zero-Trust Identity & RBAC",
        detail:
          "Setiap sesi, aksi kurasi, dan endpoint API diverifikasi ulang di server dengan pemisahan peran STUDENT, LECTURER, MODERATOR, dan ADMIN.",
      },
      {
        title: "Klasifikasi Akses Repositori",
        detail:
          "Proyek berstatus PRIVATE, INTERNAL_RESTRICTED, dan UNAVAILABLE otomatis menahan URL repositori, demo, dan diagram agar aset sensitif tidak bocor.",
      },
      {
        title: "Kontainerisasi & Automasi Rilis",
        detail:
          "Pemanfaatan Docker, Kubernetes, Linux, Nginx, serta pipeline CI/CD untuk lingkungan uji dan deployment yang konsisten lintas angkatan.",
      },
      {
        title: "Jejak Audit & Integritas Data",
        detail:
          "Setiap perubahan status publikasi, koreksi metadata, hingga validasi badge terekam secara transparan pada histori aktivitas proyek.",
      },
    ],
    focusKeywords: [
      "cloud",
      "keamanan",
      "security",
      "cyber",
      "siber",
      "zero trust",
      "devops",
      "docker",
      "kubernetes",
      "nginx",
      "linux",
      "jaringan",
      "network",
      "infrastruktur",
      "auth",
      "iot",
    ],
    featuredTechSlugs: [
      "docker",
      "kubernetes",
      "nginx",
      "linux",
      "github-actions",
      "cloudflare",
      "aws",
      "postgresql",
    ],
  },
  {
    id: "ai-hpc",
    code: "PILAR 02",
    title: "AI & Komputasi Berkinerja Tinggi",
    subtitle: "AI Inference · Data Pipeline · Enterprise Engineering",
    summary:
      "Pengembangan sistem cerdas, pemrosesan data terstruktur maupun tidak terstruktur, serta rekayasa perangkat lunak modern berlatensi rendah untuk menjawab kebutuhan riset dan industri nyata.",
    principles: [
      {
        title: "AI Inference & Analitik Terukur",
        detail:
          "Mendorong penerapan computer vision, NLP, sistem rekomendasi, dan pipeline pembelajaran mesin dengan metrik evaluasi yang dapat dipertanggungjawabkan.",
      },
      {
        title: "Rekayasa Backend & Concurrency",
        detail:
          "Pemilihan bahasa dan runtime berkinerja tinggi seperti Go, Rust, Python, TypeScript, serta caching Redis untuk menjaga responsivitas layanan.",
      },
      {
        title: "Arsitektur Aplikasi Modern",
        detail:
          "Integrasi antarmuka interaktif berbasis Next.js, React, Flutter, dan layanan API terstruktur yang siap diuji maupun dipakai langsung pengguna.",
      },
      {
        title: "Reprodusibilitas & Lineage Riset",
        detail:
          "Dokumentasi arsitektur, skema basis data, dan keterkaitan antar proyek lintas angkatan agar riset lanjutan dapat dibangun di atas fondasi yang jelas.",
      },
    ],
    focusKeywords: [
      "ai",
      "machine learning",
      "deep learning",
      "computer vision",
      "nlp",
      "data",
      "inference",
      "komputasi",
      "neural",
      "analytics",
      "analitik",
      "rekomendasi",
      "riset",
      "python",
      "fastapi",
      "go",
      "rust",
    ],
    featuredTechSlugs: [
      "python",
      "typescript",
      "go",
      "rust",
      "nextjs",
      "fastapi",
      "postgresql",
      "redis",
    ],
  },
];

function matchesKeywordBoundary(haystack: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i");
  return pattern.test(haystack);
}

function matchesPillar(project: PublicProject, spec: ItPillarSpec): boolean {
  const techSlugSet = new Set(project.techStack.map((item) => item.slug));
  if (spec.featuredTechSlugs.some((slug) => techSlugSet.has(slug))) {
    return true;
  }

  const haystack = [
    project.title,
    project.tagline,
    project.description,
    project.domain,
    project.courseName,
    ...project.techStack.map((item: TechStackOption) => item.name),
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("id-ID");

  return spec.focusKeywords.some((keyword) =>
    matchesKeywordBoundary(haystack, keyword),
  );
}

export function mapPilarItOverview(
  atlas: TechStackAtlasData,
  publishedProjects: readonly PublicProject[],
  projectTypesCount: number,
): PilarItOverviewData {
  const techBySlug = new Map(
    atlas.technologies.map((item) => [item.slug, item]),
  );

  const pillars: ItPillarWithLiveData[] = IT_PILLAR_SPECS.map((spec) => {
    const technologies = spec.featuredTechSlugs.flatMap((slug) => {
      const found = techBySlug.get(slug);
      return found
        ? [
            {
              name: found.name,
              slug: found.slug,
              projectCount: found.projectCount,
            },
          ]
        : [];
    });

    const relatedProjects = publishedProjects
      .filter((project) => matchesPillar(project, spec))
      .slice(0, 3);

    return {
      ...spec,
      technologies,
      relatedProjects,
    };
  });

  return {
    stats: {
      publishedProjects: atlas.summary.publishedProjectsCount,
      cohorts: atlas.summary.cohortsCount,
      usedTechnologies: atlas.summary.usedTechnologiesCount,
      projectTypes: projectTypesCount,
    },
    pillars,
  };
}

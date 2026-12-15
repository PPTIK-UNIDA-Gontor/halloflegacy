"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  ArrowUpRight,
  Award,
  Blocks,
  BookOpen,
  BriefcaseBusiness,
  ChevronDown,
  Code2,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Heart,
  Layers,
  Search,
  Sparkles,
  Trophy,
  X,
  type LucideIcon,
} from "lucide-react";
import type { ProjectType } from "@prisma/client";
import {
  PROJECT_ACHIEVEMENT_LEVEL_LABELS,
  getPrimaryProjectAchievement,
} from "@/lib/projects/shared/achievements";
import { groupTechStackByCategory } from "@/lib/projects/shared/tech-stack";
import {
  PROJECT_TYPE_LABELS,
  REPO_ACCESS_LABELS,
  STUDY_LEVEL_LABELS,
} from "@/lib/public-projects/project/constants";
import {
  buildCatalogUrlWithTech,
  extractUsedTechStackOptions,
  filterAndSortGalleryProjects,
  resolveSelectedTechSlug,
  type GallerySortOrder,
} from "@/lib/public-projects/gallery/filters";
import type {
  PublicProject,
  PublicProjectGalleryData,
} from "@/lib/public-projects/project/types";
import { ALL_AWARD_META } from "@/lib/projects/shared/awards";
import { ProjectAchievementRosetteBadge } from "@/app/hall-of-legacy/[slug]/components/ProjectAchievementRosetteBadge";

const PROJECT_TYPES: Record<
  ProjectType,
  { label: string; Icon: LucideIcon; art: string }
> = {
  SKRIPSI_TA: {
    label: PROJECT_TYPE_LABELS.SKRIPSI_TA,
    Icon: GraduationCap,
    art: "from-[#f2783e]/70 via-[#792b26] to-[#191919]",
  },
  KP: {
    label: PROJECT_TYPE_LABELS.KP,
    Icon: BriefcaseBusiness,
    art: "from-[#d9ae4a]/70 via-[#67502a] to-[#191919]",
  },
  COURSEWORK: {
    label: PROJECT_TYPE_LABELS.COURSEWORK,
    Icon: BookOpen,
    art: "from-[#46a4aa]/70 via-[#23565d] to-[#191919]",
  },
  COMPETITION: {
    label: PROJECT_TYPE_LABELS.COMPETITION,
    Icon: Trophy,
    art: "from-[#cf5685]/70 via-[#6e2b51] to-[#191919]",
  },
  RESEARCH: {
    label: PROJECT_TYPE_LABELS.RESEARCH,
    Icon: FlaskConical,
    art: "from-[#9a78ce]/70 via-[#493968] to-[#191919]",
  },
  SIDE_PROJECT: {
    label: PROJECT_TYPE_LABELS.SIDE_PROJECT,
    Icon: Sparkles,
    art: "from-[#5e91d6]/70 via-[#2b456b] to-[#191919]",
  },
  OPEN_SOURCE: {
    label: PROJECT_TYPE_LABELS.OPEN_SOURCE,
    Icon: Code2,
    art: "from-[#68a875]/70 via-[#315b3b] to-[#191919]",
  },
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

function NominationChip({
  awards,
}: {
  awards: NonNullable<PublicProject["awards"]>;
}) {
  if (awards.length === 0) {
    return null;
  }

  const primary = awards[0];
  const primaryLabel = ALL_AWARD_META[primary.awardType].label;
  const extraCount = awards.length > 1 ? awards.length - 1 : 0;
  const fullList = awards
    .map((item) => ALL_AWARD_META[item.awardType].label)
    .join(" · ");

  return (
    <span
      className="inline-flex max-w-[13rem] min-w-0 items-center gap-1.5 border border-amber-300/40 bg-black/55 px-2.5 py-1 text-[9px] uppercase tracking-[0.1em] text-amber-100 backdrop-blur-xs sm:max-w-56"
      title={`Nominasi: ${fullList}`}
    >
      <Award aria-hidden="true" className="h-3 w-3 shrink-0" />
      <span className="truncate">Nominasi · {primaryLabel}</span>
      {extraCount > 0 && <span className="shrink-0">+{extraCount}</span>}
    </span>
  );
}

function ProjectCard({
  project,
}: {
  project: PublicProject & { ogImageUrl?: string | null };
}) {
  const [expanded, setExpanded] = useState(false);
  const [ogError, setOgError] = useState(false);
  const { Icon, label, art } = PROJECT_TYPES[project.projectType];
  const ogImage =
    !ogError && project.ogImageUrl?.trim() ? project.ogImageUrl.trim() : null;
  const awards = project.awards ?? [];
  const primaryAward = awards[0];
  const achievements = project.achievements ?? [];
  const primaryAchievement = getPrimaryProjectAchievement(achievements);

  return (
    <article className="group relative flex h-full flex-col border border-white/12 bg-[#191919] transition-colors hover:border-[#ee6436]/55">
      <ProjectAchievementRosetteBadge achievements={achievements} />

      {ogImage ? (
        <div className="relative h-52 w-full overflow-hidden bg-[#141414]">
          <Image
            alt={`Preview Open Graph ${project.title}`}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            fill
            onError={() => setOgError(true)}
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            src={ogImage}
            unoptimized
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#191919]/90 via-black/25 to-black/35"
          />
          <div className="relative z-10 flex h-full flex-col justify-between p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col items-start gap-2">
                <NominationChip awards={awards} />
                {project.totalVotesCached > 0 && !primaryAward && (
                  <span className="inline-flex items-center gap-1.5 border border-white/25 bg-black/35 px-2.5 py-1 text-[10px] text-white backdrop-blur-xs">
                    <Heart aria-hidden="true" className="h-3 w-3 fill-current" />
                    {project.totalVotesCached}
                  </span>
                )}
              </div>
            </div>
            <div className="relative z-10 flex items-end justify-between gap-3">
              <div>
                <span className="inline-flex border border-white/30 bg-black/35 px-2.5 py-1 text-[9px] tracking-[0.12em] text-white backdrop-blur-xs">
                  {label.toUpperCase()}
                </span>
                <p className="mt-3 font-[SCHABO,sans-serif] text-5xl leading-none text-white/90">
                  {project.angkatan}
                </p>
              </div>
              {project.totalVotesCached > 0 && primaryAward && (
                <span className="inline-flex items-center gap-1.5 border border-white/25 bg-black/35 px-2.5 py-1 text-[10px] text-white backdrop-blur-xs">
                  <Heart aria-hidden="true" className="h-3 w-3 fill-current" />
                  {project.totalVotesCached}
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`relative isolate flex h-52 flex-col justify-between overflow-hidden bg-linear-to-br ${art} p-5`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-50 [background-image:linear-gradient(to_right,rgba(242,238,218,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.12)_1px,transparent_1px)] [background-size:28px_28px]"
          />
          <Icon
            aria-hidden="true"
            className="absolute -bottom-5 -right-4 h-40 w-40 rotate-12 text-white/15 transition-transform duration-500 group-hover:rotate-0 group-hover:scale-110"
            strokeWidth={0.8}
          />
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col items-start gap-2">
              <NominationChip awards={awards} />
              {project.totalVotesCached > 0 && !primaryAward && (
                <span className="inline-flex items-center gap-1.5 border border-white/25 bg-black/20 px-2.5 py-1 text-[10px] text-white">
                  <Heart aria-hidden="true" className="h-3 w-3 fill-current" />
                  {project.totalVotesCached}
                </span>
              )}
            </div>
          </div>
          <div className="relative z-10 flex items-end justify-between gap-3">
            <div>
              <span className="inline-flex border border-white/30 bg-black/20 px-2.5 py-1 text-[9px] tracking-[0.12em] text-white">
                {label.toUpperCase()}
              </span>
              <p className="mt-3 font-[SCHABO,sans-serif] text-5xl leading-none text-white/90">
                {project.angkatan}
              </p>
            </div>
            {project.totalVotesCached > 0 && primaryAward && (
              <span className="inline-flex items-center gap-1.5 border border-white/25 bg-black/20 px-2.5 py-1 text-[10px] text-white">
                <Heart aria-hidden="true" className="h-3 w-3 fill-current" />
                {project.totalVotesCached}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] tracking-[0.11em] text-[#aaa79b]">
          <span>{project.academicTermLabel}</span>
          <span aria-hidden="true" className="text-[#ee6436]">
            /
          </span>
          <span>{STUDY_LEVEL_LABELS[project.studyLevel].toUpperCase()}</span>
        </div>

        <h2 className="mt-4 font-[SCHABO,sans-serif] text-3xl uppercase leading-[0.96] text-[#f2eeda] transition-colors group-hover:text-[#ff936d]">
          {project.title}
        </h2>
        {project.tagline && (
          <p className="mt-2 text-xs normal-case leading-5 text-[#c8c4b5]">
            {project.tagline}
          </p>
        )}

        {primaryAchievement && (
          <div
            className="mt-4 border border-amber-300/35 bg-amber-300/8 px-3 py-2.5"
            title={`${primaryAchievement.placementLabel} — ${primaryAchievement.title} (${primaryAchievement.organizer})`}
          >
            <p className="flex items-center justify-between gap-3 text-[10px] tracking-[0.11em] text-amber-200">
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <Trophy aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {primaryAchievement.placementLabel.toUpperCase()} ·{" "}
                  {PROJECT_ACHIEVEMENT_LEVEL_LABELS[
                    primaryAchievement.level
                  ].toUpperCase()}
                </span>
              </span>
              {achievements.length > 1 && (
                <span className="shrink-0 text-amber-200/80">
                  +{achievements.length - 1}
                </span>
              )}
            </p>
            <p className="mt-1 truncate text-[11px] normal-case text-[#d8d4c2]">
              {primaryAchievement.title} — {primaryAchievement.organizer}
            </p>
          </div>
        )}

        <p
          className={`mt-4 text-xs normal-case leading-6 text-[#aaa79b] ${
            expanded ? "" : "line-clamp-3"
          }`}
        >
          {project.description}
        </p>
        {project.description.length > 180 && (
          <button
            className="mt-2 w-fit text-[9px] tracking-[0.12em] text-[#e2a66f] hover:text-[#ffc492]"
            onClick={() => setExpanded((current) => !current)}
            type="button"
          >
            {expanded ? "RINGKAS" : "BACA SELENGKAPNYA"}
          </button>
        )}

        <dl className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 border-t border-white/10 pt-4 text-[10px] normal-case">
          <div>
            <dt className="text-[8px] uppercase tracking-[0.12em] text-[#77756d]">
              Domain
            </dt>
            <dd className="mt-1 text-[#d8d4c2]">{project.domain ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-[8px] uppercase tracking-[0.12em] text-[#77756d]">
              Angkatan
            </dt>
            <dd className="mt-1 text-[#d8d4c2]">{project.angkatan}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-[8px] uppercase tracking-[0.12em] text-[#77756d]">
              Kreator
            </dt>
            <dd className="mt-1 text-[#d8d4c2]">
              {project.members.length
                ? project.members.join(", ")
                : "Komunitas Hall of Legacy"}
            </dd>
          </div>
          {project.supervisors.length > 0 && (
            <div className="col-span-2">
              <dt className="text-[8px] uppercase tracking-[0.12em] text-[#77756d]">
                Dosen pembimbing
              </dt>
              <dd className="mt-1 text-[#d8d4c2]">
                {project.supervisors.join(", ")}
              </dd>
            </div>
          )}
        </dl>

        {project.techStack.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/10 pt-4">
            {project.techStack.slice(0, 4).map((tech) => (
              <span
                className="border border-white/12 bg-[#141414] px-2 py-0.5 text-[9px] normal-case text-[#c8c4b5]"
                key={tech.id}
              >
                {tech.name}
              </span>
            ))}
            {project.techStack.length > 4 && (
              <span className="border border-white/10 px-2 py-0.5 text-[9px] text-[#8c8a7f]">
                +{project.techStack.length - 4}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-white/10 pt-4">
          <span className="text-[8px] tracking-widest text-[#77756d]">
            DITERBITKAN {formatDate(project.publishedAt).toUpperCase()}
          </span>
          <div className="flex flex-wrap gap-3">
            {project.repoUrl && (
              <a
                className="inline-flex items-center gap-1.5 text-[9px] tracking-widest text-[#e2a66f] hover:text-white"
                href={project.repoUrl}
                rel="noreferrer"
                target="_blank"
              >
                REPO
                <ExternalLink aria-hidden="true" className="h-3 w-3" />
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                className="inline-flex items-center gap-1.5 text-[9px] tracking-widest text-[#e2a66f] hover:text-white"
                href={project.liveDemoUrl}
                rel="noreferrer"
                target="_blank"
              >
                LIVE DEMO
                <ExternalLink aria-hidden="true" className="h-3 w-3" />
              </a>
            )}
            {project.videoDemoUrl && (
              <a
                className="inline-flex items-center gap-1.5 text-[9px] tracking-widest text-[#e2a66f] hover:text-white"
                href={project.videoDemoUrl}
                rel="noreferrer"
                target="_blank"
              >
                VIDEO
                <ExternalLink aria-hidden="true" className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/8 pt-3.5">
          <p className="text-[8px] tracking-[0.11em] text-[#77756d]">
            {REPO_ACCESS_LABELS[project.repoAccess]}
            {project.licenseName ? ` · ${project.licenseName}` : ""}
          </p>
          <Link
            className="inline-flex shrink-0 items-center gap-1.5 border border-[#f2eeda]/20 px-3 py-1.5 text-[9px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:bg-[#ee6436] hover:text-[#141414]"
            href={`/hall-of-legacy/${encodeURIComponent(project.slug)}`}
          >
            LIHAT DETAIL
            <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function ProjectGallery({
  data,
}: {
  data: PublicProjectGalleryData;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState("");
  const [projectType, setProjectType] = useState<ProjectType | "ALL">("ALL");
  const [cohort, setCohort] = useState("ALL");
  const [sortOrder, setSortOrder] = useState<GallerySortOrder>("newest");
  const [onlyWithVerifiedAchievements, setOnlyWithVerifiedAchievements] =
    useState(false);
  const [showTechPanel, setShowTechPanel] = useState(
    () => searchParams.get("tech") !== null,
  );

  const cohorts = useMemo(
    () =>
      [...new Set(data.projects.map((project) => project.angkatan))].sort(
        (left, right) => right - left,
      ),
    [data.projects],
  );

  const availableTechOptions = useMemo(
    () => extractUsedTechStackOptions(data.projects),
    [data.projects],
  );

  const groupedTechOptions = useMemo(
    () => groupTechStackByCategory(availableTechOptions),
    [availableTechOptions],
  );

  const rawTechParam = searchParams.get("tech");
  const selectedTechSlug = useMemo(
    () => resolveSelectedTechSlug(rawTechParam, availableTechOptions),
    [availableTechOptions, rawTechParam],
  );

  const selectedTechName = useMemo(
    () =>
      availableTechOptions.find((tech) => tech.slug === selectedTechSlug)
        ?.name ?? null,
    [availableTechOptions, selectedTechSlug],
  );

  const visibleProjects = useMemo(
    () =>
      filterAndSortGalleryProjects(data.projects, {
        search,
        projectType,
        cohort,
        techSlug: selectedTechSlug,
        sortOrder,
        onlyWithVerifiedAchievements,
      }),
    [
      cohort,
      data.projects,
      onlyWithVerifiedAchievements,
      projectType,
      search,
      selectedTechSlug,
      sortOrder,
    ],
  );

  const hasFilters =
    search.length > 0 ||
    projectType !== "ALL" ||
    cohort !== "ALL" ||
    selectedTechSlug !== "ALL" ||
    sortOrder !== "newest" ||
    onlyWithVerifiedAchievements;

  function handleTechChange(nextSlug: string) {
    const nextUrl = buildCatalogUrlWithTech(pathname, searchParams, nextSlug);
    router.replace(nextUrl, { scroll: false });
  }

  function clearFilters() {
    setSearch("");
    setProjectType("ALL");
    setCohort("ALL");
    setSortOrder("newest");
    setOnlyWithVerifiedAchievements(false);
    if (rawTechParam !== null) {
      const nextUrl = buildCatalogUrlWithTech(pathname, searchParams, "ALL");
      router.replace(nextUrl, { scroll: false });
    }
  }

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-20 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div className="mx-auto max-w-7xl">
        <header className="border-b border-[#f2eeda]/15 pb-10 sm:pb-14">
          <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(16rem,0.7fr)] lg:items-start">
            <h1 className="font-[SCHABO,sans-serif] text-[clamp(4rem,11vw,9rem)] uppercase leading-[0.78] tracking-tight">
              Hall of
              <br />
              <span className="text-[#ee6436]">Legacy</span>
            </h1>
            <div className="flex w-full max-w-md flex-col gap-6 lg:justify-self-end">
              <Link
                className="inline-flex min-h-10 w-fit self-end items-center gap-2 border border-[#ee6436]/50 px-4 text-[9px] tracking-[0.12em] text-[#ff936d] transition-colors hover:bg-[#ee6436] hover:text-[#141414]"
                href="/inisiatif-proyek"
              >
                AJUKAN KARYA
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
              <p className="text-sm normal-case leading-7 text-[#b8b5a8]">
                Arsip hidup karya teknologi mahasiswa Teknik Informatika. Setiap
                proyek di sini telah melewati verifikasi dosen dan dipilih untuk
                menjadi bagian dari jejak inovasi.
              </p>
            </div>
          </div>
        </header>

        <section
          aria-label="Statistik proyek terbit"
          className="grid border-b border-[#f2eeda]/15 sm:grid-cols-3"
        >
          <div className="border-b border-[#f2eeda]/12 py-5 sm:border-r sm:border-b-0 sm:pr-6">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              PROYEK TERBIT
            </p>
            <p className="mt-2 font-[SCHABO,sans-serif] text-4xl">
              {String(data.stats.projects).padStart(2, "0")}
            </p>
          </div>
          <div className="border-b border-[#f2eeda]/12 py-5 sm:border-r sm:border-b-0 sm:px-6">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              ANGKATAN TERWAKILI
            </p>
            <p className="mt-2 font-[SCHABO,sans-serif] text-4xl">
              {String(data.stats.cohorts).padStart(2, "0")}
            </p>
          </div>
          <div className="py-5 sm:pl-6">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              JENIS KARYA
            </p>
            <p className="mt-2 font-[SCHABO,sans-serif] text-4xl">
              {String(data.stats.projectTypes).padStart(2, "0")}
            </p>
          </div>
        </section>

        <section aria-label="Filter proyek" className="py-8 sm:py-10">
          <div
            className={`grid gap-3 ${
              groupedTechOptions.length > 0
                ? "lg:grid-cols-[minmax(14rem,1.4fr)_repeat(4,minmax(8.5rem,0.65fr))]"
                : "lg:grid-cols-[minmax(16rem,1.5fr)_repeat(3,minmax(9rem,0.65fr))]"
            }`}
          >
            <label className="relative block">
              <span className="sr-only">Cari proyek</span>
              <Search
                aria-hidden="true"
                className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c8a7f]"
              />
              <input
                className="h-12 w-full border border-white/15 bg-[#1a1a1a] pl-11 pr-4 text-xs normal-case outline-none placeholder:text-[#77756d] focus:border-[#ee6436]"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari judul, domain, kreator..."
                type="search"
                value={search}
              />
            </label>
            <label>
              <span className="sr-only">Filter jenis karya</span>
              <select
                className="h-12 w-full border border-white/15 bg-[#1a1a1a] px-3 text-[10px] tracking-[0.08em] outline-none focus:border-[#ee6436]"
                onChange={(event) =>
                  setProjectType(event.target.value as ProjectType | "ALL")
                }
                value={projectType}
              >
                <option value="ALL">SEMUA JENIS</option>
                {Object.entries(PROJECT_TYPES).map(([value, option]) => (
                  <option key={value} value={value}>
                    {option.label.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Filter angkatan</span>
              <select
                className="h-12 w-full border border-white/15 bg-[#1a1a1a] px-3 text-[10px] tracking-[0.08em] outline-none focus:border-[#ee6436]"
                onChange={(event) => setCohort(event.target.value)}
                value={cohort}
              >
                <option value="ALL">SEMUA ANGKATAN</option>
                {cohorts.map((year) => (
                  <option key={year} value={year}>
                    ANGKATAN {year}
                  </option>
                ))}
              </select>
            </label>

            {groupedTechOptions.length > 0 && (
              <button
                aria-controls="tech-stack-filter-panel"
                aria-expanded={showTechPanel}
                className={`flex h-12 w-full cursor-pointer items-center justify-between gap-2 border px-3 text-[10px] tracking-[0.08em] transition-colors outline-none ${
                  selectedTechSlug !== "ALL" || showTechPanel
                    ? "border-[#ee6436] bg-[#ee6436]/12 text-[#ff9a77]"
                    : "border-white/15 bg-[#1a1a1a] text-[#f2eeda] hover:border-white/35"
                }`}
                onClick={() => setShowTechPanel((prev) => !prev)}
                type="button"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <Layers aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {selectedTechName
                      ? selectedTechName.toUpperCase()
                      : "TECH STACK"}
                  </span>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                    showTechPanel ? "rotate-180" : ""
                  }`}
                />
              </button>
            )}

            <label>
              <span className="sr-only">Urutkan proyek</span>
              <select
                className="h-12 w-full border border-white/15 bg-[#1a1a1a] px-3 text-[10px] tracking-[0.08em] outline-none focus:border-[#ee6436]"
                onChange={(event) =>
                  setSortOrder(event.target.value as GallerySortOrder)
                }
                value={sortOrder}
              >
                <option value="newest">TERBARU</option>
                <option value="oldest">TERLAMA</option>
                <option value="title">JUDUL A—Z</option>
              </select>
            </label>
          </div>

          <button
            aria-pressed={onlyWithVerifiedAchievements}
            className={`mt-3 inline-flex min-h-10 cursor-pointer items-center gap-2 border px-3.5 text-[10px] tracking-[0.12em] transition-colors ${
              onlyWithVerifiedAchievements
                ? "border-amber-300 bg-amber-300/15 text-amber-100"
                : "border-white/15 text-[#aaa79b] hover:border-amber-300/50 hover:text-amber-200"
            }`}
            onClick={() =>
              setOnlyWithVerifiedAchievements((current) => !current)
            }
            type="button"
          >
            <Trophy aria-hidden="true" className="h-3.5 w-3.5" />
            HANYA BERPRESTASI
          </button>

          {groupedTechOptions.length > 0 && showTechPanel && (
            <div
              aria-label="Filter tech stack per kategori"
              className="mt-4 border border-white/12 bg-[#181818] p-4"
              id="tech-stack-filter-panel"
              role="group"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
                  PILIH TECH STACK ({availableTechOptions.length})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    aria-pressed={selectedTechSlug === "ALL"}
                    className={`cursor-pointer border px-2.5 py-1 text-[9px] tracking-[0.1em] transition-colors ${
                      selectedTechSlug === "ALL"
                        ? "border-[#f2eeda] bg-[#f2eeda] text-[#141414]"
                        : "border-white/15 bg-[#141414] text-[#aaa79b] hover:border-white/35 hover:text-white"
                    }`}
                    onClick={() => handleTechChange("ALL")}
                    type="button"
                  >
                    SEMUA
                  </button>
                  <button
                    aria-label="Tutup filter tech stack"
                    className="cursor-pointer border border-white/15 bg-[#141414] p-1 text-[#aaa79b] transition-colors hover:border-white/35 hover:text-white"
                    onClick={() => setShowTechPanel(false)}
                    type="button"
                  >
                    <X aria-hidden="true" className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {groupedTechOptions.map((group) => (
                  <div
                    className="border border-white/8 bg-[#141414] p-3"
                    key={group.category}
                  >
                    <p className="mb-2 text-[9px] tracking-[0.12em] text-[#ee6436]">
                      {group.shortLabel.toUpperCase()}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((tech) => {
                        const active = selectedTechSlug === tech.slug;
                        return (
                          <button
                            aria-pressed={active}
                            className={`cursor-pointer border px-2.5 py-1 text-[11px] normal-case transition-colors ${
                              active
                                ? "border-[#ee6436] bg-[#ee6436]/20 text-[#ff9a77]"
                                : "border-white/12 bg-[#1a1a1a] text-[#c8c4b5] hover:border-white/35 hover:text-white"
                            }`}
                            key={tech.id}
                            onClick={() =>
                              handleTechChange(active ? "ALL" : tech.slug)
                            }
                            type="button"
                          >
                            {tech.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[9px] tracking-[0.12em] text-[#8c8a7f]">
            <p>
              MENAMPILKAN {visibleProjects.length} DARI {data.projects.length}{" "}
              PROYEK TERBIT
            </p>
            {hasFilters && (
              <button
                className="inline-flex items-center gap-1.5 text-[#e2a66f] hover:text-white"
                onClick={clearFilters}
                type="button"
              >
                <X aria-hidden="true" className="h-3 w-3" />
                HAPUS FILTER
              </button>
            )}
          </div>
        </section>

        {visibleProjects.length ? (
          <section
            aria-label="Daftar proyek terbit"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {visibleProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </section>
        ) : (
          <section className="border border-dashed border-white/15 bg-[#1a1a1a] px-5 py-16 text-center sm:py-20">
            <Blocks
              aria-hidden="true"
              className="mx-auto h-8 w-8 text-[#ee6436]/75"
            />
            <h2 className="mt-5 font-[SCHABO,sans-serif] text-3xl uppercase">
              {data.projects.length
                ? "Tidak ada karya yang cocok"
                : "Legacy segera dimulai"}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm normal-case leading-6 text-[#8c8a7f]">
              {data.projects.length
                ? "Coba ubah kata kunci atau filter untuk menemukan proyek lain."
                : "Proyek akan tampil di sini setelah diverifikasi dan diterbitkan oleh dosen."}
            </p>
            {data.projects.length === 0 && (
              <Link
                className="mt-6 inline-flex min-h-11 items-center gap-2 bg-[#ee6436] px-5 text-[10px] font-semibold tracking-[0.12em] text-[#141414] transition-colors hover:bg-[#ff8055]"
                href="/inisiatif-proyek"
              >
                AJUKAN KARYA PERTAMA
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            )}
          </section>
        )}

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-[9px] tracking-widest text-[#77756d]">
          <p>HANYA KARYA YANG TELAH DITERBITKAN DITAMPILKAN DI ARSIP PUBLIK.</p>
          <Link
            className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            href="/"
          >
            KEMBALI KE BERANDA
            <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
          </Link>
        </footer>
      </div>
    </div>
  );
}

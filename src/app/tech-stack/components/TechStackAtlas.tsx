"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  Cpu,
  GitCompare,
  Layers,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  TECH_STACK_CATEGORIES,
  TECH_STACK_CATEGORY_META,
  type TechStackCategory,
} from "@/lib/projects/tech-stack";
import {
  PROJECT_TYPE_LABELS,
  STUDY_LEVEL_LABELS,
} from "@/lib/public-projects/constants";
import type {
  AtlasTechnologyItem,
  TechStackAtlasData,
} from "@/lib/public-projects/tech-stack-atlas-mapper";

type CategoryFilter = "ALL" | TechStackCategory;

export default function TechStackAtlas({
  data,
}: {
  data: TechStackAtlasData;
}) {
  const searchParams = useSearchParams();
  const initialTechSlug = searchParams.get("tech")?.trim() ?? "";

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const [cohortFilter, setCohortFilter] = useState<string>("ALL");
  const [onlyUsed, setOnlyUsed] = useState<boolean>(
    () => data.summary.usedTechnologiesCount > 0 && !initialTechSlug,
  );
  const [selectedSlug, setSelectedSlug] = useState<string>(() => {
    if (
      initialTechSlug &&
      data.technologies.some((item) => item.slug === initialTechSlug)
    ) {
      return initialTechSlug;
    }
    return data.technologies[0]?.slug ?? "";
  });

  const cohorts = useMemo(
    () =>
      data.cohortTrends
        .map((trend) => trend.angkatan)
        .sort((left, right) => right - left),
    [data.cohortTrends],
  );

  const filteredTechnologies = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return data.technologies.filter((tech) => {
      if (categoryFilter !== "ALL" && tech.category !== categoryFilter) {
        return false;
      }
      if (onlyUsed && tech.projectCount === 0) {
        return false;
      }
      if (
        cohortFilter !== "ALL" &&
        !tech.cohorts.includes(Number(cohortFilter))
      ) {
        return false;
      }
      if (!query) return true;

      const searchable = [
        tech.name,
        TECH_STACK_CATEGORY_META[tech.category].label,
        ...tech.domains,
      ]
        .join(" ")
        .toLocaleLowerCase("id-ID");

      return searchable.includes(query);
    });
  }, [categoryFilter, cohortFilter, data.technologies, onlyUsed, search]);

  const activeTech: AtlasTechnologyItem | null = useMemo(() => {
    const explicit =
      filteredTechnologies.find((item) => item.slug === selectedSlug) ??
      data.technologies.find((item) => item.slug === selectedSlug);
    return explicit ?? filteredTechnologies[0] ?? null;
  }, [data.technologies, filteredTechnologies, selectedSlug]);

  const activeTechProjects = useMemo(() => {
    if (!activeTech) return [];
    if (cohortFilter === "ALL") return activeTech.projects;
    return activeTech.projects.filter(
      (project) => String(project.angkatan) === cohortFilter,
    );
  }, [activeTech, cohortFilter]);

  const maxProjectCount = Math.max(
    1,
    ...data.technologies.map((tech) => tech.projectCount),
  );

  const hasFilters =
    search.length > 0 || categoryFilter !== "ALL" || cohortFilter !== "ALL";

  function resetFilters() {
    setSearch("");
    setCategoryFilter("ALL");
    setCohortFilter("ALL");
  }

  function selectTech(slug: string, options?: { keepCohort?: boolean }) {
    setSelectedSlug(slug);
    if (!options?.keepCohort) {
      setCohortFilter("ALL");
    }
    const tech = data.technologies.find((item) => item.slug === slug);
    if (tech && tech.projectCount === 0) {
      setOnlyUsed(false);
    }
  }

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-20 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header className="border-b border-[#f2eeda]/15 pb-10 sm:pb-14">
          <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(16rem,0.7fr)] lg:items-start">
            <div>
              <p className="mb-4 text-[10px] tracking-[0.16em] text-[#ee6436]">
                TECHNOLOGY ATLAS // PETA EKOSISTEM TEKNOLOGI
              </p>
              <h1 className="font-[SCHABO,sans-serif] text-[clamp(4rem,11vw,9rem)] uppercase leading-[0.78] tracking-tight">
                Tech
                <br />
                <span className="text-[#ee6436]">Stack.</span>
              </h1>
            </div>
            <div className="flex w-full max-w-md flex-col gap-6 lg:justify-self-end">
              <div className="flex flex-wrap justify-end gap-3">
                <Link
                  className="inline-flex min-h-10 items-center gap-2 border border-white/15 px-4 text-[9px] tracking-[0.12em] text-[#d8d4c2] transition-colors hover:border-[#f2eeda] hover:text-white"
                  href="/hall-of-legacy"
                >
                  HALL OF LEGACY
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
                <Link
                  className="inline-flex min-h-10 items-center gap-2 border border-[#ee6436]/50 px-4 text-[9px] tracking-[0.12em] text-[#ff936d] transition-colors hover:bg-[#ee6436] hover:text-[#141414]"
                  href="/inisiatif-proyek"
                >
                  AJUKAN KARYA
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              </div>
              <p className="text-sm normal-case leading-7 text-[#b8b5a8]">
                Peta adopsi bahasa pemrograman, framework, database, dan tools
                infrastruktur yang digunakan pada proyek-proyek terbit Teknik
                Informatika lintas angkatan.
              </p>
            </div>
          </div>
        </header>

        {/* Stat Strip */}
        <section
          aria-label="Ringkasan ekosistem teknologi"
          className="grid border-b border-[#f2eeda]/15 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="border-b border-[#f2eeda]/12 py-5 sm:border-r sm:pr-6 lg:border-b-0">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              TEKNOLOGI TERPAKAI
            </p>
            <p className="mt-2 font-[SCHABO,sans-serif] text-4xl">
              {String(data.summary.usedTechnologiesCount).padStart(2, "0")}
              <span className="ml-2 text-lg text-[#77756d]">
                / {data.summary.totalCatalogTechnologiesCount}
              </span>
            </p>
          </div>
          <div className="border-b border-[#f2eeda]/12 py-5 sm:px-6 lg:border-r lg:border-b-0">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              PROYEK TERBIT
            </p>
            <p className="mt-2 font-[SCHABO,sans-serif] text-4xl">
              {String(data.summary.publishedProjectsCount).padStart(2, "0")}
            </p>
          </div>
          <div className="border-b border-[#f2eeda]/12 py-5 sm:border-r sm:border-b-0 sm:pr-6 lg:px-6">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              ANGKATAN TERWAKILI
            </p>
            <p className="mt-2 font-[SCHABO,sans-serif] text-4xl">
              {String(data.summary.cohortsCount).padStart(2, "0")}
            </p>
          </div>
          <div className="py-5 sm:pl-6">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              ADOPSI TERTINGGI
            </p>
            {data.summary.topTechnology ? (
              <button
                className="mt-2 block cursor-pointer text-left font-[SCHABO,sans-serif] text-3xl uppercase text-[#ee6436] transition-colors hover:text-[#ff9a77]"
                onClick={() => selectTech(data.summary.topTechnology!.slug)}
                type="button"
              >
                {data.summary.topTechnology.name}{" "}
                <span className="text-lg text-[#d8d4c2]">
                  ({data.summary.topTechnology.adoptionRate}%)
                </span>
              </button>
            ) : (
              <p className="mt-2 font-[SCHABO,sans-serif] text-3xl text-[#77756d]">
                BELUM ADA
              </p>
            )}
          </div>
        </section>

        {/* Empty Published State Info */}
        {data.summary.publishedProjectsCount === 0 && (
          <div className="mt-8 flex flex-col justify-between gap-4 border border-dashed border-[#f2eeda]/20 bg-[#191919] p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
                BELUM ADA KARYA TERVERIFIKASI
              </p>
              <p className="mt-2 text-sm normal-case leading-6 text-[#b8b5a8]">
                Saat ini belum ada proyek terbit yang mencatat metrik adopsi.
                Anda tetap dapat menelusuri katalog teknologi terkurasi di bawah
                ini.
              </p>
            </div>
            <Link
              className="inline-flex min-h-11 shrink-0 items-center gap-2 bg-[#ee6436] px-5 text-[10px] font-semibold tracking-[0.12em] text-[#141414] transition-colors hover:bg-[#ff8055]"
              href="/inisiatif-proyek"
            >
              AJUKAN KARYA PERTAMA
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* 4 Category Distribution Radar */}
        <section
          aria-label="Distribusi per kategori teknologi"
          className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {data.categoryBreakdowns.map((group) => {
            const active = categoryFilter === group.category;
            return (
              <button
                className={`flex cursor-pointer flex-col justify-between border p-5 text-left transition-colors ${
                  active
                    ? "border-[#ee6436] bg-[#ee6436]/10"
                    : "border-white/12 bg-[#191919] hover:border-[#f2eeda]/35"
                }`}
                key={group.category}
                onClick={() =>
                  setCategoryFilter((current) =>
                    current === group.category ? "ALL" : group.category,
                  )
                }
                type="button"
              >
                <div>
                  <p className="text-[9px] tracking-[0.14em] text-[#ee6436]">
                    {group.shortLabel.toUpperCase()}
                  </p>
                  <h2 className="mt-2 font-[SCHABO,sans-serif] text-2xl uppercase leading-none text-[#f2eeda]">
                    {group.label}
                  </h2>
                  <p className="mt-2 text-xs normal-case leading-5 text-[#8c8a7f]">
                    {group.description}
                  </p>
                </div>
                <div className="mt-5 flex items-baseline justify-between border-t border-white/10 pt-3 text-[10px] tracking-[0.1em]">
                  <span className="text-[#d8d4c2]">
                    {group.usedCount} / {group.totalCount} DIPAKAI
                  </span>
                  <span className="text-[#8c8a7f]">
                    {group.totalUsages} PROYEK
                  </span>
                </div>
              </button>
            );
          })}
        </section>

        {/* Search & Filter Bar */}
        <section aria-label="Filter teknologi" className="py-8">
          <div className="grid gap-3 lg:grid-cols-[minmax(14rem,1.4fr)_minmax(10rem,0.7fr)_auto]">
            <label className="relative block">
              <span className="sr-only">Cari teknologi</span>
              <Search
                aria-hidden="true"
                className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c8a7f]"
              />
              <input
                className="h-12 w-full border border-white/15 bg-[#1a1a1a] pl-11 pr-4 text-xs normal-case outline-none placeholder:text-[#77756d] focus:border-[#ee6436]"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari teknologi, domain, atau kategori..."
                type="search"
                value={search}
              />
            </label>

            <label>
              <span className="sr-only">Filter angkatan</span>
              <select
                className="h-12 w-full border border-white/15 bg-[#1a1a1a] px-3 text-[10px] tracking-[0.08em] outline-none focus:border-[#ee6436]"
                onChange={(event) => setCohortFilter(event.target.value)}
                value={cohortFilter}
              >
                <option value="ALL">SEMUA ANGKATAN</option>
                {cohorts.map((year) => (
                  <option key={year} value={year}>
                    ANGKATAN {year}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button
                className={`h-12 cursor-pointer border px-4 text-[10px] tracking-[0.1em] transition-colors ${
                  onlyUsed
                    ? "border-[#f2eeda] bg-[#f2eeda] text-[#141414]"
                    : "border-white/15 bg-[#1a1a1a] text-[#b8b5a8] hover:border-white/40"
                }`}
                onClick={() => setOnlyUsed((current) => !current)}
                type="button"
              >
                {onlyUsed ? "HANYA TERPAKAI" : "SEMUA KATALOG"}
              </button>
              {hasFilters && (
                <button
                  className="inline-flex h-12 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-[10px] tracking-[0.1em] text-[#e2a66f] hover:border-white/40 hover:text-white"
                  onClick={resetFilters}
                  type="button"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                  RESET
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              className={`cursor-pointer border px-3 py-1.5 text-[10px] tracking-[0.1em] transition-colors ${
                categoryFilter === "ALL"
                  ? "border-[#f2eeda] bg-[#f2eeda] text-[#141414]"
                  : "border-white/12 bg-[#181818] text-[#8c8a7f] hover:text-white"
              }`}
              onClick={() => setCategoryFilter("ALL")}
              type="button"
            >
              SEMUA KATEGORI
            </button>
            {TECH_STACK_CATEGORIES.map((cat) => (
              <button
                className={`cursor-pointer border px-3 py-1.5 text-[10px] tracking-[0.1em] transition-colors ${
                  categoryFilter === cat
                    ? "border-[#f2eeda] bg-[#f2eeda] text-[#141414]"
                    : "border-white/12 bg-[#181818] text-[#8c8a7f] hover:text-white"
                }`}
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                type="button"
              >
                {TECH_STACK_CATEGORY_META[cat].shortLabel.toUpperCase()}
              </button>
            ))}
          </div>
        </section>

        {/* Main Explorer: Left Ranked Tech List + Right Drill-Down */}
        <section
          aria-label="Daftar teknologi dan detail penggunaan"
          className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-start"
        >
          {/* Ranked Tech List */}
          <div className="border border-white/12 bg-[#181818]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 text-[10px] tracking-[0.14em] text-[#8c8a7f]">
              <span className="inline-flex items-center gap-2">
                <Cpu aria-hidden="true" className="h-3.5 w-3.5 text-[#ee6436]" />
                INDEKS TEKNOLOGI
              </span>
              <span>{filteredTechnologies.length} ITEM</span>
            </div>

            {filteredTechnologies.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="font-[SCHABO,sans-serif] text-2xl uppercase">
                  Tidak Ada Teknologi Cocok
                </p>
                <p className="mt-2 text-xs normal-case leading-5 text-[#8c8a7f]">
                  Coba ubah kata kunci atau aktifkan &ldquo;Semua Katalog&rdquo;
                  untuk melihat seluruh pilihan taxonomy.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-white/8">
                {filteredTechnologies.map((tech) => {
                  const isSelected = activeTech?.slug === tech.slug;
                  const barWidth =
                    tech.projectCount > 0
                      ? Math.max(
                          6,
                          Math.round(
                            (tech.projectCount / maxProjectCount) * 100,
                          ),
                        )
                      : 0;

                  return (
                    <li key={tech.id}>
                      <button
                        className={`w-full cursor-pointer px-5 py-4 text-left transition-colors ${
                          isSelected
                            ? "bg-[#242424] border-l-2 border-l-[#ee6436]"
                            : "hover:bg-[#1f1f1f]"
                        }`}
                        onClick={() => selectTech(tech.slug, { keepCohort: true })}
                        type="button"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium normal-case text-[#f2eeda]">
                              {tech.name}
                            </p>
                            <p className="mt-0.5 text-[9px] tracking-[0.12em] text-[#8c8a7f]">
                              {TECH_STACK_CATEGORY_META[tech.category].shortLabel.toUpperCase()}
                              {tech.cohorts.length > 0
                                ? ` · ${tech.cohorts.length} ANGKATAN`
                                : ""}
                            </p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-xs font-semibold text-[#f2eeda]">
                              {tech.projectCount} PROYEK
                            </p>
                            <p className="text-[10px] text-[#8c8a7f]">
                              {tech.adoptionRate}% ADOPSI
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 h-1 w-full bg-white/8">
                          <div
                            className="h-full bg-[#ee6436] transition-all"
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Drill-down Panel */}
          <div className="border border-white/12 bg-[#191919] p-6 sm:p-8">
            {activeTech ? (
              <div className="space-y-7">
                <div className="border-b border-white/10 pb-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="border border-[#ee6436]/40 bg-[#ee6436]/12 px-3 py-1 text-[9px] tracking-[0.12em] text-[#ff9a77]">
                      {TECH_STACK_CATEGORY_META[
                        activeTech.category
                      ].label.toUpperCase()}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-[#8c8a7f]">
                      <Layers aria-hidden="true" className="h-3.5 w-3.5" />
                      DRILL-DOWN TEKNOLOGI
                    </span>
                  </div>
                  <h2 className="mt-4 font-[SCHABO,sans-serif] text-5xl uppercase leading-[0.9] text-[#f2eeda]">
                    {activeTech.name}
                  </h2>

                  <div className="mt-5 grid grid-cols-3 gap-4 border-t border-white/10 pt-4">
                    <div>
                      <p className="text-[9px] tracking-[0.12em] text-[#77756d]">
                        TOTAL PROYEK
                      </p>
                      <p className="mt-1 font-[SCHABO,sans-serif] text-3xl">
                        {activeTech.projectCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] tracking-[0.12em] text-[#77756d]">
                        ADOPSI
                      </p>
                      <p className="mt-1 font-[SCHABO,sans-serif] text-3xl text-[#ee6436]">
                        {activeTech.adoptionRate}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] tracking-[0.12em] text-[#77756d]">
                        ANGKATAN
                      </p>
                      <p className="mt-1 font-[SCHABO,sans-serif] text-3xl">
                        {activeTech.cohorts.length}
                      </p>
                    </div>
                  </div>

                  {activeTech.domains.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {activeTech.domains.map((domain) => (
                        <span
                          className="border border-white/12 bg-[#141414] px-2.5 py-1 text-[10px] normal-case text-[#c8c4b5]"
                          key={domain}
                        >
                          {domain}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {activeTech.pioneerProject && (
                  <div className="border border-[#ee6436]/30 bg-[#141414] p-4">
                    <p className="flex items-center gap-1.5 text-[9px] tracking-[0.14em] text-[#ee6436]">
                      <Sparkles aria-hidden="true" className="h-3 w-3" />
                      PROYEK PERINTIS PERTAMA
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium normal-case text-[#f2eeda]">
                          {activeTech.pioneerProject.title}
                        </p>
                        <p className="mt-0.5 text-[10px] normal-case text-[#8c8a7f]">
                          Angkatan {activeTech.pioneerProject.angkatan} ·{" "}
                          {activeTech.pioneerProject.academicTermLabel}
                        </p>
                      </div>
                      <Link
                        className="inline-flex items-center gap-1.5 border border-[#f2eeda]/20 px-3 py-1.5 text-[9px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:bg-[#ee6436] hover:text-[#141414]"
                        href={`/hall-of-legacy/${encodeURIComponent(activeTech.pioneerProject.slug)}`}
                      >
                        BUKA KARYA
                        <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                )}

                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-[10px] tracking-[0.14em] text-[#8c8a7f]">
                      PROYEK PENGGUNA ({activeTechProjects.length})
                    </p>
                    {cohortFilter !== "ALL" && (
                      <span className="text-[10px] text-[#ee6436]">
                        FILTER: ANGKATAN {cohortFilter}
                      </span>
                    )}
                  </div>

                  {activeTechProjects.length > 0 ? (
                    <ul className="space-y-3">
                      {activeTechProjects.map((project) => (
                        <li
                          className="border border-white/10 bg-[#141414] p-4 transition-colors hover:border-[#ee6436]/50"
                          key={project.id}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 text-[9px] tracking-[0.1em] text-[#8c8a7f]">
                                <span>
                                  {PROJECT_TYPE_LABELS[
                                    project.projectType
                                  ].toUpperCase()}
                                </span>
                                <span aria-hidden="true" className="text-[#ee6436]">
                                  /
                                </span>
                                <span>
                                  {STUDY_LEVEL_LABELS[
                                    project.studyLevel
                                  ].toUpperCase()}
                                </span>
                                <span aria-hidden="true" className="text-[#ee6436]">
                                  /
                                </span>
                                <span>ANGKATAN {project.angkatan}</span>
                              </div>
                              <h3 className="mt-2 text-base font-semibold normal-case text-[#f2eeda]">
                                {project.title}
                              </h3>
                              {project.tagline && (
                                <p className="mt-1 text-xs normal-case text-[#aaa79b]">
                                  {project.tagline}
                                </p>
                              )}
                              <p className="mt-2 text-[11px] normal-case text-[#8c8a7f]">
                                {project.members.length
                                  ? project.members.join(", ")
                                  : "Komunitas Hall of Legacy"}{" "}
                                · {project.academicTermLabel}
                              </p>
                            </div>
                            <Link
                              className="inline-flex shrink-0 items-center gap-1.5 border border-[#f2eeda]/20 px-3 py-1.5 text-[9px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:bg-[#ee6436] hover:text-[#141414]"
                              href={`/hall-of-legacy/${encodeURIComponent(project.slug)}`}
                            >
                              LIHAT DETAIL
                              <ArrowUpRight
                                aria-hidden="true"
                                className="h-3 w-3"
                              />
                            </Link>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="border border-dashed border-white/15 bg-[#141414] p-6 text-center text-xs normal-case text-[#8c8a7f]">
                      Belum ada proyek terbit yang tercatat menggunakan{" "}
                      <span className="text-[#f2eeda]">{activeTech.name}</span>
                      {cohortFilter !== "ALL"
                        ? ` pada Angkatan ${cohortFilter}`
                        : ""}
                      .
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-xs normal-case text-[#8c8a7f]">
                Pilih salah satu teknologi di sebelah kiri untuk melihat detail
                penggunaannya.
              </div>
            )}
          </div>
        </section>

        {/* Combinations & Cohort Trends (Only rendered when data exists) */}
        {(data.topPairs.length > 0 || data.cohortTrends.length > 0) && (
          <section
            aria-label="Relasi kombinasi dan tren angkatan"
            className="mt-12 grid gap-8 border-t border-white/12 pt-10 lg:grid-cols-2"
          >
            {data.topPairs.length > 0 && (
              <div className="border border-white/12 bg-[#181818] p-6">
                <p className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#ee6436]">
                  <GitCompare aria-hidden="true" className="h-3.5 w-3.5" />
                  KOMBINASI TECH STACK POPULER
                </p>
                <p className="mt-2 text-xs normal-case leading-5 text-[#8c8a7f]">
                  Pasangan teknologi yang paling sering dipakai bersamaan dalam
                  satu proyek terbit.
                </p>
                <ul className="mt-5 space-y-2.5">
                  {data.topPairs.map((pair) => (
                    <li
                      className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-[#141414] px-4 py-3"
                      key={`${pair.left.slug}-${pair.right.slug}`}
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs normal-case">
                        <button
                          className="cursor-pointer border border-white/15 px-2.5 py-1 text-[#f2eeda] hover:border-[#ee6436] hover:text-[#ff9a77]"
                          onClick={() => selectTech(pair.left.slug)}
                          type="button"
                        >
                          {pair.left.name}
                        </button>
                        <span className="text-[#ee6436]">×</span>
                        <button
                          className="cursor-pointer border border-white/15 px-2.5 py-1 text-[#f2eeda] hover:border-[#ee6436] hover:text-[#ff9a77]"
                          onClick={() => selectTech(pair.right.slug)}
                          type="button"
                        >
                          {pair.right.name}
                        </button>
                      </div>
                      <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
                        {pair.projectCount} PROYEK
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {data.cohortTrends.length > 0 && (
              <div className="border border-white/12 bg-[#181818] p-6">
                <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
                  JEJAK TEKNOLOGI PER ANGKATAN
                </p>
                <p className="mt-2 text-xs normal-case leading-5 text-[#8c8a7f]">
                  Teknologi paling dominan yang digunakan pada setiap angkatan.
                </p>
                <ul className="mt-5 space-y-3">
                  {data.cohortTrends.map((trend) => (
                    <li
                      className="border border-white/10 bg-[#141414] p-4"
                      key={trend.angkatan}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-[SCHABO,sans-serif] text-2xl text-[#f2eeda]">
                          ANGKATAN {trend.angkatan}
                        </span>
                        <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
                          {trend.projectCount} PROYEK TERBIT
                        </span>
                      </div>
                      {trend.topTechnologies.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {trend.topTechnologies.map((tech) => (
                            <button
                              className="cursor-pointer border border-white/15 bg-[#1b1b1b] px-2.5 py-1 text-[11px] normal-case text-[#d8d4c2] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
                              key={`${trend.angkatan}-${tech.slug}`}
                              onClick={() => {
                                setCohortFilter(String(trend.angkatan));
                                selectTech(tech.slug, { keepCohort: true });
                              }}
                              type="button"
                            >
                              {tech.name}{" "}
                              <span className="text-[#8c8a7f]">
                                ({tech.count})
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-2 text-xs normal-case text-[#77756d]">
                          Proyek pada angkatan ini belum mencantumkan tech stack.
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

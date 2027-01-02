"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  Blocks,
  ChevronDown,
  Layers,
  Search,
  Trophy,
  X,
} from "lucide-react";
import type { ProjectType } from "@prisma/client";
import { groupTechStackByCategory } from "@/lib/projects/shared/tech-stack";
import {
  buildCatalogUrlWithTech,
  extractUsedTechStackOptions,
  filterAndSortGalleryProjects,
  resolveSelectedTechSlug,
  type GallerySortOrder,
} from "@/lib/public-projects/gallery/filters";
import type { PublicProjectGalleryData } from "@/lib/public-projects/project/types";
import { ProjectCard } from "./ProjectCard";

const INITIAL_VISIBLE_LIMIT = 25;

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
  const [showAll, setShowAll] = useState(false);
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

  const displayedProjects = showAll
    ? visibleProjects
    : visibleProjects.slice(0, INITIAL_VISIBLE_LIMIT);
  const hasMoreProjects =
    !showAll && visibleProjects.length > INITIAL_VISIBLE_LIMIT;

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-20 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] bg-center bg-size-[60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div className="mx-auto max-w-[90rem]">
        <header className="border-b border-[#f2eeda]/15 pb-10 sm:pb-14">
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(16rem,0.7fr)] lg:items-start">
            <h1 className="min-w-0 break-words font-[SCHABO,sans-serif] text-[clamp(3.75rem,12vw,9rem)] uppercase leading-[0.78] tracking-tight">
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
          className="grid grid-cols-1 border-b border-[#f2eeda]/15 sm:grid-cols-3"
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
            className={`grid grid-cols-1 gap-3 ${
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
                <option value="SKRIPSI_TA">Skripsi / Tugas Akhir</option>
                <option value="KP">Kerja Praktik</option>
                <option value="COURSEWORK">Proyek Mata Kuliah</option>
                <option value="COMPETITION">Kompetisi</option>
                <option value="RESEARCH">Riset</option>
                <option value="SIDE_PROJECT">Side Project</option>
                <option value="OPEN_SOURCE">Open Source</option>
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
                className={`flex h-12 w-full min-w-0 cursor-pointer items-center justify-between gap-2 border px-3 text-[10px] tracking-[0.08em] transition-colors outline-none ${
                  selectedTechSlug !== "ALL" || showTechPanel
                    ? "border-[#ee6436] bg-[#ee6436]/12 text-[#ff9a77]"
                    : "border-white/15 bg-[#1a1a1a] text-[#f2eeda] hover:border-white/35"
                }`}
                onClick={() => setShowTechPanel((prev) => !prev)}
                type="button"
              >
                <span className="inline-flex min-w-0 items-center gap-2 truncate">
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
                    className={`cursor-pointer border px-2.5 py-1 text-[9px] tracking-widest transition-colors ${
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
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
              MENAMPILKAN {displayedProjects.length} DARI{" "}
              {visibleProjects.length} PROYEK TERBIT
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
          <>
            <section
              aria-label="Daftar proyek terbit"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
            >
              {displayedProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </section>
            {hasMoreProjects && (
              <div className="mt-10 flex justify-center">
                <button
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-[#f2eeda]/25 bg-[#191919] px-7 text-[10px] font-semibold tracking-[0.14em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:bg-[#ee6436] hover:text-[#141414]"
                  onClick={() => setShowAll(true)}
                  type="button"
                >
                  LIHAT SEMUA ({visibleProjects.length})
                  <ChevronDown aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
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

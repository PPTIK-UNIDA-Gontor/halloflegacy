"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Blocks,
  BookOpen,
  BriefcaseBusiness,
  Code2,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Heart,
  Search,
  Sparkles,
  Trophy,
  X,
  type LucideIcon,
} from "lucide-react";
import type { ProjectType } from "@prisma/client";
import type { PublicProject, PublicProjectGalleryData } from "@/lib/public-projects/types";

const PROJECT_TYPES: Record<
  ProjectType,
  { label: string; Icon: LucideIcon; art: string }
> = {
  SKRIPSI_TA: {
    label: "Skripsi / Tugas Akhir",
    Icon: GraduationCap,
    art: "from-[#f2783e]/70 via-[#792b26] to-[#191919]",
  },
  KP: {
    label: "Kerja Praktik",
    Icon: BriefcaseBusiness,
    art: "from-[#d9ae4a]/70 via-[#67502a] to-[#191919]",
  },
  COURSEWORK: {
    label: "Proyek Mata Kuliah",
    Icon: BookOpen,
    art: "from-[#46a4aa]/70 via-[#23565d] to-[#191919]",
  },
  COMPETITION: {
    label: "Kompetisi",
    Icon: Trophy,
    art: "from-[#cf5685]/70 via-[#6e2b51] to-[#191919]",
  },
  RESEARCH: {
    label: "Riset",
    Icon: FlaskConical,
    art: "from-[#9a78ce]/70 via-[#493968] to-[#191919]",
  },
  SIDE_PROJECT: {
    label: "Side Project",
    Icon: Sparkles,
    art: "from-[#5e91d6]/70 via-[#2b456b] to-[#191919]",
  },
  OPEN_SOURCE: {
    label: "Open Source",
    Icon: Code2,
    art: "from-[#68a875]/70 via-[#315b3b] to-[#191919]",
  },
};

const STUDY_LEVEL_LABELS = {
  ROOKIE: "Rookie",
  VANGUARD: "Vanguard",
  MASTERPIECE: "Masterpiece",
  ALUMNI: "Alumni",
} as const;

const REPO_ACCESS_LABELS = {
  OPEN_SOURCE: "OPEN SOURCE",
  SOURCE_AVAILABLE: "SOURCE AVAILABLE",
  PRIVATE: "PRIVATE SOURCE",
  INTERNAL_RESTRICTED: "RESTRICTED SOURCE",
  UNAVAILABLE: "SOURCE UNAVAILABLE",
} as const;

type SortOrder = "newest" | "oldest" | "title";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

function ProjectCard({
  project,
  index,
}: {
  project: PublicProject;
  index: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const { Icon, label, art } = PROJECT_TYPES[project.projectType];

  return (
    <article className="group flex h-full flex-col overflow-hidden border border-white/12 bg-[#191919] transition-colors hover:border-[#ee6436]/55">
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
          <p className="text-[9px] tracking-[0.16em] text-white/75">
            HALL OF LEGACY // {String(index + 1).padStart(2, "0")}
          </p>
          {project.totalVotesCached > 0 && (
            <span className="inline-flex items-center gap-1.5 border border-white/25 bg-black/20 px-2.5 py-1 text-[10px] text-white">
              <Heart aria-hidden="true" className="h-3 w-3 fill-current" />
              {project.totalVotesCached}
            </span>
          )}
        </div>
        <div className="relative z-10">
          <span className="inline-flex border border-white/30 bg-black/20 px-2.5 py-1 text-[9px] tracking-[0.12em] text-white">
            {label.toUpperCase()}
          </span>
          <p className="mt-3 font-[SCHABO,sans-serif] text-5xl leading-none text-white/90">
            {project.angkatan}
          </p>
        </div>
      </div>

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
          {project.supervisorName && (
            <div className="col-span-2">
              <dt className="text-[8px] uppercase tracking-[0.12em] text-[#77756d]">
                Dosen pembimbing
              </dt>
              <dd className="mt-1 text-[#d8d4c2]">{project.supervisorName}</dd>
            </div>
          )}
        </dl>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-white/10 pt-4">
          <span className="text-[8px] tracking-[0.1em] text-[#77756d]">
            DITERBITKAN {formatDate(project.publishedAt).toUpperCase()}
          </span>
          <div className="flex flex-wrap gap-3">
            {project.repoUrl && (
              <a
                className="inline-flex items-center gap-1.5 text-[9px] tracking-[0.1em] text-[#e2a66f] hover:text-white"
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
                className="inline-flex items-center gap-1.5 text-[9px] tracking-[0.1em] text-[#e2a66f] hover:text-white"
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
                className="inline-flex items-center gap-1.5 text-[9px] tracking-[0.1em] text-[#e2a66f] hover:text-white"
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
        <p className="mt-3 text-[8px] tracking-[0.11em] text-[#77756d]">
          {REPO_ACCESS_LABELS[project.repoAccess]}
          {project.licenseName ? ` · ${project.licenseName}` : ""}
        </p>
      </div>
    </article>
  );
}

export default function ProjectGallery({
  data,
}: {
  data: PublicProjectGalleryData;
}) {
  const [search, setSearch] = useState("");
  const [projectType, setProjectType] = useState<ProjectType | "ALL">("ALL");
  const [cohort, setCohort] = useState("ALL");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  const cohorts = useMemo(
    () =>
      [...new Set(data.projects.map((project) => project.angkatan))].sort(
        (left, right) => right - left,
      ),
    [data.projects],
  );

  const visibleProjects = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    const filtered = data.projects.filter((project) => {
      if (projectType !== "ALL" && project.projectType !== projectType) {
        return false;
      }
      if (cohort !== "ALL" && String(project.angkatan) !== cohort) {
        return false;
      }
      if (!query) return true;

      const searchableText = [
        project.title,
        project.tagline,
        project.description,
        project.domain,
        project.courseName,
        project.supervisorName,
        project.academicTermLabel,
        ...project.members,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("id-ID");

      return searchableText.includes(query);
    });

    return filtered.sort((left, right) => {
      if (sortOrder === "title") {
        return left.title.localeCompare(right.title, "id");
      }

      const leftDate = new Date(left.publishedAt).getTime();
      const rightDate = new Date(right.publishedAt).getTime();
      return sortOrder === "newest" ? rightDate - leftDate : leftDate - rightDate;
    });
  }, [cohort, data.projects, projectType, search, sortOrder]);

  const hasFilters =
    search.length > 0 ||
    projectType !== "ALL" ||
    cohort !== "ALL" ||
    sortOrder !== "newest";

  function clearFilters() {
    setSearch("");
    setProjectType("ALL");
    setCohort("ALL");
    setSortOrder("newest");
  }

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-20 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div className="mx-auto max-w-7xl">
        <header className="border-b border-[#f2eeda]/15 pb-10 sm:pb-14">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="inline-flex items-center gap-2 text-[10px] tracking-[0.18em] text-[#ee6436]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#ee6436]" />
              HALL OF LEGACY // PUBLIC ARCHIVE
            </p>
            <Link
              className="inline-flex min-h-10 items-center gap-2 border border-[#ee6436]/50 px-4 text-[9px] tracking-[0.12em] text-[#ff936d] transition-colors hover:bg-[#ee6436] hover:text-[#141414]"
              href="/inisiatif-proyek"
            >
              AJUKAN KARYA
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(16rem,0.7fr)] lg:items-end">
            <div>
              <p className="mb-4 text-[9px] tracking-[0.17em] text-[#aaa79b]">
                KARYA TERBIT · TERVERIFIKASI DOSEN · TERBUKA UNTUK DIJELAJAHI
              </p>
              <h1 className="font-[SCHABO,sans-serif] text-[clamp(4rem,11vw,9rem)] uppercase leading-[0.78] tracking-[-0.025em]">
                Hall of
                <br />
                <span className="text-[#ee6436]">Legacy.</span>
              </h1>
            </div>
            <p className="max-w-md text-sm normal-case leading-7 text-[#b8b5a8] lg:justify-self-end">
              Arsip hidup karya teknologi mahasiswa Teknik Informatika. Setiap
              proyek di sini telah melewati verifikasi dosen dan dipilih untuk
              menjadi bagian dari jejak inovasi.
            </p>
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
          <div className="grid gap-3 lg:grid-cols-[minmax(16rem,1.5fr)_repeat(3,minmax(9rem,0.65fr))]">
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
            <label>
              <span className="sr-only">Urutkan proyek</span>
              <select
                className="h-12 w-full border border-white/15 bg-[#1a1a1a] px-3 text-[10px] tracking-[0.08em] outline-none focus:border-[#ee6436]"
                onChange={(event) =>
                  setSortOrder(event.target.value as SortOrder)
                }
                value={sortOrder}
              >
                <option value="newest">TERBARU</option>
                <option value="oldest">TERLAMA</option>
                <option value="title">JUDUL A—Z</option>
              </select>
            </label>
          </div>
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
            {visibleProjects.map((project, index) => (
              <ProjectCard index={index} key={project.id} project={project} />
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

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-[9px] tracking-[0.1em] text-[#77756d]">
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

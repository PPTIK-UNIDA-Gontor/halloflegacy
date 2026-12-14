import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { MediaType, ProjectMemberRole } from "@prisma/client";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  ExternalLink,
  GitBranch,
  Heart,
  Layers,
  Lock,
  Play,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { ALL_AWARD_META } from "@/lib/projects/awards";
import { LINEAGE_RELATION_LABELS } from "@/lib/projects/lineage";
import { ProjectVoteButton } from "@/components/projects/ProjectVoteButton";
import { DemoVideoPreview } from "@/components/projects/DemoVideoPreview";
import { groupTechStackByCategory } from "@/lib/projects/tech-stack";
import {
  PROJECT_TYPE_LABELS,
  REPO_ACCESS_LABELS,
  STUDY_LEVEL_LABELS,
} from "@/lib/public-projects/constants";
import { getPublicProjectBySlug } from "@/lib/public-projects/service";
import {
  loadOpenGraph,
  type OpenGraphData,
} from "@/lib/public-projects/open-graph";
import { resolveVideoEmbedTarget } from "@/lib/public-projects/video-embed";
import type { PublicProjectLineageItem } from "@/lib/public-projects/types";

const loadPublicProject = cache(getPublicProjectBySlug);

async function loadLiveDemoOpenGraph(
  url: string | null,
): Promise<OpenGraphData | null> {
  if (!url || resolveVideoEmbedTarget(url)) {
    return null;
  }
  return loadOpenGraph(url);
}

const MEMBER_ROLE_LABELS: Record<ProjectMemberRole, string> = {
  CREATOR: "Penginisiasi",
  CONTRIBUTOR: "Kolaborator",
  SUPERVISOR: "Pembimbing",
};

const MEDIA_TYPE_LABELS: Record<MediaType, string> = {
  SCREENSHOT: "Screenshot",
  EMBED_3D: "Tampilan Interaktif",
  ARCHITECTURE: "Diagram Arsitektur",
  ERD: "Entity Relationship Diagram",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export async function generateMetadata({
  params,
}: PageProps<"/hall-of-legacy/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await loadPublicProject(slug);

  if (!project) {
    return {
      title: "Proyek Tidak Ditemukan",
      description:
        "Karya yang diminta tidak tersedia atau belum diterbitkan di Hall of Legacy.",
    };
  }

  const metadata: Metadata = {
    title: project.title,
    description: project.tagline ?? project.description.slice(0, 160),
  };

  const liveDemoOpenGraph = await loadLiveDemoOpenGraph(project.liveDemoUrl);
  if (liveDemoOpenGraph?.image) {
    metadata.openGraph = {
      title: liveDemoOpenGraph.title ?? project.title,
      description: liveDemoOpenGraph.description ?? undefined,
      url: liveDemoOpenGraph.url ?? undefined,
      images: [{ url: liveDemoOpenGraph.image }],
    };
  }

  return metadata;
}

function LineageListBlock({
  title,
  items,
}: {
  title: string;
  items: PublicProjectLineageItem[];
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div>
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#ddd8c2]">
        {title}
      </h3>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={`${title}-${item.id}-${item.relationType}`}>
            <Link
              className="group flex h-full flex-col justify-between border border-white/12 bg-[#141414] p-4 transition-colors hover:border-[#ee6436]"
              href={`/hall-of-legacy/${encodeURIComponent(item.slug)}`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="border border-white/15 bg-[#1b1b1b] px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#e2a66f]">
                    {LINEAGE_RELATION_LABELS[item.relationType]}
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-[#8c8a7f] transition-colors group-hover:text-[#ff9a77]"
                  />
                </div>
                <p className="mt-2.5 text-sm font-semibold normal-case text-[#f2eeda] group-hover:text-[#ff9a77]">
                  {item.title}
                </p>
                <p className="mt-1 text-[11px] normal-case text-[#8c8a7f]">
                  Angkatan {item.angkatan} · {item.academicTermLabel}
                </p>
              </div>
              {item.notes && (
                <p className="mt-2.5 border-t border-white/8 pt-2.5 text-xs normal-case leading-5 text-[#c8c4b5]">
                  {item.notes}
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProjectDetailLoading() {
  return (
    <main className="min-h-screen bg-[#141414] px-4 pb-20 pt-36 text-xs tracking-[0.14em] text-[#aaa79b] sm:px-8">
      <div className="mx-auto max-w-6xl">MEMUAT DETAIL KARYA...</div>
    </main>
  );
}

async function ProjectDetailContent({ slug }: { slug: string }) {
  const project = await loadPublicProject(slug);
  if (!project) {
    notFound();
  }

  const liveDemoOpenGraph = await loadLiveDemoOpenGraph(project.liveDemoUrl);

  const techGroups = groupTechStackByCategory(project.techStack);
  const hasLineageSection =
    project.originProjects.length > 0 ||
    project.continuationProjects.length > 0;
  const hasDiagrams = Boolean(
    project.architectureDiagramUrl || project.erdDiagramUrl,
  );
  const hasMediaSection = project.media.length > 0 || hasDiagrams;
  const hasPublicLinks = Boolean(
    project.repoUrl || project.liveDemoUrl || project.videoDemoUrl,
  );

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-20 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            className="inline-flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#aaa79b] transition-colors hover:text-[#ee6436]"
            href="/hall-of-legacy"
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            KEMBALI KE HALL OF LEGACY
          </Link>
          <span className="inline-flex items-center gap-2 border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[9px] tracking-[0.14em] text-emerald-200">
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
            TERVERIFIKASI & TERBIT
          </span>
        </div>

        <header className="border-b border-[#f2eeda]/15 pb-7">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] tracking-[0.14em] text-[#aaa79b]">
                <span className="border border-[#ee6436]/40 bg-[#ee6436]/10 px-3 py-1 text-[#ff9a77]">
                  {PROJECT_TYPE_LABELS[project.projectType].toUpperCase()}
                </span>
                <span>{project.academicTermLabel.toUpperCase()}</span>
                <span aria-hidden="true" className="text-[#ee6436]">
                  /
                </span>
                <span>
                  {STUDY_LEVEL_LABELS[project.studyLevel].toUpperCase()}
                </span>
                <span aria-hidden="true" className="text-[#ee6436]">
                  /
                </span>
                <span>ANGKATAN {project.angkatan}</span>
                {project.totalVotesCached > 0 && (
                  <span className="inline-flex items-center gap-1.5 border border-white/15 bg-[#1b1b1b] px-2.5 py-1 text-[#f2eeda]">
                    <Heart
                      aria-hidden="true"
                      className="h-3 w-3 fill-[#ee6436] text-[#ee6436]"
                    />
                    {project.totalVotesCached} APRESIASI
                  </span>
                )}
              </div>

              <h1 className="mt-4 font-[SCHABO,sans-serif] text-[clamp(3rem,7.5vw,6.2rem)] uppercase pt-4 leading-[0.88] tracking-tight text-[#f2eeda]">
                {project.title}
              </h1>

              {project.tagline && (
                <p className="mt-2.5 max-w-2xl text-base normal-case leading-6 text-[#d8d4c2] sm:text-lg">
                  {project.tagline}
                </p>
              )}

              <p className="mt-3 text-[10px] tracking-[0.13em] text-[#77756d]">
                DITERBITKAN {formatDate(project.publishedAt).toUpperCase()}
              </p>
            </div>

            {liveDemoOpenGraph?.image && (
              <a
                className="group flex w-full max-w-xs shrink-0 flex-col bg-[#191919] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1f1f1f] hover:shadow-[0_10px_28px_rgba(0,0,0,0.45)] sm:ml-auto sm:w-72"
                href={liveDemoOpenGraph.url ?? project.liveDemoUrl ?? "#"}
                rel="noreferrer"
                target="_blank"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#141414]">
                  <Image
                    src={liveDemoOpenGraph.image}
                    alt={liveDemoOpenGraph.title ?? "Open Graph preview"}
                    width={640}
                    height={360}
                    unoptimized
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="space-y-1 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[11px] font-semibold normal-case text-[#f2eeda] transition-colors group-hover:text-[#ff9a77]">
                      {liveDemoOpenGraph.title ?? project.title}
                    </p>
                    <ExternalLink
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 text-[#8c8a7f] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#ff9a77]"
                    />
                  </div>
                  {liveDemoOpenGraph.description && (
                    <p className="line-clamp-2 text-[11px] normal-case leading-4 text-[#aaa79b] transition-colors group-hover:text-[#d8d4c2]">
                      {liveDemoOpenGraph.description}
                    </p>
                  )}
                </div>
              </a>
            )}
          </div>
        </header>

        {/* Main Content Grid */}
        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.85fr)] lg:items-start">
          <div className="space-y-8">
            {/* Full Description */}
            <section className="border border-[#f2eeda]/12 bg-[#191919] p-6 sm:p-8">
              <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
                DESKRIPSI KARYA
              </p>
              <div className="mt-5 whitespace-pre-wrap text-sm normal-case leading-7 text-[#d8d4c2]">
                {project.description}
              </div>
            </section>

            {/* Video Demo Preview right below Description */}
            {project.videoDemoUrl && (
              <section
                aria-label="Preview video demo"
                className="border border-[#f2eeda]/12 bg-[#191919] p-6 sm:p-8"
              >
                <div className="flex items-center justify-between gap-4">
                  <p className="inline-flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#ee6436]">
                    <Play aria-hidden="true" className="h-3.5 w-3.5" />
                    PREVIEW VIDEO DEMO
                  </p>
                  <a
                    className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-[#e2a66f] transition-colors hover:text-white"
                    href={project.videoDemoUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    BUKA TAUTAN ASLI
                    <ExternalLink aria-hidden="true" className="h-3 w-3" />
                  </a>
                </div>
                <div className="mt-5">
                  <DemoVideoPreview
                    url={project.videoDemoUrl}
                    title="PREVIEW VIDEO DEMO"
                  />
                </div>
              </section>
            )}

            {/* Curated Awards & Nominations Section (Only shown when published & non-empty) */}
            {project.awards.length > 0 && (
              <section
                aria-label="Penghargaan dan nominasi kurasi"
                className="border border-amber-300/25 bg-[#191919] p-6 sm:p-8"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-amber-300">
                    <Award aria-hidden="true" className="h-3.5 w-3.5" />
                    PENGHARGAAN & NOMINASI TERKURASI
                  </div>
                  <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
                    {project.awards.length} PENGHARGAAN
                  </span>
                </div>

                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {project.awards.map((award) => {
                    const meta = ALL_AWARD_META[award.awardType];
                    return (
                      <li
                        className="border border-white/12 bg-[#141414] p-4"
                        key={award.id}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 border border-amber-300/35 bg-amber-300/10 px-2.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-amber-200">
                            <Award aria-hidden="true" className="h-3 w-3" />
                            {meta.label}
                          </span>
                          {award.periodLabel && (
                            <span className="text-[10px] normal-case text-[#c8c4b5]">
                              {award.periodLabel}
                            </span>
                          )}
                        </div>
                        <p className="mt-2.5 text-xs normal-case leading-5 text-[#aaa79b]">
                          {award.notes ?? meta.description}
                        </p>
                        <p className="mt-2 text-[10px] tracking-[0.11em] text-[#77756d]">
                          DIANUGERAHKAN{" "}
                          {formatDate(award.awardedAt).toUpperCase()}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {/* Tech Stack Section (Only shown when non-empty) */}
            {techGroups.length > 0 && (
              <section
                aria-label="Tech stack proyek"
                className="border border-[#f2eeda]/12 bg-[#191919] p-6 sm:p-8"
              >
                <div className="flex items-center justify-between gap-4">
                  <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
                    TECH STACK
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-[#8c8a7f]">
                    <Layers aria-hidden="true" className="h-3.5 w-3.5" />
                    {project.techStack.length} TEKNOLOGI
                  </span>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {techGroups.map((group) => (
                    <div
                      className="border border-white/10 bg-[#141414] p-4"
                      key={group.category}
                    >
                      <p className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
                        {group.label.toUpperCase()}
                      </p>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {group.items.map((tech) => (
                          <li key={tech.id}>
                            <Link
                              className="inline-flex items-center gap-1.5 border border-[#f2eeda]/15 bg-[#1b1b1b] px-3 py-1.5 text-xs normal-case text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
                              href={`/tech-stack?tech=${encodeURIComponent(tech.slug)}`}
                            >
                              <span className="text-[9px] uppercase tracking-[0.08em] text-[#ee6436]">
                                {group.shortLabel}
                              </span>
                              <span
                                aria-hidden="true"
                                className="text-white/25"
                              >
                                ·
                              </span>
                              <span>{tech.name}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Project Lineage Section (Only shown when at least one published relation exists) */}
            {hasLineageSection && (
              <section
                aria-label="Jejak keterkaitan proyek"
                className="border border-[#f2eeda]/12 bg-[#191919] p-6 sm:p-8"
              >
                <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#ee6436]">
                  <GitBranch aria-hidden="true" className="h-3.5 w-3.5" />
                  JEJAK KETERKAITAN PROYEK
                </div>
                <div className="mt-5 space-y-6">
                  <LineageListBlock
                    items={project.originProjects}
                    title="Terinspirasi dari / Dibangun dari"
                  />
                  <LineageListBlock
                    items={project.continuationProjects}
                    title="Karya lanjutan"
                  />
                </div>
              </section>
            )}

            {/* Media & Diagram Section (Only shown when allowed & non-empty) */}
            {hasMediaSection && (
              <section
                aria-label="Media dan diagram proyek"
                className="border border-[#f2eeda]/12 bg-[#191919] p-6 sm:p-8"
              >
                <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
                  MEDIA & DOKUMENTASI VISUAL
                </p>

                {hasDiagrams && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    {project.architectureDiagramUrl && (
                      <a
                        className="inline-flex items-center gap-2 border border-[#f2eeda]/20 bg-[#141414] px-4 py-2.5 text-[10px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
                        href={project.architectureDiagramUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        DIAGRAM ARSITEKTUR
                        <ExternalLink
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                        />
                      </a>
                    )}
                    {project.erdDiagramUrl && (
                      <a
                        className="inline-flex items-center gap-2 border border-[#f2eeda]/20 bg-[#141414] px-4 py-2.5 text-[10px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
                        href={project.erdDiagramUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        DIAGRAM ERD
                        <ExternalLink
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                        />
                      </a>
                    )}
                  </div>
                )}

                {project.media.length > 0 && (
                  <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                    {project.media.map((item) => (
                      <li
                        className="border border-white/10 bg-[#141414] p-4"
                        key={item.id}
                      >
                        <p className="text-[9px] tracking-[0.12em] text-[#8c8a7f]">
                          {MEDIA_TYPE_LABELS[item.mediaType].toUpperCase()}
                        </p>
                        {item.caption && (
                          <p className="mt-2 text-xs normal-case leading-5 text-[#d8d4c2]">
                            {item.caption}
                          </p>
                        )}
                        <a
                          className="mt-3 inline-flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-[#e2a66f] hover:text-white"
                          href={item.url}
                          rel="noreferrer"
                          target="_blank"
                        >
                          BUKA MEDIA
                          <ExternalLink
                            aria-hidden="true"
                            className="h-3 w-3"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </div>

          {/* Sidebar Metadata */}
          <aside className="space-y-6">
            <ProjectVoteButton
              initialVotes={project.totalVotesCached}
              projectId={project.id}
            />

            {/* Academic Metadata */}
            <section className="border border-[#f2eeda]/12 bg-[#191919] p-6">
              <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
                METADATA AKADEMIK
              </p>
              <dl className="mt-5 space-y-4 text-xs normal-case">
                <div className="border-b border-white/10 pb-3">
                  <dt className="text-[9px] uppercase tracking-[0.12em] text-[#77756d]">
                    Term Akademik
                  </dt>
                  <dd className="mt-1 text-[#f2eeda]">
                    {project.academicTermLabel}
                  </dd>
                </div>
                <div className="grid grid-cols-2 gap-4 border-b border-white/10 pb-3">
                  <div>
                    <dt className="text-[9px] uppercase tracking-[0.12em] text-[#77756d]">
                      Angkatan
                    </dt>
                    <dd className="mt-1 text-[#f2eeda]">{project.angkatan}</dd>
                  </div>
                  <div>
                    <dt className="text-[9px] uppercase tracking-[0.12em] text-[#77756d]">
                      Jenjang
                    </dt>
                    <dd className="mt-1 text-[#f2eeda]">
                      {STUDY_LEVEL_LABELS[project.studyLevel]}
                    </dd>
                  </div>
                </div>
                {project.domain && (
                  <div className="border-b border-white/10 pb-3">
                    <dt className="text-[9px] uppercase tracking-[0.12em] text-[#77756d]">
                      Bidang / Domain
                    </dt>
                    <dd className="mt-1 text-[#f2eeda]">{project.domain}</dd>
                  </div>
                )}
                {project.courseName && (
                  <div>
                    <dt className="text-[9px] uppercase tracking-[0.12em] text-[#77756d]">
                      Mata Kuliah / Konteks
                    </dt>
                    <dd className="mt-1 text-[#f2eeda]">
                      {project.courseName}
                    </dd>
                  </div>
                )}
              </dl>
            </section>

            {/* Creators & Supervisors */}
            <section className="border border-[#f2eeda]/12 bg-[#191919] p-6">
              <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#ee6436]">
                <Users aria-hidden="true" className="h-3.5 w-3.5" />
                <span>KREATOR & PEMBIMBING</span>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-[9px] tracking-[0.12em] text-[#77756d]">
                    TIM KREATOR
                  </p>
                  {project.creators.length > 0 ? (
                    <ul className="mt-2.5 space-y-2.5">
                      {project.creators.map((creator) => (
                        <li
                          className="flex items-start justify-between gap-3 border border-white/10 bg-[#141414] px-3.5 py-2.5"
                          key={`${creator.id}-${creator.memberRole}`}
                        >
                          <div className="min-w-0">
                            <Link
                              className="block truncate text-xs font-medium normal-case text-[#f2eeda] underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#ff9a77] hover:decoration-[#ee6436]"
                              href={`/kreator/${encodeURIComponent(creator.id)}`}
                            >
                              {creator.name}
                            </Link>
                            <p className="mt-0.5 text-[10px] normal-case text-[#8c8a7f]">
                              {MEMBER_ROLE_LABELS[creator.memberRole]}
                              {creator.angkatan
                                ? ` · Angkatan ${creator.angkatan}`
                                : ""}
                            </p>
                          </div>
                          {creator.githubUsername && (
                            <span className="shrink-0 text-[10px] normal-case text-[#e2a66f]">
                              @{creator.githubUsername}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs normal-case text-[#c8c4b5]">
                      Komunitas Hall of Legacy
                    </p>
                  )}
                </div>

                {project.supervisors.length > 0 && (
                  <div className="border-t border-white/10 pt-4">
                    <p className="flex items-center gap-1.5 text-[9px] tracking-[0.12em] text-[#77756d]">
                      <UserCheck aria-hidden="true" className="h-3 w-3" />
                      DOSEN PEMBIMBING
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs normal-case text-[#f2eeda]">
                      {project.supervisors.map((supervisor) => (
                        <li key={supervisor}>{supervisor}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>

            {/* Repository Access & Public Links */}
            <section className="border border-[#f2eeda]/12 bg-[#191919] p-6">
              <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
                AKSES SUMBER & TAUTAN
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="border border-white/15 bg-[#141414] px-3 py-1 text-[9px] tracking-[0.12em] text-[#f2eeda]">
                  {REPO_ACCESS_LABELS[project.repoAccess]}
                </span>
                {project.licenseName && (
                  <span className="border border-white/12 px-2.5 py-1 text-[9px] normal-case text-[#c8c4b5]">
                    {project.licenseName}
                  </span>
                )}
                {project.isRepoArchived && (
                  <span className="border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 text-[9px] tracking-[0.1em] text-amber-200">
                    REPOSITORI DIARSIPKAN
                  </span>
                )}
              </div>

              {project.accessReason && (
                <p className="mt-4 border-l-2 border-white/20 pl-3 text-xs normal-case leading-5 text-[#aaa79b]">
                  {project.accessReason}
                </p>
              )}

              {hasPublicLinks ? (
                <div className="mt-5 flex flex-col gap-2.5">
                  {project.repoUrl && (
                    <a
                      className="inline-flex min-h-11 items-center justify-between border border-[#f2eeda]/20 bg-[#141414] px-4 text-[10px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
                      href={project.repoUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <span className="inline-flex items-center gap-2">
                        <GitBranch aria-hidden="true" className="h-3.5 w-3.5" />
                        SOURCE CODE / REPOSITORI
                      </span>
                      <ExternalLink
                        aria-hidden="true"
                        className="h-3.5 w-3.5"
                      />
                    </a>
                  )}
                  {project.liveDemoUrl && (
                    <div className="flex flex-col gap-2.5">
                      <a
                        className="inline-flex min-h-11 items-center justify-between border border-[#ee6436]/50 bg-[#ee6436]/12 px-4 text-[10px] tracking-[0.12em] text-[#ff9a77] transition-colors hover:bg-[#ee6436] hover:text-[#141414]"
                        href={project.liveDemoUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <span>BUKA LIVE DEMO</span>
                        <ExternalLink
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                        />
                      </a>
                      <DemoVideoPreview
                        url={project.liveDemoUrl}
                        title="PREVIEW LIVE DEMO"
                      />
                    </div>
                  )}
                  {project.videoDemoUrl && (
                    <a
                      className="inline-flex min-h-11 items-center justify-between border border-[#f2eeda]/20 bg-[#141414] px-4 text-[10px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
                      href={project.videoDemoUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Play aria-hidden="true" className="h-3.5 w-3.5" />
                        TONTON VIDEO DEMO
                      </span>
                      <ExternalLink
                        aria-hidden="true"
                        className="h-3.5 w-3.5"
                      />
                    </a>
                  )}
                </div>
              ) : (
                <div className="mt-5 flex items-start gap-2.5 border border-white/10 bg-[#141414] p-3.5 text-xs normal-case leading-5 text-[#8c8a7f]">
                  <Lock
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0"
                  />
                  <span>
                    Tautan repositori dan demo tidak dipublikasikan sesuai
                    klasifikasi akses sumber proyek ini.
                  </span>
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function ProjectDetailPage({
  params,
}: PageProps<"/hall-of-legacy/[slug]">) {
  return (
    <Suspense fallback={<ProjectDetailLoading />}>
      {params.then(({ slug }) => (
        <ProjectDetailContent slug={slug} />
      ))}
    </Suspense>
  );
}

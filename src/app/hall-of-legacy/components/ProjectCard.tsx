"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  BriefcaseBusiness,
  Code2,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Heart,
  Sparkles,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type { ProjectType } from "@prisma/client";
import type { PublicProject } from "@/lib/public-projects/project/types";
import {
  PROJECT_TYPE_LABELS,
  STUDY_LEVEL_LABELS,
} from "@/lib/public-projects/project/constants";
import { ProjectAchievementRosetteBadge } from "@/app/hall-of-legacy/[slug]/components/ProjectAchievementRosetteBadge";
import { NominationChip } from "./NominationChip";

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

export function ProjectCard({
  project,
}: {
  project: PublicProject & { ogImageUrl?: string | null };
}) {
  const [ogError, setOgError] = useState(false);
  const { Icon, label, art } = PROJECT_TYPES[project.projectType];
  const ogImage =
    !ogError && project.ogImageUrl?.trim() ? project.ogImageUrl.trim() : null;
  const awards = project.awards ?? [];
  const primaryAward = awards[0];
  const achievements = project.achievements ?? [];
  const hasLinks = Boolean(
    project.repoUrl || project.liveDemoUrl || project.videoDemoUrl,
  );
  const creatorLabel = project.members.length
    ? project.members.join(", ")
    : "Komunitas Hall of Legacy";
  const detailHref = `/hall-of-legacy/${encodeURIComponent(project.slug)}`;

  return (
    <article className="group relative flex h-full w-full min-w-0 max-w-full cursor-pointer flex-col border border-white/12 bg-[#191919] transition-colors hover:border-[#ee6436]/55 focus-within:border-[#ee6436]">
      <ProjectAchievementRosetteBadge achievements={achievements} />

      {/* Thumbnail */}
      {ogImage ? (
        <div className="relative h-36 w-full shrink-0 overflow-hidden bg-[#141414]">
          <Image
            alt={`Preview ${project.title}`}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            fill
            onError={() => setOgError(true)}
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
            src={ogImage}
            unoptimized
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#191919]/90 via-black/25 to-black/35"
          />
          <div className="relative z-10 flex h-full flex-col justify-between p-3.5">
            <div className="flex min-w-0 items-start justify-between gap-2 pr-8">
              <div className="flex max-w-full min-w-0 flex-col items-start gap-1.5">
                <NominationChip awards={awards} />
                {project.totalVotesCached > 0 && !primaryAward && (
                  <span className="inline-flex items-center gap-1 border border-white/25 bg-black/40 px-2 py-0.5 text-[9px] text-white backdrop-blur-xs">
                    <Heart
                      aria-hidden="true"
                      className="h-2.5 w-2.5 fill-current"
                    />
                    {project.totalVotesCached}
                  </span>
                )}
              </div>
            </div>
            <div className="flex min-w-0 items-end justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-flex max-w-full truncate border border-white/30 bg-black/40 px-2 py-0.5 text-[8px] tracking-[0.12em] text-white backdrop-blur-xs">
                  {label.toUpperCase()}
                </span>
                <p className="mt-1.5 font-[SCHABO,sans-serif] text-3xl leading-none text-white/95">
                  {project.angkatan}
                </p>
              </div>
              {project.totalVotesCached > 0 && primaryAward && (
                <span className="inline-flex shrink-0 items-center gap-1 border border-white/25 bg-black/40 px-2 py-0.5 text-[9px] text-white backdrop-blur-xs">
                  <Heart
                    aria-hidden="true"
                    className="h-2.5 w-2.5 fill-current"
                  />
                  {project.totalVotesCached}
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`relative isolate flex h-36 shrink-0 flex-col justify-between overflow-hidden bg-linear-to-br ${art} p-3.5`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(242,238,218,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.12)_1px,transparent_1px)] bg-size-[24px_24px] opacity-50"
          />
          <Icon
            aria-hidden="true"
            className="absolute -bottom-4 -right-3 h-28 w-28 rotate-12 text-white/15 transition-transform duration-500 group-hover:rotate-0 group-hover:scale-110"
            strokeWidth={0.8}
          />
          <div className="flex min-w-0 items-start justify-between gap-2 pr-8">
            <div className="flex max-w-full min-w-0 flex-col items-start gap-1.5">
              <NominationChip awards={awards} />
              {project.totalVotesCached > 0 && !primaryAward && (
                <span className="inline-flex items-center gap-1 border border-white/25 bg-black/25 px-2 py-0.5 text-[9px] text-white">
                  <Heart
                    aria-hidden="true"
                    className="h-2.5 w-2.5 fill-current"
                  />
                  {project.totalVotesCached}
                </span>
              )}
            </div>
          </div>
          <div className="relative z-10 flex min-w-0 items-end justify-between gap-2">
            <div className="min-w-0">
              <span className="inline-flex max-w-full truncate border border-white/30 bg-black/25 px-2 py-0.5 text-[8px] tracking-[0.12em] text-white">
                {label.toUpperCase()}
              </span>
              <p className="mt-1.5 font-[SCHABO,sans-serif] text-3xl leading-none text-white/95">
                {project.angkatan}
              </p>
            </div>
            {project.totalVotesCached > 0 && primaryAward && (
              <span className="inline-flex shrink-0 items-center gap-1 border border-white/25 bg-black/25 px-2 py-0.5 text-[9px] text-white">
                <Heart
                  aria-hidden="true"
                  className="h-2.5 w-2.5 fill-current"
                />
                {project.totalVotesCached}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Uniform compact body */}
      <div className="flex min-w-0 flex-1 flex-col p-3.5">
        <p className="truncate text-[8px] tracking-[0.11em] text-[#aaa79b]">
          {project.academicTermLabel}
          <span aria-hidden="true" className="mx-1.5 text-[#ee6436]">
            /
          </span>
          {STUDY_LEVEL_LABELS[project.studyLevel].toUpperCase()}
        </p>

        <h2
          className="mt-2 truncate font-[SCHABO,sans-serif] text-2xl uppercase leading-none text-[#f2eeda] transition-colors group-hover:text-[#ff936d]"
          title={project.title}
        >
          <Link
            className="after:absolute after:inset-0 focus:outline-none"
            href={detailHref}
          >
            {project.title}
          </Link>
        </h2>

        <p className="mt-2.5 min-h-[3.75rem] line-clamp-3 break-words text-[11px] normal-case leading-5 text-[#aaa79b]">
          {project.description}
        </p>

        <p
          className="mt-3 truncate border-t border-white/10 py-2.5 text-[10px] normal-case text-[#c8c4b5]"
          title={creatorLabel}
        >
          {creatorLabel}
        </p>

        <div className="mt-auto flex min-h-8 items-center gap-3 border-t border-white/8 pt-2.5">
          {hasLinks ? (
            <>
              {project.repoUrl && (
                <a
                  className="relative z-10 inline-flex items-center gap-1 text-[8px] tracking-widest text-[#e2a66f] transition-colors hover:text-white"
                  href={project.repoUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  REPO
                  <ExternalLink aria-hidden="true" className="h-2.5 w-2.5" />
                </a>
              )}
              {project.liveDemoUrl && (
                <a
                  className="relative z-10 inline-flex items-center gap-1 text-[8px] tracking-widest text-[#e2a66f] transition-colors hover:text-white"
                  href={project.liveDemoUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  DEMO
                  <ExternalLink aria-hidden="true" className="h-2.5 w-2.5" />
                </a>
              )}
              {project.videoDemoUrl && (
                <a
                  className="relative z-10 inline-flex items-center gap-1 text-[8px] tracking-widest text-[#e2a66f] transition-colors hover:text-white"
                  href={project.videoDemoUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  VIDEO
                  <ExternalLink aria-hidden="true" className="h-2.5 w-2.5" />
                </a>
              )}
            </>
          ) : (
            <span className="text-[8px] tracking-widest text-[#77756d]">
              AKSES TERBATAS
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

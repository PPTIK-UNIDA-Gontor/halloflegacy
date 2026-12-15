import Image from "next/image";
import { ExternalLink, Heart } from "lucide-react";
import type { OpenGraphData } from "@/lib/public-projects/media/open-graph";
import {
  PROJECT_TYPE_LABELS,
  STUDY_LEVEL_LABELS,
} from "@/lib/public-projects/project/constants";
import type { getPublicProjectBySlug } from "@/lib/public-projects/service";

type PublicProjectDetail = NonNullable<
  Awaited<ReturnType<typeof getPublicProjectBySlug>>
>;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export function ProjectDetailHeader({
  project,
  liveDemoOpenGraph,
}: {
  project: PublicProjectDetail;
  liveDemoOpenGraph: OpenGraphData | null;
}) {
  return (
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
            <span>{STUDY_LEVEL_LABELS[project.studyLevel].toUpperCase()}</span>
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
  );
}

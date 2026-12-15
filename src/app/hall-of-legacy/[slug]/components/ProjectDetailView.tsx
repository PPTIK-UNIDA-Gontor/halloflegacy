import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Play, ShieldCheck } from "lucide-react";
import { DemoVideoPreview } from "@/components/projects/DemoVideoPreview";
import { getPublicProjectBySlug } from "@/lib/public-projects/service";
import {
  loadOpenGraph,
  type OpenGraphData,
} from "@/lib/public-projects/media/open-graph";
import { resolveVideoEmbedTarget } from "@/lib/public-projects/media/video-embed";
import { ProjectDetailHeader } from "./ProjectDetailHeader";
import { ProjectAchievementsSection } from "./ProjectAchievementsSection";
import { ProjectAwardsSection } from "./ProjectAwardsSection";
import { ProjectTechStackSection } from "./ProjectTechStackSection";
import { ProjectLineageSection } from "./ProjectLineageSection";
import { ProjectMediaSection } from "./ProjectMediaSection";
import { ProjectVoteButton } from "./ProjectVoteButton";
import { ProjectAcademicMetadataCard } from "./ProjectAcademicMetadataCard";
import { ProjectAssessmentCard } from "./ProjectAssessmentCard";
import { ProjectMembersCard } from "./ProjectMembersCard";
import { ProjectAccessCard } from "./ProjectAccessCard";

const loadPublicProject = cache(getPublicProjectBySlug);

async function loadLiveDemoOpenGraph(
  url: string | null,
): Promise<OpenGraphData | null> {
  if (!url || resolveVideoEmbedTarget(url)) {
    return null;
  }
  return loadOpenGraph(url);
}

export async function ProjectDetailView({ slug }: { slug: string }) {
  const project = await loadPublicProject(slug);
  if (!project) {
    notFound();
  }

  const liveDemoOpenGraph = await loadLiveDemoOpenGraph(project.liveDemoUrl);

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

        <ProjectDetailHeader
          liveDemoOpenGraph={liveDemoOpenGraph}
          project={project}
        />

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.85fr)] lg:items-start">
          <div className="space-y-8">
            <section className="border border-[#f2eeda]/12 bg-[#191919] p-6 sm:p-8">
              <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
                DESKRIPSI KARYA
              </p>
              <div className="mt-5 whitespace-pre-wrap text-sm normal-case leading-7 text-[#d8d4c2]">
                {project.description}
              </div>
            </section>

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

            <ProjectAchievementsSection achievements={project.achievements} />
            <ProjectAwardsSection awards={project.awards} />
            <ProjectTechStackSection techStack={project.techStack} />
            <ProjectLineageSection
              continuationProjects={project.continuationProjects}
              originProjects={project.originProjects}
            />
            <ProjectMediaSection
              architectureDiagramUrl={project.architectureDiagramUrl}
              erdDiagramUrl={project.erdDiagramUrl}
              media={project.media}
            />

            <ProjectAssessmentCard projectId={project.id} />
          </div>

          <aside className="space-y-6">
            <ProjectVoteButton
              initialVotes={project.totalVotesCached}
              projectId={project.id}
            />

            <ProjectAcademicMetadataCard
              academicTermLabel={project.academicTermLabel}
              angkatan={project.angkatan}
              courseName={project.courseName}
              domain={project.domain}
              studyLevel={project.studyLevel}
              supervisors={project.supervisors}
            />

            <ProjectMembersCard
              creators={project.creators}
              supervisors={project.supervisors}
            />

            <ProjectAccessCard
              accessReason={project.accessReason}
              isRepoArchived={project.isRepoArchived}
              licenseName={project.licenseName}
              liveDemoUrl={project.liveDemoUrl}
              repoAccess={project.repoAccess}
              repoUrl={project.repoUrl}
              videoDemoUrl={project.videoDemoUrl}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}

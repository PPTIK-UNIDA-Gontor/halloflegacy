import { cache, Suspense } from "react";
import type { Metadata } from "next";
import { getPublicProjectBySlug } from "@/lib/public-projects/service";
import {
  loadOpenGraph,
  type OpenGraphData,
} from "@/lib/public-projects/media/open-graph";
import { resolveVideoEmbedTarget } from "@/lib/public-projects/media/video-embed";
import { ProjectDetailView } from "./components/ProjectDetailView";

const loadPublicProject = cache(getPublicProjectBySlug);

async function loadLiveDemoOpenGraph(
  url: string | null,
): Promise<OpenGraphData | null> {
  if (!url || resolveVideoEmbedTarget(url)) {
    return null;
  }
  return loadOpenGraph(url);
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

function ProjectDetailLoading() {
  return (
    <main className="min-h-screen bg-[#141414] px-4 pb-20 pt-36 text-xs tracking-[0.14em] text-[#aaa79b] sm:px-8">
      <div className="mx-auto max-w-6xl">MEMUAT DETAIL KARYA...</div>
    </main>
  );
}

async function ResolvedProjectDetail({
  params,
}: {
  params: PageProps<"/hall-of-legacy/[slug]">["params"];
}) {
  const { slug } = await params;
  return <ProjectDetailView slug={slug} />;
}

export const dynamic = "force-dynamic";
export default function ProjectDetailPage({
  params,
}: PageProps<"/hall-of-legacy/[slug]">) {
  return (
    <Suspense fallback={<ProjectDetailLoading />}>
      <ResolvedProjectDetail params={params} />
    </Suspense>
  );
}

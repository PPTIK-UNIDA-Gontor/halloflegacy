import { Suspense } from "react";
import type { Metadata } from 'next';
import { ProjectGallerySkeleton } from "@/components/skeletons";
import ProjectGallery from "./components/ProjectGallery";
import { getPublicProjects } from "@/lib/public-projects/service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hall of Legacy",
  description:
    "Jelajahi seluruh proyek mahasiswa yang telah diverifikasi dan diterbitkan di Hall of Legacy.",
};

async function PublishedProjects() {
  const data = await getPublicProjects();
  return <ProjectGallery data={data} />;
}

export default function HallOfLegacyPage() {
  return (
    <Suspense fallback={<ProjectGallerySkeleton />}>
      <PublishedProjects />
    </Suspense>
  );
}

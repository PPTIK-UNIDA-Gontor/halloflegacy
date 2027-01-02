import { Suspense } from "react";
import type { Metadata } from "next";
import { TechStackAtlasSkeleton } from "@/components/skeletons";
import { getTechStackAtlasData } from "@/lib/public-projects/tech-stack-atlas/server";
import TechStackAtlas from "./components/TechStackAtlas";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tech Stack",
  description:
    "Lihat teknologi, bahasa pemrograman, framework, database, dan tools infrastruktur yang digunakan dalam ekosistem Hall of Legacy.",
};

async function TechStackAtlasContent() {
  const data = await getTechStackAtlasData();
  return <TechStackAtlas data={data} />;
}

export default function TechStackPage() {
  return (
    <Suspense fallback={<TechStackAtlasSkeleton />}>
      <TechStackAtlasContent />
    </Suspense>
  );
}

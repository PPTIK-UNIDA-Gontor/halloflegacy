import "server-only";

import { getPublicProjects } from "@/lib/public-projects/service";
import { getTechStackAtlasData } from "@/lib/public-projects/tech-stack-atlas/server";
import { mapPilarItOverview, type PilarItOverviewData } from "@/lib/public-projects/pilar-it/mapper";

export async function getPilarItOverview(): Promise<PilarItOverviewData> {
  const [atlas, gallery] = await Promise.all([
    getTechStackAtlasData(),
    getPublicProjects(),
  ]);

  return mapPilarItOverview(
    atlas,
    gallery.projects,
    gallery.stats.projectTypes,
  );
}

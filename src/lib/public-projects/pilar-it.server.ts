import "server-only";

import { getPublicProjects } from "./service";
import { getTechStackAtlasData } from "./tech-stack-atlas";
import { mapPilarItOverview, type PilarItOverviewData } from "./pilar-it";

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

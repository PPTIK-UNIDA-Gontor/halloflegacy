import { ExternalLink } from "lucide-react";
import type { MediaType } from "@prisma/client";
import type { getPublicProjectBySlug } from "@/lib/public-projects/service";

type ProjectMedia = NonNullable<
  Awaited<ReturnType<typeof getPublicProjectBySlug>>
>["media"];

const MEDIA_TYPE_LABELS: Record<MediaType, string> = {
  SCREENSHOT: "Screenshot",
  EMBED_3D: "Tampilan Interaktif",
  ARCHITECTURE: "Diagram Arsitektur",
  ERD: "Entity Relationship Diagram",
};

export function ProjectMediaSection({
  architectureDiagramUrl,
  erdDiagramUrl,
  media,
}: {
  architectureDiagramUrl: string | null;
  erdDiagramUrl: string | null;
  media: ProjectMedia;
}) {
  const hasDiagrams = Boolean(architectureDiagramUrl || erdDiagramUrl);
  if (media.length === 0 && !hasDiagrams) {
    return null;
  }

  return (
    <section
      aria-label="Media dan diagram proyek"
      className="border border-[#f2eeda]/12 bg-[#191919] p-6 sm:p-8"
    >
      <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
        MEDIA & DOKUMENTASI VISUAL
      </p>

      {hasDiagrams && (
        <div className="mt-5 flex flex-wrap gap-3">
          {architectureDiagramUrl && (
            <a
              className="inline-flex items-center gap-2 border border-[#f2eeda]/20 bg-[#141414] px-4 py-2.5 text-[10px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
              href={architectureDiagramUrl}
              rel="noreferrer"
              target="_blank"
            >
              DIAGRAM ARSITEKTUR
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          )}
          {erdDiagramUrl && (
            <a
              className="inline-flex items-center gap-2 border border-[#f2eeda]/20 bg-[#141414] px-4 py-2.5 text-[10px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
              href={erdDiagramUrl}
              rel="noreferrer"
              target="_blank"
            >
              DIAGRAM ERD
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      )}

      {media.length > 0 && (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {media.map((item) => (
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
                <ExternalLink aria-hidden="true" className="h-3 w-3" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

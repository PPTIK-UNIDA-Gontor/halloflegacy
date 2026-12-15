import Link from "next/link";
import { ArrowUpRight, GitBranch } from "lucide-react";
import { LINEAGE_RELATION_LABELS } from "@/lib/projects/shared/lineage";
import type { PublicProjectLineageItem } from "@/lib/public-projects/project/types";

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

export function ProjectLineageSection({
  originProjects,
  continuationProjects,
}: {
  originProjects: PublicProjectLineageItem[];
  continuationProjects: PublicProjectLineageItem[];
}) {
  if (originProjects.length === 0 && continuationProjects.length === 0) {
    return null;
  }

  return (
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
          items={originProjects}
          title="Terinspirasi dari / Dibangun dari"
        />
        <LineageListBlock items={continuationProjects} title="Karya lanjutan" />
      </div>
    </section>
  );
}

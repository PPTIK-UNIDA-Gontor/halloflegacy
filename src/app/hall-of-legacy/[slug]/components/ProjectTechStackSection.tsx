import Link from "next/link";
import { Layers } from "lucide-react";
import { groupTechStackByCategory } from "@/lib/projects/shared/tech-stack";
import type { getPublicProjectBySlug } from "@/lib/public-projects/service";

type ProjectTechStack = NonNullable<
  Awaited<ReturnType<typeof getPublicProjectBySlug>>
>["techStack"];

export function ProjectTechStackSection({
  techStack,
}: {
  techStack: ProjectTechStack;
}) {
  const techGroups = groupTechStackByCategory(techStack);
  if (techGroups.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Tech stack proyek"
      className="border border-[#f2eeda]/12 bg-[#191919] p-6 sm:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
          TECH STACK
        </p>
        <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-[#8c8a7f]">
          <Layers aria-hidden="true" className="h-3.5 w-3.5" />
          {techStack.length} TEKNOLOGI
        </span>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {techGroups.map((group) => (
          <div
            className="border border-white/10 bg-[#141414] p-4"
            key={group.category}
          >
            <p className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
              {group.label.toUpperCase()}
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {group.items.map((tech) => (
                <li key={tech.id}>
                  <Link
                    className="inline-flex items-center gap-1.5 border border-[#f2eeda]/15 bg-[#1b1b1b] px-3 py-1.5 text-xs normal-case text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
                    href={`/tech-stack?tech=${encodeURIComponent(tech.slug)}`}
                  >
                    <span className="text-[9px] uppercase tracking-[0.08em] text-[#ee6436]">
                      {group.shortLabel}
                    </span>
                    <span aria-hidden="true" className="text-white/25">
                      ·
                    </span>
                    <span>{tech.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

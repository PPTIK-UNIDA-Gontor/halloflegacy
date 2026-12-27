"use client";

import { Award } from "lucide-react";
import type { PublicProject } from "@/lib/public-projects/project/types";
import { ALL_AWARD_META } from "@/lib/projects/shared/awards";

export function NominationChip({
  awards,
}: {
  awards: NonNullable<PublicProject["awards"]>;
}) {
  if (awards.length === 0) {
    return null;
  }

  const primary = awards[0];
  const primaryLabel = ALL_AWARD_META[primary.awardType].label;
  const extraCount = awards.length > 1 ? awards.length - 1 : 0;
  const fullList = awards
    .map((item) => ALL_AWARD_META[item.awardType].label)
    .join(" · ");

  return (
    <span
      className="inline-flex max-w-full min-w-0 items-center gap-1.5 border border-amber-300/40 bg-black/55 px-2.5 py-1 text-[9px] uppercase tracking-widest text-amber-100 backdrop-blur-xs sm:max-w-56"
      title={`Nominasi: ${fullList}`}
    >
      <Award aria-hidden="true" className="h-3 w-3 shrink-0" />
      <span className="truncate">Nominasi · {primaryLabel}</span>
      {extraCount > 0 && <span className="shrink-0">+{extraCount}</span>}
    </span>
  );
}

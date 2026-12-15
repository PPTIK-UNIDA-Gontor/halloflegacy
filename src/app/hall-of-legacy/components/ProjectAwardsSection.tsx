import { Award } from "lucide-react";
import { ALL_AWARD_META } from "@/lib/projects/shared/awards";
import type { getPublicProjectBySlug } from "@/lib/public-projects/service";

type ProjectAwards = NonNullable<
  Awaited<ReturnType<typeof getPublicProjectBySlug>>
>["awards"];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export function ProjectAwardsSection({ awards }: { awards: ProjectAwards }) {
  if (awards.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Nominasi sistem dari penilaian pengguna"
      className="border border-amber-300/25 bg-[#191919] p-6 sm:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-amber-300">
          <Award aria-hidden="true" className="h-3.5 w-3.5" />
          NOMINASI SISTEM DARI PENGGUNA
        </div>
        <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
          {awards.length} NOMINASI
        </span>
      </div>
      <p className="mt-2.5 text-[11px] normal-case leading-5 text-[#8c8a7f]">
        Nominasi diberikan otomatis oleh sistem berdasarkan penilaian pengguna
        login dan vote tervalidasi — bukan dipilih langsung oleh moderator.
      </p>

      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {awards.map((award) => {
          const meta = ALL_AWARD_META[award.awardType];
          return (
            <li
              className="border border-white/12 bg-[#141414] p-4"
              key={award.id}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 border border-amber-300/35 bg-amber-300/10 px-2.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-amber-200">
                  <Award aria-hidden="true" className="h-3 w-3" />
                  {meta.label}
                </span>
                {award.periodLabel && (
                  <span className="text-[10px] normal-case text-[#c8c4b5]">
                    {award.periodLabel}
                  </span>
                )}
              </div>
              <p className="mt-2.5 text-xs normal-case leading-5 text-[#aaa79b]">
                {award.notes ?? meta.description}
              </p>
              <p className="mt-2 text-[10px] tracking-[0.11em] text-[#77756d]">
                {award.assessmentScore !== null && award.assessorCount !== null
                  ? `RATA-RATA PENILAIAN ${award.assessmentScore
                      .toFixed(2)
                      .replace(".", ",")}/5 · ${award.assessorCount} PENILAI · `
                  : award.validatedVotes !== null
                    ? `${award.validatedVotes} VOTE TERVALIDASI · `
                    : ""}
                DINILAI SISTEM {formatDate(award.awardedAt).toUpperCase()}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

import { ExternalLink, ShieldCheck, Trophy } from "lucide-react";
import {
  PROJECT_ACHIEVEMENT_CATEGORY_LABELS,
  PROJECT_ACHIEVEMENT_LEVEL_LABELS,
} from "@/lib/projects/shared/achievements";
import type { PublicProjectAchievementItem } from "@/lib/public-projects/project/types";

function formatMonth(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export function ProjectAchievementsSection({
  achievements,
}: {
  achievements: PublicProjectAchievementItem[];
}) {
  if (achievements.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Penghargaan eksternal terverifikasi dosen"
      className="border border-amber-300/30 bg-[#191919] p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-amber-300">
          <Trophy aria-hidden="true" className="h-3.5 w-3.5" />
          PENGHARGAAN EKSTERNAL
        </div>
        <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
          {achievements.length} PENGHARGAAN
        </span>
      </div>
      <p className="mt-2.5 text-[11px] normal-case leading-5 text-[#8c8a7f]">
        Penghargaan dari pihak eksternal yang bukti dan statusnya telah diperiksa
        serta diverifikasi oleh dosen.
      </p>

      <ul className="mt-5 space-y-3">
        {achievements.map((achievement) => (
          <li
            className="border border-white/12 bg-[#141414] p-4 sm:p-5"
            key={achievement.id}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 border border-amber-300/35 bg-amber-300/10 px-2.5 py-1 text-[9px] uppercase tracking-[0.12em] text-amber-200">
                  <Trophy aria-hidden="true" className="h-3 w-3" />
                  {achievement.placementLabel}
                </span>
                <h3 className="mt-3 text-base font-semibold normal-case leading-6 text-[#f2eeda]">
                  {achievement.title}
                </h3>
                <p className="mt-1 text-xs normal-case leading-5 text-[#aaa79b]">
                  {achievement.organizer} ·{" "}
                  {PROJECT_ACHIEVEMENT_CATEGORY_LABELS[achievement.category]}{" "}
                  · {PROJECT_ACHIEVEMENT_LEVEL_LABELS[achievement.level]} ·{" "}
                  {formatMonth(achievement.awardedAt)}
                </p>
              </div>
              <a
                className="inline-flex shrink-0 items-center gap-1.5 border border-amber-300/40 px-3 py-2 text-[10px] font-semibold tracking-[0.11em] text-amber-200 transition-colors hover:bg-amber-300/10"
                href={achievement.evidenceUrl}
                rel="noreferrer"
                target="_blank"
              >
                LIHAT BUKTI
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </div>

            {achievement.description && (
              <p className="mt-3 text-sm normal-case leading-6 text-[#c8c4b5]">
                {achievement.description}
              </p>
            )}

            <p className="mt-3 inline-flex items-center gap-1.5 text-[10px] tracking-[0.11em] text-emerald-200/90">
              <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
              TERVERIFIKASI DOSEN
              {achievement.lecturerReviewedAt
                ? ` · ${formatDate(achievement.lecturerReviewedAt).toUpperCase()}`
                : ""}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

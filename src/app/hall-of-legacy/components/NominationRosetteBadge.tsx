import { Award } from "lucide-react";
import { ALL_AWARD_META } from "@/lib/projects/shared/awards";
import type { AwardType } from "@prisma/client";

type AwardBadgeItem = {
  id: string;
  awardType: AwardType;
};

export function NominationRosetteBadge({
  awards,
}: {
  awards: AwardBadgeItem[];
}) {
  if (awards.length === 0) {
    return null;
  }

  const primary = awards[0];
  const extraCount = awards.length > 1 ? awards.length - 1 : 0;
  const primaryLabel = ALL_AWARD_META[primary.awardType].label;
  const fullList = awards
    .map((item) => ALL_AWARD_META[item.awardType].label)
    .join(" · ");

  const scallops = Array.from({ length: 18 }, (_, i) => {
    const angle = (i * 360) / 18;
    const rad = (angle * Math.PI) / 180;
    const cx = 60 + Math.cos(rad) * 43;
    const cy = 54 + Math.sin(rad) * 43;
    return { cx, cy, key: i };
  });

  return (
    <div
      aria-label={`Nominasi: ${fullList}`}
      className="pointer-events-none absolute -top-5 -right-4 z-30 flex rotate-12 flex-col items-center transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105 sm:-top-6 sm:-right-5"
      title={fullList}
    >
      <div className="relative h-24 w-24 drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)] sm:h-28 sm:w-28">
        <svg
          aria-hidden="true"
          className="h-full w-full overflow-visible"
          viewBox="0 0 120 132"
        >
          <defs>
            <linearGradient
              id="goldRibbonLeft"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#f6d365" />
              <stop offset="55%" stopColor="#c89228" />
              <stop offset="100%" stopColor="#7c530c" />
            </linearGradient>
            <linearGradient
              id="goldRibbonRight"
              x1="100%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#ffe38a" />
              <stop offset="55%" stopColor="#ba821d" />
              <stop offset="100%" stopColor="#6e4808" />
            </linearGradient>
            <radialGradient id="goldMedalFace" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#fff0ad" />
              <stop offset="35%" stopColor="#e3b13c" />
              <stop offset="78%" stopColor="#a87416" />
              <stop offset="100%" stopColor="#6c4507" />
            </radialGradient>
            <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff4bd" />
              <stop offset="50%" stopColor="#d49e2a" />
              <stop offset="100%" stopColor="#7d520b" />
            </linearGradient>
          </defs>

          {/* Riben kiri & kanan */}
          <polygon
            fill="url(#goldRibbonLeft)"
            points="36,84 22,128 38,118 52,128 56,88"
          />
          <polygon
            fill="url(#goldRibbonRight)"
            points="84,84 98,128 82,118 68,128 64,88"
          />

          {/* Kelopak / tepi berombak rosette */}
          {scallops.map(({ cx, cy, key }) => (
            <circle
              cx={cx}
              cy={cy}
              fill="url(#goldRim)"
              key={key}
              r="9.5"
              stroke="#5a3805"
              strokeWidth="1.2"
            />
          ))}

          {/* Cincin & permukaan pingat */}
          <circle
            cx="60"
            cy="54"
            fill="url(#goldMedalFace)"
            r="39"
            stroke="#fff1b8"
            strokeOpacity="0.7"
            strokeWidth="1.5"
          />
          <circle
            cx="60"
            cy="54"
            fill="#191919"
            fillOpacity="0.92"
            r="31"
            stroke="#e5b443"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />

          {/* Kalungan laurel halus di dalam */}
          <path
            d="M37 64 C31 53, 35 38, 46 31"
            fill="none"
            stroke="#e5b443"
            strokeLinecap="round"
            strokeWidth="1.6"
          />
          <path
            d="M83 64 C89 53, 85 38, 74 31"
            fill="none"
            stroke="#e5b443"
            strokeLinecap="round"
            strokeWidth="1.6"
          />
          <path
            d="M35 58 L31 56 M34 51 L30 50 M37 44 L33 42 M41 38 L38 35"
            stroke="#f5d16c"
            strokeLinecap="round"
            strokeWidth="1.4"
          />
          <path
            d="M85 58 L89 56 M86 51 L90 50 M83 44 L87 42 M79 38 L82 35"
            stroke="#f5d16c"
            strokeLinecap="round"
            strokeWidth="1.4"
          />
        </svg>

        {/* Isi tengah pingat */}
        <div className="pointer-events-none absolute inset-0 flex -translate-y-2 flex-col items-center justify-center px-4 text-center">
          <Award
            aria-hidden="true"
            className="h-4 w-4 text-amber-300 sm:h-5 sm:w-5"
          />
          <span className="mt-0.5 line-clamp-2 text-[7px] font-bold uppercase leading-[1.15] tracking-[0.06em] text-[#f2eeda] sm:text-[8px]">
            {primaryLabel}
          </span>
          {extraCount > 0 && (
            <span className="mt-0.5 rounded bg-amber-300 px-1 text-[7px] font-extrabold leading-tight text-[#141414]">
              +{extraCount}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

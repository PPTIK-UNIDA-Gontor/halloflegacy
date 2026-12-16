import { Trophy } from "lucide-react";
import type { ProjectAchievementLevel } from "@prisma/client";
import {
  getPrimaryProjectAchievement,
  getProjectAchievementMedal,
  type ProjectAchievementMedalTier,
} from "@/lib/projects/shared/achievements";

type AchievementRosetteItem = {
  id: string;
  title: string;
  organizer: string;
  level: ProjectAchievementLevel;
  placementLabel: string;
  placementRank: number | null;
  awardedAt: string;
};

type MedalPalette = {
  ribbonLeft: [string, string, string];
  ribbonRight: [string, string, string];
  face: [string, string, string, string];
  rim: [string, string, string];
  edge: string;
  faceStroke: string;
  innerRing: string;
  laurel: string;
  iconClass: string;
};

const MEDAL_PALETTES: Record<ProjectAchievementMedalTier, MedalPalette> = {
  GOLD: {
    ribbonLeft: ["#f6d365", "#c89228", "#7c530c"],
    ribbonRight: ["#ffe38a", "#ba821d", "#6e4808"],
    face: ["#fff0ad", "#e3b13c", "#a87416", "#6c4507"],
    rim: ["#fff4bd", "#d49e2a", "#7d520b"],
    edge: "#5a3805",
    faceStroke: "#fff1b8",
    innerRing: "#e5b443",
    laurel: "#f5d16c",
    iconClass: "text-amber-300",
  },
  SILVER: {
    ribbonLeft: ["#e8edf2", "#9aa7b4", "#5f6b78"],
    ribbonRight: ["#f6f8fa", "#aeb9c6", "#6b7684"],
    face: ["#ffffff", "#d7dee6", "#9fb0c1", "#647586"],
    rim: ["#ffffff", "#cbd6e2", "#7f8fa3"],
    edge: "#45515f",
    faceStroke: "#f4f7fa",
    innerRing: "#b9c6d4",
    laurel: "#c3d0de",
    iconClass: "text-slate-200",
  },
  BRONZE: {
    ribbonLeft: ["#e0a06a", "#b06a34", "#6e3e1c"],
    ribbonRight: ["#f0bc85", "#c17a3d", "#7a4822"],
    face: ["#ffd9ae", "#dd9a55", "#a5632d", "#6e3f1c"],
    rim: ["#ffe3c2", "#d99a58", "#7c4a22"],
    edge: "#4d2c12",
    faceStroke: "#ffe8cc",
    innerRing: "#e0a568",
    laurel: "#eda964",
    iconClass: "text-orange-200",
  },
  STANDARD: {
    ribbonLeft: ["#8f8b7d", "#5c594f", "#33312b"],
    ribbonRight: ["#a8a390", "#6f6b5e", "#3d3b34"],
    face: ["#d6d3c8", "#9b9788", "#6f6b5e", "#45423a"],
    rim: ["#e7e2d0", "#a8a390", "#625e52"],
    edge: "#2a2822",
    faceStroke: "#e7e2d0",
    innerRing: "#a8a390",
    laurel: "#c9c3ad",
    iconClass: "text-[#e7e2d0]",
  },
};

export function ProjectAchievementRosetteBadge({
  achievements,
}: {
  achievements: AchievementRosetteItem[];
}) {
  const primary = getPrimaryProjectAchievement(achievements);

  if (!primary) {
    return null;
  }

  const medal = getProjectAchievementMedal(primary);
  const palette = MEDAL_PALETTES[medal.tier];
  const extraCount = achievements.length > 1 ? achievements.length - 1 : 0;
  const primaryRankLabel = medal.rank ? `Juara ${medal.rank}` : null;
  const primaryLabel = primaryRankLabel ?? primary.placementLabel;
  const accessibleLabel = [
    `Penghargaan eksternal terverifikasi dosen: ${primary.placementLabel} — ${primary.title} (${primary.organizer})`,
    extraCount > 0 ? `dan ${extraCount} penghargaan terverifikasi lain` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const gradientId = `achievement-medal-${primary.id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  const ribbonLeftId = `${gradientId}-ribbon-left`;
  const ribbonRightId = `${gradientId}-ribbon-right`;
  const faceId = `${gradientId}-face`;
  const rimId = `${gradientId}-rim`;

  const scallops = Array.from({ length: 18 }, (_, i) => {
    const angle = (i * 360) / 18;
    const rad = (angle * Math.PI) / 180;
    // Bulatkan ke 2 desimal agar serialisasi atribut identik antara server dan klien (hindari mismatch hidrasi).
    const cx = Math.round((60 + Math.cos(rad) * 43) * 100) / 100;
    const cy = Math.round((54 + Math.sin(rad) * 43) * 100) / 100;
    return { cx, cy, key: i };
  });

  return (
    <div
      aria-label={accessibleLabel}
      className="pointer-events-none absolute -top-5 -right-4 z-30 flex rotate-12 flex-col items-center transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105 sm:-top-6 sm:-right-5"
      title={accessibleLabel}
    >
      <div className="relative h-24 w-24 drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)] sm:h-28 sm:w-28">
        <svg
          aria-hidden="true"
          className="h-full w-full overflow-visible"
          viewBox="0 0 120 132"
        >
          <defs>
            <linearGradient
              id={ribbonLeftId}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor={palette.ribbonLeft[0]} />
              <stop offset="55%" stopColor={palette.ribbonLeft[1]} />
              <stop offset="100%" stopColor={palette.ribbonLeft[2]} />
            </linearGradient>
            <linearGradient
              id={ribbonRightId}
              x1="100%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor={palette.ribbonRight[0]} />
              <stop offset="55%" stopColor={palette.ribbonRight[1]} />
              <stop offset="100%" stopColor={palette.ribbonRight[2]} />
            </linearGradient>
            <radialGradient id={faceId} cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor={palette.face[0]} />
              <stop offset="35%" stopColor={palette.face[1]} />
              <stop offset="78%" stopColor={palette.face[2]} />
              <stop offset="100%" stopColor={palette.face[3]} />
            </radialGradient>
            <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.rim[0]} />
              <stop offset="50%" stopColor={palette.rim[1]} />
              <stop offset="100%" stopColor={palette.rim[2]} />
            </linearGradient>
          </defs>

          {/* Riben kiri & kanan */}
          <polygon
            fill={`url(#${ribbonLeftId})`}
            points="36,84 22,128 38,118 52,128 56,88"
          />
          <polygon
            fill={`url(#${ribbonRightId})`}
            points="84,84 98,128 82,118 68,128 64,88"
          />

          {/* Kelopak / tepi berombak rosette */}
          {scallops.map(({ cx, cy, key }) => (
            <circle
              cx={cx}
              cy={cy}
              fill={`url(#${rimId})`}
              key={key}
              r="9.5"
              stroke={palette.edge}
              strokeWidth="1.2"
            />
          ))}

          {/* Cincin & permukaan pingat */}
          <circle
            cx="60"
            cy="54"
            fill={`url(#${faceId})`}
            r="39"
            stroke={palette.faceStroke}
            strokeOpacity="0.7"
            strokeWidth="1.5"
          />
          <circle
            cx="60"
            cy="54"
            fill="#191919"
            fillOpacity="0.92"
            r="31"
            stroke={palette.innerRing}
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />

          {/* Kalungan laurel halus di dalam */}
          <path
            d="M37 64 C31 53, 35 38, 46 31"
            fill="none"
            stroke={palette.innerRing}
            strokeLinecap="round"
            strokeWidth="1.6"
          />
          <path
            d="M83 64 C89 53, 85 38, 74 31"
            fill="none"
            stroke={palette.innerRing}
            strokeLinecap="round"
            strokeWidth="1.6"
          />
          <path
            d="M35 58 L31 56 M34 51 L30 50 M37 44 L33 42 M41 38 L38 35"
            stroke={palette.laurel}
            strokeLinecap="round"
            strokeWidth="1.4"
          />
          <path
            d="M85 58 L89 56 M86 51 L90 50 M83 44 L87 42 M79 38 L82 35"
            stroke={palette.laurel}
            strokeLinecap="round"
            strokeWidth="1.4"
          />
        </svg>

        {/* Isi tengah pingat */}
        <div className="pointer-events-none absolute inset-0 flex -translate-y-2 flex-col items-center justify-center px-4 text-center">
          <Trophy
            aria-hidden="true"
            className={`h-4 w-4 sm:h-5 sm:w-5 ${palette.iconClass}`}
          />
          <span className="mt-0.5 line-clamp-2 text-[7px] font-bold uppercase leading-[1.15] tracking-[0.06em] text-[#f2eeda] sm:text-[8px]">
            {primaryLabel}
          </span>
          <span className="mt-0.5 text-[6px] font-semibold uppercase leading-tight tracking-[0.14em] text-[#c8c4b5]">
            {medal.tierLabel}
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

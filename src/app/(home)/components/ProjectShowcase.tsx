import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ALL_AWARD_META } from "@/lib/projects/shared/awards";
import type { PublicHomeAwardHighlight } from "@/lib/public-projects/project/types";

function formatScore(value: number) {
  return value.toFixed(1).replace(".", ",");
}

function LaurelEmblem({
  value,
  unit,
  accentClass,
  strokeColor,
}: {
  value: string;
  unit: string;
  accentClass: string;
  strokeColor: string;
}) {
  return (
    <div className="relative mx-auto flex h-24 w-40 items-center justify-center">
      <svg
        aria-hidden="true"
        className="h-full w-full overflow-visible"
        fill="none"
        viewBox="0 0 180 96"
      >
        {/* Left laurel arc */}
        <path
          d="M52 78 C28 66, 22 38, 42 16"
          stroke={strokeColor}
          strokeLinecap="round"
          strokeWidth="1.25"
        />
        <g fill={strokeColor}>
          <ellipse cx="44" cy="73" rx="6.5" ry="2.6" transform="rotate(24 44 73)" />
          <ellipse cx="34" cy="64" rx="6.5" ry="2.6" transform="rotate(42 34 64)" />
          <ellipse cx="28" cy="52" rx="6.5" ry="2.6" transform="rotate(64 28 52)" />
          <ellipse cx="27" cy="40" rx="6.2" ry="2.4" transform="rotate(86 27 40)" />
          <ellipse cx="31" cy="28" rx="6" ry="2.3" transform="rotate(110 31 28)" />
          <ellipse cx="38" cy="18" rx="5.5" ry="2.1" transform="rotate(132 38 18)" />
          <ellipse cx="48" cy="66" rx="5.5" ry="2.2" transform="rotate(-22 48 66)" />
          <ellipse cx="40" cy="56" rx="5.5" ry="2.2" transform="rotate(-8 40 56)" />
          <ellipse cx="36" cy="44" rx="5.5" ry="2.1" transform="rotate(12 36 44)" />
          <ellipse cx="38" cy="32" rx="5.2" ry="2" transform="rotate(32 38 32)" />
          <ellipse cx="44" cy="22" rx="4.8" ry="1.9" transform="rotate(52 44 22)" />
        </g>

        {/* Right laurel arc */}
        <path
          d="M128 78 C152 66, 158 38, 138 16"
          stroke={strokeColor}
          strokeLinecap="round"
          strokeWidth="1.25"
        />
        <g fill={strokeColor}>
          <ellipse cx="136" cy="73" rx="6.5" ry="2.6" transform="rotate(-24 136 73)" />
          <ellipse cx="146" cy="64" rx="6.5" ry="2.6" transform="rotate(-42 146 64)" />
          <ellipse cx="152" cy="52" rx="6.5" ry="2.6" transform="rotate(-64 152 52)" />
          <ellipse cx="153" cy="40" rx="6.2" ry="2.4" transform="rotate(-86 153 40)" />
          <ellipse cx="149" cy="28" rx="6" ry="2.3" transform="rotate(-110 149 28)" />
          <ellipse cx="142" cy="18" rx="5.5" ry="2.1" transform="rotate(-132 142 18)" />
          <ellipse cx="132" cy="66" rx="5.5" ry="2.2" transform="rotate(22 132 66)" />
          <ellipse cx="140" cy="56" rx="5.5" ry="2.2" transform="rotate(8 140 56)" />
          <ellipse cx="144" cy="44" rx="5.5" ry="2.1" transform="rotate(-12 144 44)" />
          <ellipse cx="142" cy="32" rx="5.2" ry="2" transform="rotate(-32 142 32)" />
          <ellipse cx="136" cy="22" rx="4.8" ry="1.9" transform="rotate(-52 136 22)" />
        </g>

        {/* Bottom crossed stem tie */}
        <path
          d="M72 84 L108 84"
          stroke={strokeColor}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <circle cx="90" cy="84" fill={strokeColor} r="2" />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-1 text-center">
        <span
          className={`font-[SCHABO,sans-serif] text-[2.6rem] font-medium leading-none tracking-tight ${accentClass}`}
        >
          {value}
        </span>
        <span className="mt-1 text-[8px] tracking-[0.22em] text-[#a69f88]">
          {unit}
        </span>
      </div>
    </div>
  );
}

export default function ProjectShowcase({
  nominations = [],
  loading = false,
}: {
  nominations?: PublicHomeAwardHighlight[];
  loading?: boolean;
}) {
  return (
    <section
      aria-label="Nominasi penghargaan Hall of Legacy"
      className="mx-auto w-full max-w-[2000px] px-6 pt-12 pb-24 max-[600px]:px-4 max-[600px]:pt-8 max-[600px]:pb-16"
    >
      <div className="mb-12 grid place-items-center text-center max-[600px]:mb-8">
        <h2
          className="translate-y-7 text-[clamp(3rem,9vw,8rem)] font-medium uppercase leading-[0.9] tracking-[-0.02em] font-[SCHABO,sans-serif] opacity-0 transition-[transform,opacity] duration-700 [&.is-visible]:translate-y-0 [&.is-visible]:opacity-100"
          data-reveal
        >
          Award
          <br />
          Nominations
        </h2>
      </div>

      <div className="mx-auto max-w-7xl">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                className="min-h-96 animate-pulse border border-[#d6b974]/20 bg-[#121210] p-8"
                key={item}
              />
            ))}
          </div>
        ) : nominations.length === 0 ? (
          <div className="border border-[#d6b974]/25 bg-[#121210] px-6 py-14 text-center">
            <div className="mx-auto max-w-md border border-[#d6b974]/18 px-6 py-10">
              <p className="text-[10px] tracking-[0.24em] text-[#d6b974]">
                HALL OF LEGACY // OFFICIAL SELECTION
              </p>
              <p className="mt-4 font-[SCHABO,sans-serif] text-4xl uppercase leading-none text-[#f2eeda]">
                Belum Ada Nominasi
              </p>
              <p className="mt-4 text-xs normal-case leading-6 text-[#9e9887] font-[Host_Grotesk,sans-serif]">
                Nominasi otomatis terbuka untuk karya terbit yang meraih minimal
                10 vote tervalidasi atau skor rata-rata 4,0/5 dari 3 penilai.
              </p>
              <Link
                className="mt-7 inline-flex items-center gap-2 border border-[#d6b974]/45 px-5 py-2.5 text-[10px] tracking-[0.16em] text-[#f2eeda]! transition-colors hover:border-[#d6b974] hover:bg-[#d6b974] hover:text-[#141414]!"
                href="/hall-of-legacy"
              >
                JELAJAHI ARSIP
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {nominations.map((item, index) => {
              const meta = ALL_AWARD_META[item.awardType];
              const isVoteAward = item.source === "USER_VOTE";
              const emblemValue =
                isVoteAward && item.validatedVotes !== null
                  ? String(item.validatedVotes)
                  : item.assessmentScore !== null
                    ? formatScore(item.assessmentScore)
                    : String(index + 1).padStart(2, "0");
              const emblemUnit = isVoteAward
                ? "VOTE"
                : item.assessmentScore !== null
                  ? "SKOR / 5"
                  : "NOMINEE";

              const accentText = isVoteAward
                ? "text-[#e5c267]"
                : "text-[#f2eeda]";
              const strokeColor = isVoteAward ? "#e5c267" : "#c7b992";
              const outerBorder = isVoteAward
                ? "border-[#e5c267]/45 hover:border-[#e5c267]"
                : "border-[#c7b992]/28 hover:border-[#e5c267]/75";
              const innerBorder = isVoteAward
                ? "border-[#e5c267]/25"
                : "border-[#f2eeda]/12";

              return (
                <Link
                  className={`group relative flex h-full min-w-0 flex-col bg-[#11110f] p-2 text-[#f2eeda]! transition-[transform,border-color] duration-300 border ${outerBorder} hover:-translate-y-1`}
                  href={`/hall-of-legacy/${encodeURIComponent(item.project.slug)}`}
                  key={item.id}
                >
                  {/* Engraved inner plaque frame */}
                  <div
                    className={`relative flex h-full min-w-0 flex-col justify-between border ${innerBorder} bg-[radial-gradient(circle_at_50%_18%,rgba(229,194,103,0.09),transparent_62%)] px-6 pt-7 pb-6 text-center`}
                  >
                    {/* Crisp architectural corner ticks */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t border-l border-[#e5c267]/70"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 border-t border-r border-[#e5c267]/70"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-[#e5c267]/70"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-[#e5c267]/70"
                    />

                    <div>
                      <p className="text-[9px] tracking-[0.28em] text-[#a69f88]">
                        OFFICIAL NOMINEE · {String(index + 1).padStart(2, "0")}
                      </p>

                      <div className="mt-5">
                        <LaurelEmblem
                          accentClass={accentText}
                          strokeColor={strokeColor}
                          unit={emblemUnit}
                          value={emblemValue}
                        />
                      </div>

                      <p
                        className={`mt-4 break-words text-[10px] font-semibold uppercase tracking-[0.2em] ${
                          isVoteAward ? "text-[#e5c267]" : "text-[#d9c79b]"
                        }`}
                      >
                        {meta.label}
                      </p>

                      <div
                        aria-hidden="true"
                        className="mx-auto my-5 flex items-center justify-center gap-2"
                      >
                        <span className="h-px w-10 bg-[#f2eeda]/15" />
                        <span className="h-1 w-1 rotate-45 bg-[#e5c267]/70" />
                        <span className="h-px w-10 bg-[#f2eeda]/15" />
                      </div>

                      <h3 className="break-words font-[SCHABO,sans-serif] text-[clamp(2rem,3.1vw,2.9rem)] font-medium uppercase leading-[0.92] tracking-[0.01em] text-[#f2eeda] transition-colors group-hover:text-[#e5c267]">
                        {item.project.title}
                      </h3>

                      <p className="mt-3 text-[10px] tracking-[0.16em] text-[#8f8978]">
                        ANGKATAN {item.project.angkatan}
                        {item.periodLabel ? ` · ${item.periodLabel}` : ""}
                      </p>
                    </div>

                    {/* Engraved brass footer plate */}
                    <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#f2eeda]/12 pt-4 text-[9px] tracking-[0.16em] text-[#a69f88]">
                      <span className="min-w-0 truncate text-left">
                        {isVoteAward
                          ? item.project.academicTermLabel
                          : item.assessorCount !== null
                            ? `${item.assessorCount} PENILAI · ${item.project.academicTermLabel}`
                            : item.project.academicTermLabel}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[#f2eeda] transition-colors group-hover:text-[#e5c267]">
                        KARYA
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

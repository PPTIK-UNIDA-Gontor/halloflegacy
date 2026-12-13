import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Clock, Heart, Trophy } from "lucide-react";
import type { PublicLeaderboardData } from "@/lib/ranking/service";

const POSITION_TITLE_LABELS: Record<string, string> = {
  ETERNAL_LEGEND: "Eternal Legend",
  HALL_CHAMPION: "Hall Champion",
  GRAND_LAUREATE: "Grand Laureate",
  ICONIC_LEGACY: "Iconic Legacy",
  RISING_LEGACY: "Rising Legacy",
  FEATURED_LEGACY: "Featured Legacy",
};

const VOTE_TIER_LABELS: Record<string, string> = {
  LEGENDARY: "Legendary",
  BELOVED: "Beloved",
  RESPECTED: "Respected",
  NOTICED: "Noticed",
  FIRST_APPLAUSE: "First Applause",
};

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export function LeaderboardView({ data }: { data: PublicLeaderboardData }) {
  const activePeriodId = data.scopeType === "PERIOD" ? data.scopeKey : "";

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-24 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            className="inline-flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#aaa79b] transition-colors hover:text-[#ee6436]"
            href="/hall-of-legacy"
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            KEMBALI KE HALL OF LEGACY
          </Link>
          <span className="inline-flex items-center gap-2 border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-[9px] tracking-[0.14em] text-amber-200">
            <Trophy aria-hidden="true" className="h-3.5 w-3.5" />
            PERINGKAT VOTE TERVALIDASI
          </span>
        </div>

        <header className="border-b border-[#f2eeda]/15 pb-8">
          <p className="text-[10px] tracking-[0.16em] text-[#ee6436]">
            RANKING SNAPSHOT // {data.scopeLabel.toUpperCase()}
          </p>
          <h1 className="mt-4 font-[SCHABO,sans-serif] text-[clamp(3.2rem,7.5vw,6.2rem)] uppercase leading-[0.88] tracking-tight">
            Leaderboard Karya
          </h1>
          <p className="mt-4 max-w-2xl text-sm normal-case leading-6 text-[#aaa79b]">
            Peringkat dihitung khusus dari batch vote tervalidasi (
            <code className="text-[#ddd8c2]">clicksValid</code> non-bot) hanya
            untuk karya berstatus <code className="text-[#ddd8c2]">PUBLISHED</code>.
            Nilai vote sama menempati peringkat bersama (joint rank).
          </p>

          {/* Scope switcher: GLOBAL vs PERIOD */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              className={`border px-4 py-2 text-[10px] tracking-[0.14em] transition-colors ${
                data.scopeType === "GLOBAL"
                  ? "border-[#ee6436] bg-[#ee6436] font-semibold text-[#141414]"
                  : "border-white/15 bg-[#191919] text-[#ddd8c2] hover:border-white/35"
              }`}
              href="/leaderboard"
            >
              GLOBAL
            </Link>

            {data.availablePeriods.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {data.availablePeriods.map((period) => {
                  const isActive =
                    data.scopeType === "PERIOD" && activePeriodId === period.id;
                  return (
                    <Link
                      className={`border px-3.5 py-2 text-[10px] tracking-[0.12em] transition-colors ${
                        isActive
                          ? "border-amber-300 bg-amber-300 font-semibold text-[#141414]"
                          : "border-white/15 bg-[#191919] text-[#c8c4b5] hover:border-white/35"
                      }`}
                      href={`/leaderboard?scope=PERIOD&period=${encodeURIComponent(period.id)}`}
                      key={period.id}
                    >
                      {period.label.toUpperCase()}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </header>

        {/* Active Scope Metadata Bar */}
        <section
          aria-label="Metadata peringkat aktif"
          className="mt-6 grid gap-3 border border-[#f2eeda]/12 bg-[#191919] p-5 sm:grid-cols-3"
        >
          <div>
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              SCOPE AKTIF
            </p>
            <p className="mt-1 text-sm font-semibold normal-case text-[#f2eeda]">
              {data.scopeLabel} ({data.scopeType})
            </p>
          </div>
          <div>
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              PERIODE
            </p>
            <p className="mt-1 text-sm font-semibold normal-case text-[#f2eeda]">
              {data.periodLabel ?? "Semua Periode (Lintas Term)"}
            </p>
          </div>
          <div>
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              WAKTU PEMBARUAN
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm normal-case text-[#ddd8c2]">
              <Clock aria-hidden="true" className="h-3.5 w-3.5 text-[#ee6436]" />
              {data.computedAt
                ? `${formatDateTime(data.computedAt)} WIB`
                : "Belum ada snapshot"}
            </p>
          </div>
        </section>

        {/* Ranked Entries */}
        <section aria-label="Daftar peringkat proyek" className="mt-8">
          {data.entries.length === 0 ? (
            <div className="border border-dashed border-white/15 bg-[#191919] p-12 text-center">
              <p className="text-xs tracking-[0.14em] text-amber-300">
                BELUM ADA DATA PERINGKAT
              </p>
              <p className="mt-3 text-sm normal-case text-[#aaa79b]">
                Belum ada proyek terbit yang menerima vote tervalidasi pada scope
                ini. Buka katalog Hall of Legacy untuk memberi apresiasi pada
                karya favoritmu.
              </p>
              <Link
                className="mt-6 inline-flex items-center gap-2 border border-white/20 px-5 py-2.5 text-[10px] tracking-[0.14em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
                href="/hall-of-legacy"
              >
                JELAJAHI KARYA
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <ol className="space-y-3">
              {data.entries.map((entry) => (
                <li key={entry.id}>
                  <Link
                    className="group grid items-center gap-4 border border-[#f2eeda]/12 bg-[#191919] p-5 transition-colors hover:border-[#ee6436] sm:grid-cols-[5.5rem_minmax(0,1fr)_auto]"
                    href={`/hall-of-legacy/${encodeURIComponent(entry.project.slug)}`}
                  >
                    <div className="flex items-baseline gap-2 sm:flex-col sm:gap-1">
                      <span
                        className={`font-[SCHABO,sans-serif] text-4xl leading-none ${
                          entry.rankPosition <= 3
                            ? "text-amber-300"
                            : "text-[#f2eeda]"
                        }`}
                      >
                        #{entry.rankPosition}
                      </span>
                      {entry.isJointRank && (
                        <span className="border border-amber-300/35 bg-amber-300/10 px-2 py-0.5 text-[8px] tracking-[0.12em] text-amber-200">
                          SERI
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[9px] tracking-[0.12em]">
                        <span className="border border-[#ee6436]/40 bg-[#ee6436]/10 px-2 py-0.5 text-[#ff9a77]">
                          {POSITION_TITLE_LABELS[entry.positionTitle] ??
                            entry.positionTitle}
                        </span>
                        <span className="border border-white/15 bg-[#141414] px-2 py-0.5 text-[#c8c4b5]">
                          {VOTE_TIER_LABELS[entry.voteTier] ?? entry.voteTier}
                        </span>
                        <span className="text-[#8c8a7f]">
                          ANGKATAN {entry.project.angkatan} ·{" "}
                          {entry.project.academicTermLabel.toUpperCase()}
                        </span>
                      </div>

                      <h2 className="mt-2.5 truncate font-[SCHABO,sans-serif] text-2xl uppercase text-[#f2eeda] transition-colors group-hover:text-[#ff9a77] sm:text-3xl">
                        {entry.project.title}
                      </h2>

                      <p className="mt-1 text-xs normal-case text-[#aaa79b]">
                        {entry.project.creators.length > 0
                          ? entry.project.creators.join(", ")
                          : "Komunitas Hall of Legacy"}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                      <div className="flex items-center gap-2 text-[#f2eeda]">
                        <Heart
                          aria-hidden="true"
                          className="h-4 w-4 fill-[#ee6436] text-[#ee6436]"
                        />
                        <span className="font-[SCHABO,sans-serif] text-3xl leading-none">
                          {entry.validatedVotes}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[9px] tracking-[0.12em] text-[#8c8a7f] group-hover:text-[#ff9a77]">
                        VOTE TERVALIDASI
                        <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </main>
  );
}

import {
  SkeletonBlock,
  SkeletonHeader,
  SkeletonShell,
  SkeletonTopBar,
} from "./SkeletonPrimitives";

export function LeaderboardRowSkeleton() {
  return (
    <li
      aria-hidden="true"
      className="grid items-center gap-4 border border-[#f2eeda]/12 bg-[#191919] p-5 sm:grid-cols-[5.5rem_minmax(0,1fr)_auto]"
    >
      <div className="flex items-baseline gap-2 sm:flex-col sm:gap-2">
        <SkeletonBlock className="h-10 w-12" />
        <SkeletonBlock className="h-4 w-10" />
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <SkeletonBlock className="h-5 w-28 border border-[#ee6436]/20" />
          <SkeletonBlock className="h-5 w-20 border border-white/10" />
          <SkeletonBlock className="h-3.5 w-36" />
        </div>
        <SkeletonBlock className="mt-3 h-7 w-2/3 sm:h-8" />
        <SkeletonBlock className="mt-2 h-3.5 w-44" />
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
        <SkeletonBlock className="h-9 w-16" />
        <SkeletonBlock className="h-3 w-24" />
      </div>
    </li>
  );
}

export function LeaderboardSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <SkeletonShell label="Memuat leaderboard karya...">
      <SkeletonTopBar />
      <SkeletonHeader withActions />

      {/* Active scope metadata bar */}
      <section className="mt-6 grid gap-3 border border-[#f2eeda]/12 bg-[#191919] p-5 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item}>
            <SkeletonBlock className="h-2.5 w-24" />
            <SkeletonBlock className="mt-2.5 h-4 w-44 max-w-full" />
          </div>
        ))}
      </section>

      {/* Ranked rows */}
      <ol className="mt-8 space-y-3">
        {Array.from({ length: rows }, (_, index) => (
          <LeaderboardRowSkeleton key={index} />
        ))}
      </ol>
    </SkeletonShell>
  );
}

import { SkeletonBlock } from "./SkeletonPrimitives";

export function CardListSkeleton({
  count = 3,
  label = "Memuat daftar proyek...",
}: {
  count?: number;
  label?: string;
}) {
  return (
    <div aria-busy="true" aria-live="polite" className="space-y-4" role="status">
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, index) => (
        <article
          aria-hidden="true"
          className="border border-[#f2eeda]/12 bg-[#191919] p-5 sm:p-6"
          key={index}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <SkeletonBlock className="h-5 w-24 border border-[#ee6436]/20" />
              <SkeletonBlock className="h-5 w-20 border border-white/10" />
            </div>
            <SkeletonBlock className="h-3 w-28" />
          </div>
          <SkeletonBlock className="mt-4 h-7 w-2/3 sm:w-1/2" />
          <div className="mt-2.5 space-y-1.5">
            <SkeletonBlock className="h-3.5 w-full max-w-2xl" />
            <SkeletonBlock className="h-3.5 w-4/5 max-w-xl" />
          </div>
          <div className="mt-5 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-3">
            <SkeletonBlock className="h-9 w-full border border-white/10" />
            <SkeletonBlock className="h-9 w-full border border-white/10" />
            <SkeletonBlock className="h-9 w-full border border-white/10" />
          </div>
        </article>
      ))}
    </div>
  );
}

export function CompactCardsSkeleton({
  count = 3,
  columns = 1,
  label = "Memuat data...",
}: {
  count?: number;
  columns?: 1 | 2;
  label?: string;
}) {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className={columns === 2 ? "grid gap-3 md:grid-cols-2" : "space-y-3"}
      role="status"
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, index) => (
        <div
          aria-hidden="true"
          className="border border-[#f2eeda]/12 bg-[#191919] p-4"
          key={index}
        >
          <div className="flex items-center justify-between gap-3">
            <SkeletonBlock className="h-5 w-36" />
            <SkeletonBlock className="h-5 w-16 border border-white/10" />
          </div>
          <SkeletonBlock className="mt-2.5 h-3 w-3/4" />
          <div className="mt-4 flex gap-2">
            <SkeletonBlock className="h-7 w-20 border border-white/10" />
            <SkeletonBlock className="h-7 w-20 border border-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({
  rows = 6,
  label = "Memuat tabel data...",
}: {
  rows?: number;
  label?: string;
}) {
  return (
    <div aria-busy="true" aria-live="polite" className="p-4 sm:p-5" role="status">
      <span className="sr-only">{label}</span>
      <div className="mb-4 grid grid-cols-4 gap-4 border-b border-white/10 pb-3">
        <SkeletonBlock className="h-3 w-20" />
        <SkeletonBlock className="h-3 w-16" />
        <SkeletonBlock className="h-3 w-20" />
        <SkeletonBlock className="ml-auto h-3 w-16" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: rows }, (_, index) => (
          <div
            aria-hidden="true"
            className="grid grid-cols-4 items-center gap-4 border-b border-white/6 pb-3 last:border-b-0 last:pb-0"
            key={index}
          >
            <div className="space-y-1.5">
              <SkeletonBlock className="h-3.5 w-36 max-w-full" />
              <SkeletonBlock className="h-2.5 w-44 max-w-full" />
            </div>
            <SkeletonBlock className="h-5 w-20 border border-white/10" />
            <SkeletonBlock className="h-3.5 w-24 max-w-full" />
            <div className="flex justify-end gap-2">
              <SkeletonBlock className="h-7 w-14 border border-white/10" />
              <SkeletonBlock className="h-7 w-14 border border-white/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AssessmentSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="mt-6 grid gap-6 border-t border-white/10 pt-6 lg:grid-cols-2 lg:gap-8"
      role="status"
    >
      <span className="sr-only">Memuat penilaian pengguna...</span>
      <div className="space-y-4 lg:border-r lg:border-white/10 lg:pr-8">
        {[0, 1, 2, 3].map((row) => (
          <div className="space-y-2" key={row}>
            <div className="flex justify-between">
              <SkeletonBlock className="h-3 w-36" />
              <SkeletonBlock className="h-3 w-12" />
            </div>
            <SkeletonBlock className="h-2 w-full" />
          </div>
        ))}
      </div>
      <div className="space-y-3">
        <SkeletonBlock className="h-4 w-44" />
        <SkeletonBlock className="h-20 w-full border border-white/10" />
        <SkeletonBlock className="h-10 w-36 border border-white/10" />
      </div>
    </div>
  );
}

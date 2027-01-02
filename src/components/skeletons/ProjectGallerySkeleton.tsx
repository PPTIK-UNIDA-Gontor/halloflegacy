import { SkeletonBlock, SkeletonShell } from "./SkeletonPrimitives";

export function ProjectCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="flex min-w-0 flex-col border border-[#f2eeda]/12 bg-[#191919]"
    >
      {/* Thumbnail area */}
      <div className="relative aspect-16/10 w-full overflow-hidden border-b border-white/10 bg-[#1e1e1c]">
        <SkeletonBlock className="h-full w-full" />
        <div className="absolute left-4 top-4 h-6 w-16 bg-[#141414]/70" />
        <div className="absolute bottom-4 left-4 space-y-2">
          <div className="h-5 w-24 bg-[#141414]/70" />
          <div className="h-9 w-20 bg-[#141414]/70" />
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <SkeletonBlock className="h-3 w-40" />
        <SkeletonBlock className="mt-3 h-8 w-3/4" />
        <SkeletonBlock className="mt-2.5 h-3.5 w-full" />
        <div className="mt-4 space-y-2">
          <SkeletonBlock className="h-3 w-full" />
          <SkeletonBlock className="h-3 w-11/12" />
          <SkeletonBlock className="h-3 w-2/3" />
        </div>

        {/* Metadata grid */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
          <div>
            <SkeletonBlock className="h-2.5 w-14" />
            <SkeletonBlock className="mt-2 h-3.5 w-20" />
          </div>
          <div>
            <SkeletonBlock className="h-2.5 w-16" />
            <SkeletonBlock className="mt-2 h-3.5 w-14" />
          </div>
        </div>

        <div className="mt-4">
          <SkeletonBlock className="h-2.5 w-14" />
          <SkeletonBlock className="mt-2 h-3.5 w-32" />
        </div>

        {/* Tech stack pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <SkeletonBlock className="h-6 w-14 border border-white/10" />
          <SkeletonBlock className="h-6 w-16 border border-white/10" />
          <SkeletonBlock className="h-6 w-20 border border-white/10" />
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-4">
          <SkeletonBlock className="h-3 w-28" />
          <SkeletonBlock className="h-3 w-16" />
        </div>
      </div>
    </article>
  );
}

export function ProjectGallerySkeleton({
  cardCount = 6,
}: {
  cardCount?: number;
}) {
  return (
    <SkeletonShell label="Memuat arsip karya Hall of Legacy..." maxWidth="max-w-7xl">
      {/* Header matching ProjectGallery */}
      <header className="border-b border-[#f2eeda]/15 pb-10 sm:pb-14">
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(16rem,0.7fr)] lg:items-start">
          <div className="space-y-3">
            <SkeletonBlock className="h-14 w-64 sm:h-24 sm:w-96" />
            <SkeletonBlock className="h-14 w-52 sm:h-24 sm:w-80" />
          </div>
          <div className="flex w-full max-w-md flex-col gap-6 lg:justify-self-end">
            <SkeletonBlock className="h-10 w-36 self-end border border-[#ee6436]/30" />
            <div className="space-y-2.5">
              <SkeletonBlock className="h-3.5 w-full" />
              <SkeletonBlock className="h-3.5 w-11/12" />
              <SkeletonBlock className="h-3.5 w-3/4" />
            </div>
          </div>
        </div>
      </header>

      {/* Stats row */}
      <section className="grid grid-cols-1 border-b border-[#f2eeda]/15 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            className={`py-5 ${
              item < 2
                ? "border-b border-[#f2eeda]/12 sm:border-r sm:border-b-0 sm:pr-6"
                : ""
            } ${item > 0 ? "sm:pl-6" : ""}`}
            key={item}
          >
            <SkeletonBlock className="h-2.5 w-28" />
            <SkeletonBlock className="mt-3 h-10 w-14" />
          </div>
        ))}
      </section>

      {/* Search & filter controls */}
      <div className="mt-8 border-b border-[#f2eeda]/12 pb-6">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,0.8fr))]">
          <SkeletonBlock className="h-11 w-full border border-white/10" />
          <SkeletonBlock className="h-11 w-full border border-white/10" />
          <SkeletonBlock className="h-11 w-full border border-white/10" />
          <SkeletonBlock className="h-11 w-full border border-white/10" />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <SkeletonBlock className="h-9 w-36 border border-white/10" />
          <SkeletonBlock className="h-9 w-40 border border-white/10" />
        </div>
      </div>

      {/* Counter line */}
      <div className="mb-5 mt-6">
        <SkeletonBlock className="h-3 w-48" />
      </div>

      {/* Project cards grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: cardCount }, (_, index) => (
          <ProjectCardSkeleton key={index} />
        ))}
      </section>
    </SkeletonShell>
  );
}

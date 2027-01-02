import { SkeletonBlock, SkeletonShell } from "./SkeletonPrimitives";

export function ProjectCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="flex h-full min-w-0 flex-col border border-[#f2eeda]/12 bg-[#191919]"
    >
      {/* Compact thumbnail */}
      <div className="relative h-36 w-full shrink-0 overflow-hidden border-b border-white/10 bg-[#1e1e1c]">
        <SkeletonBlock className="h-full w-full" />
        <div className="absolute left-3.5 top-3.5 h-5 w-14 bg-[#141414]/70" />
        <div className="absolute bottom-3.5 left-3.5 space-y-1.5">
          <div className="h-4 w-20 bg-[#141414]/70" />
          <div className="h-7 w-16 bg-[#141414]/70" />
        </div>
      </div>

      {/* Uniform compact body */}
      <div className="flex flex-1 flex-col p-3.5">
        <SkeletonBlock className="h-2.5 w-32" />
        <SkeletonBlock className="mt-2 h-6 w-4/5" />
        <div className="mt-2.5 space-y-1.5">
          <SkeletonBlock className="h-3 w-full" />
          <SkeletonBlock className="h-3 w-11/12" />
          <SkeletonBlock className="h-3 w-2/3" />
        </div>
        <SkeletonBlock className="mt-3 h-3 w-36 border-t border-white/10 pt-2.5" />
        <div className="mt-auto flex min-h-8 items-center gap-3 border-t border-white/8 pt-2.5">
          <SkeletonBlock className="h-2.5 w-12" />
          <SkeletonBlock className="h-2.5 w-12" />
        </div>
      </div>
    </article>
  );
}

export function ProjectGallerySkeleton({
  cardCount = 10,
}: {
  cardCount?: number;
}) {
  return (
    <SkeletonShell
      label="Memuat arsip karya Hall of Legacy..."
      maxWidth="max-w-[90rem]"
    >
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

      {/* 5-column compact project cards grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: cardCount }, (_, index) => (
          <ProjectCardSkeleton key={index} />
        ))}
      </section>
    </SkeletonShell>
  );
}

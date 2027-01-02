import {
  SkeletonBlock,
  SkeletonHeader,
  SkeletonShell,
  SkeletonTopBar,
} from "./SkeletonPrimitives";

export function ProjectDetailSkeleton() {
  return (
    <SkeletonShell label="Memuat detail karya...">
      <SkeletonTopBar />

      {/* Title & metadata */}
      <header className="border-b border-[#f2eeda]/15 pb-8">
        <div className="flex flex-wrap gap-2">
          <SkeletonBlock className="h-6 w-24 border border-[#ee6436]/25" />
          <SkeletonBlock className="h-6 w-28 border border-white/10" />
          <SkeletonBlock className="h-6 w-20 border border-white/10" />
        </div>
        <SkeletonBlock className="mt-5 h-14 w-3/4 sm:h-20" />
        <SkeletonBlock className="mt-3 h-4 w-full max-w-2xl" />
        <div className="mt-6 flex flex-wrap gap-3">
          <SkeletonBlock className="h-10 w-36 border border-white/15" />
          <SkeletonBlock className="h-10 w-36 border border-white/15" />
          <SkeletonBlock className="h-10 w-28 border border-[#ee6436]/30" />
        </div>
      </header>

      {/* Main 2-column content */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(18rem,0.85fr)]">
        <div className="space-y-6">
          <SkeletonBlock className="aspect-16/9 w-full border border-[#f2eeda]/12" />
          <div className="border border-[#f2eeda]/12 bg-[#191919] p-6">
            <SkeletonBlock className="h-3 w-36" />
            <div className="mt-4 space-y-2.5">
              <SkeletonBlock className="h-3.5 w-full" />
              <SkeletonBlock className="h-3.5 w-full" />
              <SkeletonBlock className="h-3.5 w-11/12" />
              <SkeletonBlock className="h-3.5 w-4/5" />
            </div>
          </div>
          <div className="border border-[#f2eeda]/12 bg-[#191919] p-6">
            <SkeletonBlock className="h-3 w-44" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <SkeletonBlock className="h-24 w-full border border-white/10" />
              <SkeletonBlock className="h-24 w-full border border-white/10" />
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="border border-[#f2eeda]/12 bg-[#191919] p-5">
            <SkeletonBlock className="h-3 w-28" />
            <div className="mt-4 space-y-3">
              {[0, 1, 2, 3].map((row) => (
                <div className="flex justify-between gap-4" key={row}>
                  <SkeletonBlock className="h-3 w-20" />
                  <SkeletonBlock className="h-3 w-28" />
                </div>
              ))}
            </div>
          </div>
          <div className="border border-[#f2eeda]/12 bg-[#191919] p-5">
            <SkeletonBlock className="h-3 w-24" />
            <div className="mt-4 flex flex-wrap gap-2">
              {[0, 1, 2, 3, 4].map((pill) => (
                <SkeletonBlock className="h-7 w-16 border border-white/10" key={pill} />
              ))}
            </div>
          </div>
          <div className="border border-[#f2eeda]/12 bg-[#191919] p-5">
            <SkeletonBlock className="h-3 w-32" />
            <div className="mt-4 space-y-3">
              {[0, 1].map((member) => (
                <div className="flex items-center gap-3" key={member}>
                  <SkeletonBlock className="h-9 w-9 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-1.5">
                    <SkeletonBlock className="h-3.5 w-32" />
                    <SkeletonBlock className="h-2.5 w-20" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </SkeletonShell>
  );
}

export function CreatorProfileSkeleton() {
  return (
    <SkeletonShell label="Memuat profil kreator...">
      <SkeletonTopBar />

      <section className="border border-[#f2eeda]/12 bg-[#191919] p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <SkeletonBlock className="h-20 w-20 shrink-0 rounded-full border border-[#f2eeda]/15" />
          <div className="flex-1 space-y-3">
            <SkeletonBlock className="h-3 w-28" />
            <SkeletonBlock className="h-10 w-64 max-w-full" />
            <SkeletonBlock className="h-3.5 w-full max-w-xl" />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 sm:grid-cols-4">
          {[0, 1, 2, 3].map((stat) => (
            <div key={stat}>
              <SkeletonBlock className="h-2.5 w-20" />
              <SkeletonBlock className="mt-2 h-7 w-12" />
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map((card) => (
          <div
            className="border border-[#f2eeda]/12 bg-[#191919] p-5"
            key={card}
          >
            <div className="flex items-center justify-between gap-2">
              <SkeletonBlock className="h-5 w-24 border border-white/10" />
              <SkeletonBlock className="h-3 w-20" />
            </div>
            <SkeletonBlock className="mt-3 h-7 w-3/4" />
            <div className="mt-2 space-y-1.5">
              <SkeletonBlock className="h-3 w-full" />
              <SkeletonBlock className="h-3 w-2/3" />
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3">
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="h-3 w-16" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonShell>
  );
}

export function TechStackAtlasSkeleton() {
  return (
    <SkeletonShell label="Memuat peta tech stack...">
      <SkeletonTopBar />
      <SkeletonHeader />

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((stat) => (
          <div
            className="border border-[#f2eeda]/12 bg-[#191919] p-5"
            key={stat}
          >
            <SkeletonBlock className="h-2.5 w-24" />
            <SkeletonBlock className="mt-3 h-10 w-16" />
            <SkeletonBlock className="mt-2 h-3 w-32" />
          </div>
        ))}
      </section>

      <div className="mt-8 flex flex-wrap gap-2">
        {[0, 1, 2, 3, 4].map((chip) => (
          <SkeletonBlock className="h-9 w-28 border border-white/10" key={chip} />
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)]">
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div
              className="border border-[#f2eeda]/12 bg-[#191919] p-4"
              key={item}
            >
              <SkeletonBlock className="h-2.5 w-24" />
              <SkeletonBlock className="mt-2.5 h-6 w-32" />
              <SkeletonBlock className="mt-3 h-2 w-full" />
              <SkeletonBlock className="mt-2 h-3 w-20" />
            </div>
          ))}
        </div>
        <aside className="border border-[#f2eeda]/12 bg-[#191919] p-5">
          <SkeletonBlock className="h-3 w-28" />
          <SkeletonBlock className="mt-3 h-8 w-44" />
          <div className="mt-5 space-y-3">
            {[0, 1, 2].map((row) => (
              <SkeletonBlock className="h-16 w-full border border-white/10" key={row} />
            ))}
          </div>
        </aside>
      </div>
    </SkeletonShell>
  );
}

export function PilarItSkeleton() {
  return (
    <SkeletonShell label="Memuat pilar teknologi...">
      <SkeletonTopBar />
      <SkeletonHeader />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((pillar) => (
          <div
            className="border border-[#f2eeda]/12 bg-[#191919] p-6"
            key={pillar}
          >
            <SkeletonBlock className="h-3 w-10" />
            <SkeletonBlock className="mt-3 h-8 w-28" />
            <div className="mt-3 space-y-2">
              <SkeletonBlock className="h-3 w-full" />
              <SkeletonBlock className="h-3 w-11/12" />
              <SkeletonBlock className="h-3 w-3/4" />
            </div>
            <SkeletonBlock className="mt-6 h-8 w-32 border border-white/10" />
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        {[0, 1].map((panel) => (
          <div
            className="border border-[#f2eeda]/12 bg-[#191919] p-6"
            key={panel}
          >
            <SkeletonBlock className="h-3 w-32" />
            <SkeletonBlock className="mt-3 h-9 w-56" />
            <div className="mt-4 space-y-2">
              <SkeletonBlock className="h-3.5 w-full" />
              <SkeletonBlock className="h-3.5 w-4/5" />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <SkeletonBlock className="h-20 w-full border border-white/10" />
              <SkeletonBlock className="h-20 w-full border border-white/10" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonShell>
  );
}

export function KolaborasiSkeleton() {
  return (
    <SkeletonShell label="Memuat halaman kolaborasi...">
      <SkeletonTopBar />
      <SkeletonHeader />

      {/* 3 Collaboration Paths */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <article
            className="flex flex-col justify-between border border-[#f2eeda]/12 bg-[#191919] p-6"
            key={item}
          >
            <div>
              <SkeletonBlock className="h-7 w-4/5" />
              <div className="mt-3 space-y-2">
                <SkeletonBlock className="h-3 w-full" />
                <SkeletonBlock className="h-3 w-11/12" />
                <SkeletonBlock className="h-3 w-3/4" />
              </div>
            </div>
            <SkeletonBlock className="mt-6 h-10 w-full border border-white/10" />
          </article>
        ))}
      </div>

      {/* Open projects grid */}
      <div className="mt-12">
        <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
          <SkeletonBlock className="h-3.5 w-64" />
          <SkeletonBlock className="h-3.5 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((card) => (
            <div
              className="border border-[#f2eeda]/12 bg-[#191919] p-5"
              key={card}
            >
              <div className="flex items-center justify-between gap-2">
                <SkeletonBlock className="h-5 w-24 border border-white/10" />
                <SkeletonBlock className="h-3 w-20" />
              </div>
              <SkeletonBlock className="mt-3 h-7 w-3/4" />
              <SkeletonBlock className="mt-2 h-3 w-full" />
              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3">
                <SkeletonBlock className="h-3 w-24" />
                <SkeletonBlock className="h-3 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SkeletonShell>
  );
}

export function ArsitekturTerminalSkeleton() {
  return (
    <SkeletonShell label="Memuat telemetri arsitektur...">
      <SkeletonTopBar />
      <SkeletonHeader />

      {/* 4 Telemetry Metrics */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((metric) => (
          <div
            className="border border-[#f2eeda]/12 bg-[#191919] p-5"
            key={metric}
          >
            <SkeletonBlock className="h-3 w-28" />
            <SkeletonBlock className="mt-3 h-12 w-20" />
            <SkeletonBlock className="mt-3 h-3 w-36" />
          </div>
        ))}
      </div>

      {/* Pipeline cards */}
      <div className="mt-12">
        <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
          <SkeletonBlock className="h-8 w-56" />
          <SkeletonBlock className="h-3.5 w-40" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((stage) => (
            <div
              className="border border-[#f2eeda]/12 bg-[#191919] p-6"
              key={stage}
            >
              <SkeletonBlock className="h-3 w-28" />
              <SkeletonBlock className="mt-3 h-7 w-52" />
              <div className="mt-3 space-y-2">
                <SkeletonBlock className="h-3.5 w-full" />
                <SkeletonBlock className="h-3.5 w-4/5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SkeletonShell>
  );
}

export function DewanArsitekSkeleton() {
  return (
    <SkeletonShell label="Memuat direktori Dewan Arsitek...">
      <SkeletonTopBar />
      <SkeletonHeader />

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((role) => (
          <div
            className="border border-[#f2eeda]/12 bg-[#191919] p-6"
            key={role}
          >
            <SkeletonBlock className="h-3 w-32" />
            <SkeletonBlock className="mt-3 h-7 w-4/5" />
            <div className="mt-3 space-y-2">
              <SkeletonBlock className="h-3 w-full" />
              <SkeletonBlock className="h-3 w-5/6" />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12">
        <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
          <SkeletonBlock className="h-3.5 w-40" />
          <SkeletonBlock className="h-3.5 w-24" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((creator) => (
            <div
              className="border border-[#f2eeda]/12 bg-[#191919] p-5"
              key={creator}
            >
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="mt-3 h-5 w-40" />
              <SkeletonBlock className="mt-2 h-3.5 w-52 max-w-full" />
            </div>
          ))}
        </div>
      </div>
    </SkeletonShell>
  );
}

export function ConsolePanelSkeleton({
  label = "Memuat panel...",
}: {
  label?: string;
}) {
  return (
    <SkeletonShell label={label} maxWidth="max-w-7xl">
      <div className="border-b border-[#f2eeda]/15 pb-8">
        <SkeletonBlock className="h-3 w-36" />
        <SkeletonBlock className="mt-4 h-12 w-72 max-w-full sm:h-16" />
        <SkeletonBlock className="mt-3 h-3.5 w-full max-w-xl" />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((stat) => (
          <div
            className="border border-[#f2eeda]/12 bg-[#191919] p-4"
            key={stat}
          >
            <SkeletonBlock className="h-2.5 w-20" />
            <SkeletonBlock className="mt-3 h-8 w-12" />
          </div>
        ))}
      </div>

      <div className="mt-8 space-y-4">
        {[0, 1, 2].map((card) => (
          <div
            className="border border-[#f2eeda]/12 bg-[#191919] p-6"
            key={card}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <SkeletonBlock className="h-5 w-24 border border-white/10" />
                <SkeletonBlock className="h-5 w-20 border border-white/10" />
              </div>
              <SkeletonBlock className="h-3 w-28" />
            </div>
            <SkeletonBlock className="mt-4 h-7 w-2/3" />
            <SkeletonBlock className="mt-2.5 h-3.5 w-full max-w-2xl" />
            <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
              <SkeletonBlock className="h-9 w-28 border border-white/10" />
              <SkeletonBlock className="h-9 w-28 border border-white/10" />
              <SkeletonBlock className="h-9 w-28 border border-white/10" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonShell>
  );
}

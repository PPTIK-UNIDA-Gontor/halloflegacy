import type { ReactNode } from "react";

export function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer bg-[#242422] ${className}`}
    />
  );
}

export function SkeletonShell({
  label,
  maxWidth = "max-w-6xl",
  children,
}: {
  label: string;
  maxWidth?: "max-w-6xl" | "max-w-7xl" | "max-w-[90rem]";
  children: ReactNode;
}) {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-24 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36"
      role="status"
    >
      <span className="sr-only">{label}</span>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] bg-center bg-size-[60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div className={`mx-auto ${maxWidth}`}>{children}</div>
    </main>
  );
}

export function SkeletonTopBar() {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <SkeletonBlock className="h-3.5 w-40" />
      <SkeletonBlock className="h-6 w-48 border border-[#f2eeda]/12" />
    </div>
  );
}

export function SkeletonHeader({
  withActions = false,
}: {
  withActions?: boolean;
}) {
  return (
    <header className="border-b border-[#f2eeda]/15 pb-8 sm:pb-10">
      <SkeletonBlock className="mt-4 h-14 w-72 max-w-full sm:h-20 sm:w-96" />
      <div className="mt-4 space-y-2">
        <SkeletonBlock className="h-3.5 w-full max-w-2xl" />
        <SkeletonBlock className="h-3.5 w-4/5 max-w-xl" />
      </div>
      {withActions && (
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <SkeletonBlock className="h-9 w-24 border border-[#f2eeda]/12" />
          <SkeletonBlock className="h-9 w-36 border border-[#f2eeda]/12" />
          <SkeletonBlock className="h-9 w-36 border border-[#f2eeda]/12" />
        </div>
      )}
    </header>
  );
}

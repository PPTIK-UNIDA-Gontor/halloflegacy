import { ExternalLink, GitBranch, Lock, Play } from "lucide-react";
import { DemoVideoPreview } from "@/components/projects/DemoVideoPreview";
import { REPO_ACCESS_LABELS } from "@/lib/public-projects/project/constants";
import type { getPublicProjectBySlug } from "@/lib/public-projects/service";

type PublicProjectDetail = NonNullable<
  Awaited<ReturnType<typeof getPublicProjectBySlug>>
>;

export function ProjectAccessCard({
  repoAccess,
  licenseName,
  isRepoArchived,
  accessReason,
  repoUrl,
  liveDemoUrl,
  videoDemoUrl,
}: {
  repoAccess: PublicProjectDetail["repoAccess"];
  licenseName: string | null;
  isRepoArchived: boolean;
  accessReason: string | null;
  repoUrl: string | null;
  liveDemoUrl: string | null;
  videoDemoUrl: string | null;
}) {
  const hasPublicLinks = Boolean(repoUrl || liveDemoUrl || videoDemoUrl);

  return (
    <section className="border border-[#f2eeda]/12 bg-[#191919] p-6">
      <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
        AKSES SUMBER & TAUTAN
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="border border-white/15 bg-[#141414] px-3 py-1 text-[9px] tracking-[0.12em] text-[#f2eeda]">
          {REPO_ACCESS_LABELS[repoAccess]}
        </span>
        {licenseName && (
          <span className="border border-white/12 px-2.5 py-1 text-[9px] normal-case text-[#c8c4b5]">
            {licenseName}
          </span>
        )}
        {isRepoArchived && (
          <span className="border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 text-[9px] tracking-[0.1em] text-amber-200">
            REPOSITORI DIARSIPKAN
          </span>
        )}
      </div>

      {accessReason && (
        <p className="mt-4 border-l-2 border-white/20 pl-3 text-xs normal-case leading-5 text-[#aaa79b]">
          {accessReason}
        </p>
      )}

      {hasPublicLinks ? (
        <div className="mt-5 flex flex-col gap-2.5">
          {repoUrl && (
            <a
              className="inline-flex min-h-11 items-center justify-between border border-[#f2eeda]/20 bg-[#141414] px-4 text-[10px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
              href={repoUrl}
              rel="noreferrer"
              target="_blank"
            >
              <span className="inline-flex items-center gap-2">
                <GitBranch aria-hidden="true" className="h-3.5 w-3.5" />
                SOURCE CODE / REPOSITORI
              </span>
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          )}
          {liveDemoUrl && (
            <div className="flex flex-col gap-2.5">
              <a
                className="inline-flex min-h-11 items-center justify-between border border-[#ee6436]/50 bg-[#ee6436]/12 px-4 text-[10px] tracking-[0.12em] text-[#ff9a77] transition-colors hover:bg-[#ee6436] hover:text-[#141414]"
                href={liveDemoUrl}
                rel="noreferrer"
                target="_blank"
              >
                <span>BUKA LIVE DEMO</span>
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
              <DemoVideoPreview url={liveDemoUrl} title="PREVIEW LIVE DEMO" />
            </div>
          )}
          {videoDemoUrl && (
            <a
              className="inline-flex min-h-11 items-center justify-between border border-[#f2eeda]/20 bg-[#141414] px-4 text-[10px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
              href={videoDemoUrl}
              rel="noreferrer"
              target="_blank"
            >
              <span className="inline-flex items-center gap-2">
                <Play aria-hidden="true" className="h-3.5 w-3.5" />
                TONTON VIDEO DEMO
              </span>
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      ) : (
        <div className="mt-5 flex items-start gap-2.5 border border-white/10 bg-[#141414] p-3.5 text-xs normal-case leading-5 text-[#8c8a7f]">
          <Lock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Tautan repositori dan demo tidak dipublikasikan sesuai klasifikasi
            akses sumber proyek ini.
          </span>
        </div>
      )}
    </section>
  );
}

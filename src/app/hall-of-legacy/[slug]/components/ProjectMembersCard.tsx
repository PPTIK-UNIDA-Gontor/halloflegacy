import Link from "next/link";
import { UserCheck, Users } from "lucide-react";
import type { ProjectMemberRole } from "@prisma/client";
import type { getPublicProjectBySlug } from "@/lib/public-projects/service";

type ProjectCreators = NonNullable<
  Awaited<ReturnType<typeof getPublicProjectBySlug>>
>["creators"];

const MEMBER_ROLE_LABELS: Record<ProjectMemberRole, string> = {
  CREATOR: "Penginisiasi",
  CONTRIBUTOR: "Kolaborator",
  SUPERVISOR: "Pembimbing",
};

export function ProjectMembersCard({
  creators,
  supervisors,
}: {
  creators: ProjectCreators;
  supervisors: string[];
}) {
  return (
    <section className="border border-[#f2eeda]/12 bg-[#191919] p-6">
      <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#ee6436]">
        <Users aria-hidden="true" className="h-3.5 w-3.5" />
        <span>KREATOR & PEMBIMBING</span>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <p className="text-[9px] tracking-[0.12em] text-[#77756d]">
            TIM KREATOR
          </p>
          {creators.length > 0 ? (
            <ul className="mt-2.5 space-y-2.5">
              {creators.map((creator) => (
                <li
                  className="flex items-start justify-between gap-3 border border-white/10 bg-[#141414] px-3.5 py-2.5"
                  key={`${creator.id}-${creator.memberRole}`}
                >
                  <div className="min-w-0">
                    <Link
                      className="block truncate text-xs font-medium normal-case text-[#f2eeda] underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#ff9a77] hover:decoration-[#ee6436]"
                      href={`/kreator/${encodeURIComponent(creator.id)}`}
                    >
                      {creator.name}
                    </Link>
                    <p className="mt-0.5 text-[10px] normal-case text-[#8c8a7f]">
                      {MEMBER_ROLE_LABELS[creator.memberRole]}
                      {creator.angkatan
                        ? ` · Angkatan ${creator.angkatan}`
                        : ""}
                    </p>
                  </div>
                  {creator.githubUsername && (
                    <span className="shrink-0 text-[10px] normal-case text-[#e2a66f]">
                      @{creator.githubUsername}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs normal-case text-[#c8c4b5]">
              Komunitas Hall of Legacy
            </p>
          )}
        </div>

        {supervisors.length > 0 && (
          <div className="border-t border-white/10 pt-4">
            <p className="flex items-center gap-1.5 text-[9px] tracking-[0.12em] text-[#77756d]">
              <UserCheck aria-hidden="true" className="h-3 w-3" />
              DOSEN PEMBIMBING
            </p>
            <ul className="mt-2 space-y-1.5 text-xs normal-case text-[#f2eeda]">
              {supervisors.map((supervisor) => (
                <li key={supervisor}>{supervisor}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

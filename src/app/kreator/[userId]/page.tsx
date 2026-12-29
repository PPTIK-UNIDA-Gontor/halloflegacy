import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ProjectMemberRole } from "@prisma/client";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  ExternalLink,
  FolderKanban,
  GitBranch,
  GraduationCap,
  Heart,
  Trophy,
  User,
} from "lucide-react";
import {
  PROJECT_TYPE_LABELS,
  REPO_ACCESS_LABELS,
  STUDY_LEVEL_LABELS,
} from "@/lib/public-projects/project/constants";
import {
  PROJECT_ACHIEVEMENT_LEVEL_LABELS,
  getPrimaryProjectAchievement,
} from "@/lib/projects/shared/achievements";
import { getPublicCreatorProfile } from "@/lib/public-projects/service";

const loadCreatorProfile = cache(getPublicCreatorProfile);

const MEMBER_ROLE_LABELS: Record<ProjectMemberRole, string> = {
  CREATOR: "Penginisiasi",
  CONTRIBUTOR: "Kolaborator",
  SUPERVISOR: "Pembimbing",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

function PrimaryAchievementBadge({
  achievements,
}: {
  achievements: NonNullable<
    Awaited<ReturnType<typeof getPublicCreatorProfile>>
  >["projects"][number]["achievements"];
}) {
  const primaryAchievement = getPrimaryProjectAchievement(achievements ?? []);
  if (!primaryAchievement) return null;
  const count = achievements?.length ?? 0;

  return (
    <div
      className="mt-4 border border-amber-300/35 bg-amber-300/8 px-3 py-2.5"
      title={`${primaryAchievement.placementLabel} — ${primaryAchievement.title} (${primaryAchievement.organizer})`}
    >
      <p className="flex items-center justify-between gap-3 text-[10px] tracking-[0.11em] text-amber-200">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <Trophy aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {primaryAchievement.placementLabel.toUpperCase()} ·{" "}
            {
              PROJECT_ACHIEVEMENT_LEVEL_LABELS[primaryAchievement.level]
            }
          </span>
        </span>
        {count > 1 && <span className="shrink-0">+{count - 1}</span>}
      </p>
      <p className="mt-1 truncate text-[11px] normal-case text-[#d8d4c2]">
        {primaryAchievement.title} — {primaryAchievement.organizer}
      </p>
    </div>
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/kreator/[userId]">): Promise<Metadata> {
  const { userId } = await params;
  const profile = await loadCreatorProfile(userId);

  if (!profile) {
    return {
      title: "Kreator Tidak Ditemukan",
      description:
        "Profil kreator tidak tersedia atau belum memiliki karya terbit di Hall of Legacy.",
    };
  }

  return {
    title: profile.name,
    description: `Profil publik kreator ${profile.name} dengan ${profile.projects.length} karya terbit di Hall of Legacy Teknik Informatika.`,
  };
}

function CreatorProfileLoading() {
  return (
    <main className="min-h-screen bg-[#141414] px-4 pb-20 pt-36 text-xs tracking-[0.14em] text-[#aaa79b] sm:px-8">
      <div className="mx-auto max-w-6xl">MEMUAT PROFIL KREATOR...</div>
    </main>
  );
}

async function CreatorProfileContent({ userId }: { userId: string }) {
  const profile = await loadCreatorProfile(userId);
  if (!profile) {
    notFound();
  }

  const creatorCount = profile.projects.filter(
    (project) => project.memberRole === "CREATOR",
  ).length;
  const contributorCount = profile.projects.filter(
    (project) => project.memberRole === "CONTRIBUTOR",
  ).length;
  const hasExternalLinks = Boolean(profile.githubUrl || profile.linkedinUrl);

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-20 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36">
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
          <span className="inline-flex items-center gap-2 border border-[#f2eeda]/15 bg-[#191919] px-3 py-1 text-[9px] tracking-[0.14em] text-[#d8d4c2]">
            <User aria-hidden="true" className="h-3.5 w-3.5 text-[#ee6436]" />
            PROFIL KREATOR PUBLIK
          </span>
        </div>

        {/* Profile Header */}
        <header className="border-b border-[#f2eeda]/15 pb-10">
          <div className="flex flex-wrap items-center gap-3 text-[10px] tracking-[0.14em] text-[#aaa79b]">
            <span className="border border-[#ee6436]/40 bg-[#ee6436]/10 px-3 py-1 text-[#ff9a77]">
              MAHASISWA TEKNIK INFORMATIKA
            </span>
            {profile.angkatan !== null && (
              <span className="inline-flex items-center gap-1.5 border border-white/15 bg-[#191919] px-3 py-1 text-[#f2eeda]">
                <GraduationCap
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#ee6436]"
                />
                ANGKATAN {profile.angkatan}
              </span>
            )}
            {profile.graduationYear !== null && (
              <span className="border border-white/12 px-3 py-1 text-[#c8c4b5]">
                LULUS {profile.graduationYear}
              </span>
            )}
          </div>

          <h1 className="mt-6 font-[SCHABO,sans-serif] text-[clamp(3rem,8vw,6.4rem)] uppercase leading-[0.88] tracking-tight text-[#f2eeda]">
            {profile.name}
          </h1>

          {profile.bio && (
            <p className="mt-4 max-w-3xl text-sm normal-case leading-7 text-[#c8c4b5] sm:text-base">
              {profile.bio}
            </p>
          )}

          {hasExternalLinks && (
            <div className="mt-6 flex flex-wrap gap-3">
              {profile.githubUrl && (
                <a
                  className="inline-flex min-h-10 items-center gap-2 border border-[#f2eeda]/20 bg-[#191919] px-4 text-[10px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
                  href={profile.githubUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  <GitBranch aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>
                    GITHUB
                    {profile.githubUsername
                      ? ` (@${profile.githubUsername})`
                      : ""}
                  </span>
                  <ExternalLink aria-hidden="true" className="h-3 w-3" />
                </a>
              )}
              {profile.linkedinUrl && (
                <a
                  className="inline-flex min-h-10 items-center gap-2 border border-[#f2eeda]/20 bg-[#191919] px-4 text-[10px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
                  href={profile.linkedinUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  <BriefcaseBusiness aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>LINKEDIN</span>
                  <ExternalLink aria-hidden="true" className="h-3 w-3" />
                </a>
              )}
            </div>
          )}
        </header>

        {/* Stat Strip */}
        <section
          aria-label="Ringkasan kontribusi kreator"
          className="grid border-b border-[#f2eeda]/15 sm:grid-cols-3"
        >
          <div className="border-b border-[#f2eeda]/12 py-5 sm:border-r sm:border-b-0 sm:pr-6">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              KARYA TERBIT
            </p>
            <p className="mt-2 font-[SCHABO,sans-serif] text-4xl">
              {String(profile.projects.length).padStart(2, "0")}
            </p>
          </div>
          <div className="border-b border-[#f2eeda]/12 py-5 sm:border-r sm:border-b-0 sm:px-6">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              SEBAGAI PENGINISIASI
            </p>
            <p className="mt-2 font-[SCHABO,sans-serif] text-4xl text-[#ee6436]">
              {String(creatorCount).padStart(2, "0")}
            </p>
          </div>
          <div className="py-5 sm:pl-6">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              SEBAGAI KOLABORATOR
            </p>
            <p className="mt-2 font-[SCHABO,sans-serif] text-4xl">
              {String(contributorCount).padStart(2, "0")}
            </p>
          </div>
        </section>

        {/* Published Projects */}
        <section aria-label="Daftar proyek terbit kreator" className="pt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#ee6436]">
              <FolderKanban aria-hidden="true" className="h-3.5 w-3.5" />
              <span>JEJAK KARYA TERBIT</span>
            </div>
            <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
              {profile.projects.length} PROYEK
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {profile.projects.map((project) => (
              <article
                className="flex h-full flex-col justify-between border border-white/12 bg-[#191919] p-6 transition-colors hover:border-[#ee6436]/55"
                key={project.id}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] tracking-[0.12em]">
                    <div className="flex flex-wrap items-center gap-2 text-[#aaa79b]">
                      <span className="border border-[#ee6436]/40 bg-[#ee6436]/10 px-2.5 py-1 text-[#ff9a77]">
                        {PROJECT_TYPE_LABELS[project.projectType].toUpperCase()}
                      </span>
                      <span>{project.academicTermLabel.toUpperCase()}</span>
                      <span aria-hidden="true" className="text-[#ee6436]">
                        /
                      </span>
                      <span>
                        {STUDY_LEVEL_LABELS[project.studyLevel].toUpperCase()}
                      </span>
                    </div>
                    <span className="border border-white/15 bg-[#141414] px-2.5 py-1 text-[#d8d4c2]">
                      {MEMBER_ROLE_LABELS[project.memberRole].toUpperCase()}
                    </span>
                  </div>

                  <h2 className="mt-5 font-[SCHABO,sans-serif] text-3xl uppercase leading-[0.95] text-[#f2eeda]">
                    {project.title}
                  </h2>

                  {project.tagline && (
                    <p className="mt-2 text-xs normal-case leading-5 text-[#c8c4b5]">
                      {project.tagline}
                    </p>
                  )}

                  <PrimaryAchievementBadge
                    achievements={project.achievements}
                  />

                  <p className="mt-4 line-clamp-3 text-xs normal-case leading-6 text-[#aaa79b]">
                    {project.description}
                  </p>

                  {project.techStack.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.techStack.slice(0, 6).map((tech) => (
                        <span
                          className="border border-white/12 bg-[#141414] px-2 py-0.5 text-[9px] normal-case text-[#c8c4b5]"
                          key={tech.id}
                        >
                          {tech.name}
                        </span>
                      ))}
                      {project.techStack.length > 6 && (
                        <span className="border border-white/10 px-2 py-0.5 text-[9px] text-[#8c8a7f]">
                          +{project.techStack.length - 6}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div className="flex flex-wrap items-center gap-3 text-[9px] tracking-[0.11em] text-[#77756d]">
                    <span>
                      {REPO_ACCESS_LABELS[project.repoAccess]} ·{" "}
                      {formatDate(project.publishedAt).toUpperCase()}
                    </span>
                    {project.totalVotesCached > 0 && (
                      <span className="inline-flex items-center gap-1 text-[#d8d4c2]">
                        <Heart
                          aria-hidden="true"
                          className="h-3 w-3 fill-[#ee6436] text-[#ee6436]"
                        />
                        {project.totalVotesCached}
                      </span>
                    )}
                  </div>
                  <Link
                    className="inline-flex items-center gap-1.5 border border-[#f2eeda]/20 px-3 py-1.5 text-[9px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:bg-[#ee6436] hover:text-[#141414]"
                    href={`/hall-of-legacy/${encodeURIComponent(project.slug)}`}
                  >
                    LIHAT DETAIL
                    <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export const dynamic = "force-dynamic";
export default function CreatorProfilePage({
  params,
}: PageProps<"/kreator/[userId]">) {
  return (
    <Suspense fallback={<CreatorProfileLoading />}>
      {params.then(({ userId }) => (
        <CreatorProfileContent userId={userId} />
      ))}
    </Suspense>
  );
}

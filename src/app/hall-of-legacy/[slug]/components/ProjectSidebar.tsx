"use client";

import { useState } from "react";
import { Star, Users, GraduationCap, Calendar, BookOpen } from "lucide-react";
import { ProjectVoteButton } from "@/app/hall-of-legacy/[slug]/components/ProjectVoteButton";
import { AssessmentModal } from "@/app/hall-of-legacy/[slug]/components/AssessmentModal";
import { STUDY_LEVEL_LABELS } from "@/lib/public-projects/project/constants";

type ProjectSidebarProps = {
  projectId: string;
  totalVotesCached: number;
  academicTermLabel: string;
  angkatan: number;
  studyLevel: string;
  domain?: string | null;
  courseName?: string | null;
  supervisors: string[];
};

export function ProjectSidebar({
  projectId,
  totalVotesCached,
  academicTermLabel,
  angkatan,
  studyLevel,
  domain,
  courseName,
  supervisors,
}: ProjectSidebarProps) {
  const [isAssessmentOpen, setIsAssessmentOpen] = useState(false);

  return (
    <aside className="space-y-6">
      <ProjectVoteButton
        initialVotes={totalVotesCached}
        projectId={projectId}
      />

      {/* Academic Metadata */}
      <section className="border border-[#f2eeda]/12 bg-[#191919] p-6">
        <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
          METADATA AKADEMIK
        </p>
        <dl className="mt-5 space-y-4 text-xs normal-case">
          <div className="flex items-center gap-2">
            <Calendar
              className="h-3.5 w-3.5 text-[#77756d]"
              aria-hidden="true"
            />
            <dt className="text-[9px] uppercase tracking-[0.12em] text-[#77756d]">
              Term Akademik
            </dt>
          </div>
          <dd className="ml-5 text-[#f2eeda]">{academicTermLabel}</dd>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <GraduationCap
                className="h-3.5 w-3.5 text-[#77756d]"
                aria-hidden="true"
              />
              <dt className="text-[9px] uppercase tracking-[0.12em] text-[#77756d]">
                Angkatan
              </dt>
            </div>
            <dd className="text-[#f2eeda]">{angkatan}</dd>

            <div className="flex items-center gap-2">
              <BookOpen
                className="h-3.5 w-3.5 text-[#77756d]"
                aria-hidden="true"
              />
              <dt className="text-[9px] uppercase tracking-[0.12em] text-[#77756d]">
                Jenjang
              </dt>
            </div>
            <dd className="text-[#f2eeda]">
              {STUDY_LEVEL_LABELS[
                studyLevel as keyof typeof STUDY_LEVEL_LABELS
              ] ?? studyLevel}
            </dd>
          </div>

          {domain && (
            <div className="flex items-center gap-2">
              <dt className="text-[9px] uppercase tracking-[0.12em] text-[#77756d]">
                Bidang / Domain
              </dt>
            </div>
          )}
          {domain && <dd className="ml-5 text-[#f2eeda]">{domain}</dd>}

          {courseName && (
            <div className="flex items-center gap-2">
              <dt className="text-[9px] uppercase tracking-[0.12em] text-[#77756d]">
                Mata Kuliah
              </dt>
            </div>
          )}
          {courseName && <dd className="ml-5 text-[#f2eeda]">{courseName}</dd>}

          {supervisors.length > 0 && (
            <div className="flex items-center gap-2">
              <dt className="text-[9px] uppercase tracking-[0.12em] text-[#77756d]">
                Pembimbing
              </dt>
            </div>
          )}
          {supervisors.length > 0 && (
            <dd className="ml-5 text-[#f2eeda]">{supervisors.join(", ")}</dd>
          )}
        </dl>
      </section>
      <section className="border border-amber-300/30 bg-[#191919] p-5">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 text-amber-300" aria-hidden="true" />
          <p className="text-[10px] tracking-[0.14em] text-amber-300">
            PENILAIAN PENGGUNA
          </p>
        </div>
        <p className="mt-2 text-[11px] normal-case leading-5 text-[#8c8a7f]">
          Beri penilaian pada 5 dimensi: arsitektur, UI/UX, dampak, kesiapan
          produksi, dan inovasi. Nominasi sistem diberikan otomatis bila
          rata-rata ≥4,0/5 dari minimal 3 penilai.
        </p>

        <button
          type="button"
          onClick={() => setIsAssessmentOpen(true)}
          className="mt-4 w-full inline-flex min-h-11 items-center justify-center gap-2 bg-amber-300 px-4 text-[10px] font-semibold tracking-[0.14em] text-[#141414] transition-colors hover:bg-amber-200"
        >
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          BERI PENILAIAN
        </button>

        <p className="mt-2 text-[10px] normal-case text-[#77756d]">
          Satu akun menilai satu proyek. Anggota tim tidak dapat menilai
          proyeknya sendiri.
        </p>
      </section>

      <AssessmentModal
        isOpen={isAssessmentOpen}
        onClose={() => setIsAssessmentOpen(false)}
        projectId={projectId}
      />
    </aside>
  );
}

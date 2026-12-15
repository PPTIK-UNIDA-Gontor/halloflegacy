import { BookOpen, Calendar, GraduationCap } from "lucide-react";
import { STUDY_LEVEL_LABELS } from "@/lib/public-projects/project/constants";

export function ProjectAcademicMetadataCard({
  academicTermLabel,
  angkatan,
  studyLevel,
  domain,
  courseName,
  supervisors,
}: {
  academicTermLabel: string;
  angkatan: number;
  studyLevel: string;
  domain?: string | null;
  courseName?: string | null;
  supervisors: string[];
}) {
  return (
    <section className="border border-[#f2eeda]/12 bg-[#191919] p-6">
      <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
        METADATA AKADEMIK
      </p>
      <dl className="mt-5 space-y-4 text-xs normal-case">
        <div className="flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 text-[#77756d]" aria-hidden="true" />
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
  );
}

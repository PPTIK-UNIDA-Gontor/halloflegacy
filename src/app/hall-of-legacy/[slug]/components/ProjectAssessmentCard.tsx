"use client";

import { useState } from "react";
import { Star, Users } from "lucide-react";
import { AssessmentModal } from "@/app/hall-of-legacy/[slug]/components/AssessmentModal";

export function ProjectAssessmentCard({ projectId }: { projectId: string }) {
  const [isAssessmentOpen, setIsAssessmentOpen] = useState(false);

  return (
    <>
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
          rata-rata 4,0/5 atau lebih tinggi dari minimal 3 penilai.
        </p>

        <button
          type="button"
          onClick={() => setIsAssessmentOpen(true)}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-amber-300 px-4 text-[10px] font-semibold tracking-[0.14em] text-[#141414] transition-colors hover:bg-amber-200"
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
    </>
  );
}

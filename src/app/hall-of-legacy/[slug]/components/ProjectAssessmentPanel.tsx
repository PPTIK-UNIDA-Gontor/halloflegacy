"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, LoaderCircle, Star } from "lucide-react";
import {
  ALL_AWARD_META,
  ASSESSMENT_DIMENSIONS,
} from "@/lib/projects/shared/awards";
import type { AssessmentDimension } from "@/lib/projects/shared/awards";
import type { AwardType } from "@prisma/client";

type AssessmentSummary = {
  projectId: string;
  assessorCount: number;
  isAuthenticated: boolean;
  isMember: boolean;
  isModeratorOrAdmin: boolean;
  averages: Record<AssessmentDimension, number> | null;
  myAssessment:
    | (Record<AssessmentDimension, number> & {
        comment: string | null;
      })
    | null;
  thresholds: {
    minAssessors: number;
    minAverageScore: number;
    minValidatedVotesForPeoplesChoice: number;
  };
};

type SystemNomination = {
  awardType: AwardType;
};

function formatAverage(value: number): string {
  return value.toFixed(2).replace(".", ",");
}

export function ProjectAssessmentPanel({ projectId }: { projectId: string }) {
  const [summary, setSummary] = useState<AssessmentSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [scores, setScores] = useState<Record<AssessmentDimension, number>>({
    architectureScore: 0,
    uiUxScore: 0,
    impactScore: 0,
    productionReadyScore: 0,
    innovationScore: 0,
  });
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch(`/api/assessments?projectId=${encodeURIComponent(projectId)}`, {
      cache: "no-store",
    })
      .then(async (response) => {
        const payload = (await response.json().catch(() => null)) as {
          summary?: AssessmentSummary;
          message?: string;
        } | null;
        if (cancelled) return;
        if (!response.ok || !payload?.summary) {
          setErrorMessage(
            payload?.message ?? "Gagal memuat ringkasan penilaian proyek.",
          );
          return;
        }
        setSummary(payload.summary);
        if (payload.summary.myAssessment) {
          const mine = payload.summary.myAssessment;
          setScores({
            architectureScore: mine.architectureScore,
            uiUxScore: mine.uiUxScore,
            impactScore: mine.impactScore,
            productionReadyScore: mine.productionReadyScore,
            innovationScore: mine.innovationScore,
          });
          setComment(mine.comment ?? "");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMessage("Tidak dapat terhubung untuk memuat penilaian.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  async function handleSubmit() {
    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const response = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          ...scores,
          comment: comment.trim() || null,
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        summary?: AssessmentSummary;
        nominations?: SystemNomination[];
        message?: string;
      } | null;

      if (!response.ok || !payload?.summary) {
        setErrorMessage(
          payload?.message ??
            (response.status === 401
              ? "Masuk terlebih dahulu untuk menilai proyek."
              : "Gagal menyimpan penilaian proyek."),
        );
        return;
      }

      setSummary(payload.summary);
      const earned = (payload.nominations ?? []).map(
        (item) => ALL_AWARD_META[item.awardType]?.label ?? item.awardType,
      );
      setSuccessMessage(
        earned.length > 0
          ? `Penilaian tersimpan. Proyek ini saat ini memenuhi nominasi: ${earned.join(", ")}.`
          : "Penilaian tersimpan. Nominasi diberikan sistem setelah ambang penilaian terpenuhi.",
      );
    } catch {
      setErrorMessage("Tidak dapat terhubung untuk menyimpan penilaian.");
    } finally {
      setSubmitting(false);
    }
  }

  const thresholds = summary?.thresholds;
  const isModeratorOrAdmin = summary?.isModeratorOrAdmin ?? false;
  const allRated = ASSESSMENT_DIMENSIONS.every(
    ({ dimension }) => scores[dimension] > 0,
  );
  const minAvgText = thresholds
    ? formatAverage(thresholds.minAverageScore)
    : "4,0";
  const minAssessors = thresholds?.minAssessors ?? 3;

  return (
    <section
      aria-label="Penilaian pengguna dan nominasi sistem"
      className="border border-amber-300/30 bg-[#191919] p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-[10px] tracking-[0.14em] text-amber-300">
          <Award aria-hidden="true" className="h-3.5 w-3.5" />
          PENILAIAN PENGGUNA
        </p>
        <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
          {isModeratorOrAdmin && summary
            ? `${summary.assessorCount} PENILAI`
            : "— PENILAI"}
        </span>
      </div>

      <p className="mt-3 max-w-3xl text-[11px] normal-case leading-5 text-[#8c8a7f]">
        Selain vote apresiasi, pengguna login dapat menilai karya pada lima
        dimensi. Sistem memberikan nominasi otomatis — tanpa dipilih moderator —
        bila rata-rata dimensi mencapai minimal {minAvgText}/5 dari minimal{" "}
        {minAssessors} penilai.
      </p>

      {loading ? (
        <p className="mt-6 inline-flex items-center gap-2 text-xs normal-case text-[#8c8a7f]">
          <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
          Memuat penilaian pengguna...
        </p>
      ) : errorMessage && !summary ? (
        <p className="mt-5 border border-red-400/30 bg-red-400/10 px-3 py-2 text-[11px] normal-case text-red-200">
          {errorMessage}
        </p>
      ) : summary ? (
        <div className="mt-6 grid gap-6 border-t border-white/10 pt-6 lg:grid-cols-2 lg:items-start lg:gap-8">
          {/* Kolom Kiri: Ringkasan / Status Penilaian */}
          <div className="lg:border-r lg:border-white/10 lg:pr-8">
            {isModeratorOrAdmin ? (
              <ul className="space-y-3.5">
                {ASSESSMENT_DIMENSIONS.map(
                  ({ dimension, awardType, label }) => {
                    const average = summary.averages?.[dimension];
                    const eligible =
                      average !== undefined &&
                      thresholds !== undefined &&
                      summary.assessorCount >= thresholds.minAssessors &&
                      average >= thresholds.minAverageScore;
                    return (
                      <li key={dimension}>
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-[11px] normal-case text-[#d8d4c2]">
                            {label}
                          </span>
                          <span className="text-[11px] tabular-nums text-[#f2eeda]">
                            {average !== undefined
                              ? `${formatAverage(average)}/5`
                              : "belum dinilai"}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full bg-white/8">
                          <div
                            className={`h-full ${
                              eligible ? "bg-amber-300" : "bg-[#ee6436]"
                            }`}
                            style={{
                              width: `${
                                average !== undefined
                                  ? Math.min(100, (average / 5) * 100)
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                        <p className="mt-1 text-[10px] normal-case text-[#77756d]">
                          {eligible ? (
                            <span className="inline-flex items-center gap-1 text-amber-200">
                              <CheckCircle2
                                aria-hidden="true"
                                className="h-3 w-3"
                              />
                              Memenuhi syarat nominasi{" "}
                              {ALL_AWARD_META[awardType].label}
                            </span>
                          ) : thresholds ? (
                            average === undefined ? (
                              `Nominasi ${ALL_AWARD_META[awardType].label}: butuh minimal ${thresholds.minAssessors} penilai dan rata-rata minimal ${minAvgText}`
                            ) : summary.assessorCount <
                              thresholds.minAssessors ? (
                              `Nominasi ${ALL_AWARD_META[awardType].label}: butuh ${
                                thresholds.minAssessors - summary.assessorCount
                              } penilaian lagi`
                            ) : (
                              `Nominasi ${ALL_AWARD_META[awardType].label}: rata-rata masih di bawah ${minAvgText}`
                            )
                          ) : null}
                        </p>
                      </li>
                    );
                  },
                )}
              </ul>
            ) : summary.myAssessment ? (
              <div className="space-y-3.5">
                <p className="text-[10px] tracking-[0.14em] text-[#d8d4c2]">
                  RINGKASAN PENILAIAN ANDA
                </p>
                <ul className="space-y-2.5">
                  {ASSESSMENT_DIMENSIONS.map(({ dimension, label }) => {
                    const myScore = summary.myAssessment?.[dimension] ?? 0;
                    return (
                      <li key={dimension}>
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-[11px] normal-case text-[#d8d4c2]">
                            {label}
                          </span>
                          <span className="text-[11px] tabular-nums text-[#f2eeda]">
                            {myScore > 0 ? `${myScore}/5` : "belum dinilai"}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full bg-white/8">
                          <div
                            className="h-full bg-amber-300"
                            style={{
                              width: `${myScore > 0 ? (myScore / 5) * 100 : 0}%`,
                            }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {summary.myAssessment.comment && (
                  <p className="border-t border-white/10 pt-3 text-[11px] normal-case leading-5 text-[#8c8a7f]">
                    Komentar: {summary.myAssessment.comment}
                  </p>
                )}
              </div>
            ) : (
              <div className="border border-white/10 bg-[#141414] p-4">
                <p className="text-[10px] tracking-[0.12em] text-[#d8d4c2]">
                  STATUS PENILAIAN
                </p>
                <p className="mt-2 text-[11px] normal-case leading-5 text-[#8c8a7f]">
                  Belum ada ringkasan penilaian pribadi yang tersimpan untuk
                  proyek ini. Isi skor di panel sebelah kanan untuk memberikan
                  penilaian.
                </p>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Form Input / Status Akses */}
          <div>
            {summary.isMember ? (
              <div className="border border-white/12 bg-[#141414] p-4 text-[11px] normal-case leading-5 text-[#c8c4b5]">
                Anda anggota tim proyek ini, sehingga tidak dapat menilai karya
                sendiri. Penilaian hanya diberikan pengguna lain yang login.
              </div>
            ) : summary.isAuthenticated ? (
              <div>
                <p className="text-[10px] tracking-[0.14em] text-[#d8d4c2]">
                  {summary.myAssessment
                    ? "UBAH PENILAIAN ANDA"
                    : "BERI PENILAIAN ANDA"}
                </p>
                <div className="mt-4 space-y-3">
                  {ASSESSMENT_DIMENSIONS.map(({ dimension, label }) => (
                    <div
                      className="flex items-center justify-between gap-3"
                      key={dimension}
                    >
                      <span className="text-[11px] normal-case text-[#c8c4b5]">
                        {label}
                      </span>
                      <span
                        className="inline-flex shrink-0 items-center gap-1"
                        role="radiogroup"
                        aria-label={`Nilai ${label} dari 1 sampai 5`}
                      >
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            aria-label={`${label}: ${value} dari 5`}
                            aria-pressed={scores[dimension] === value}
                            className="cursor-pointer p-0.5 disabled:opacity-50"
                            disabled={submitting}
                            key={value}
                            onClick={() =>
                              setScores((current) => ({
                                ...current,
                                [dimension]: value,
                              }))
                            }
                            type="button"
                          >
                            <Star
                              aria-hidden="true"
                              className={`h-4.5 w-4.5 transition-colors ${
                                scores[dimension] >= value
                                  ? "fill-amber-300 text-amber-300"
                                  : "text-[#55534b] hover:text-[#8c8a7f]"
                              }`}
                            />
                          </button>
                        ))}
                      </span>
                    </div>
                  ))}
                </div>

                <textarea
                  className="mt-4 min-h-20 w-full resize-y border border-white/15 bg-[#141414] px-3 py-2.5 text-xs normal-case leading-5 text-[#f2eeda] outline-none focus:border-amber-300"
                  maxLength={500}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Komentar penilaian (opsional)..."
                  value={comment}
                />

                {errorMessage && (
                  <p className="mt-3 border border-red-400/30 bg-red-400/10 px-3 py-2 text-[11px] normal-case text-red-200">
                    {errorMessage}
                  </p>
                )}
                {successMessage && (
                  <p className="mt-3 border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-[11px] normal-case text-emerald-200">
                    {successMessage}
                  </p>
                )}

                <button
                  className="mt-4 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 bg-amber-300 px-4 text-[10px] font-semibold tracking-[0.14em] text-[#141414] transition-colors hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={submitting || !allRated}
                  onClick={() => void handleSubmit()}
                  type="button"
                >
                  {submitting ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="h-3.5 w-3.5 animate-spin"
                    />
                  ) : null}
                  {summary.myAssessment
                    ? "PERBARUI PENILAIAN"
                    : "SIMPAN PENILAIAN"}
                </button>
                {!allRated && (
                  <p className="mt-2 text-[10px] normal-case text-[#77756d]">
                    Nilai kelima dimensi terlebih dahulu untuk menyimpan.
                  </p>
                )}
              </div>
            ) : (
              <div className="border border-white/10 bg-[#141414] p-4">
                <p className="text-[11px] normal-case leading-5 text-[#8c8a7f]">
                  Masuk untuk ikut menilai. Satu akun menilai satu proyek
                  (penilaian dapat diubah) dan anggota tim tidak dapat menilai
                  proyeknya sendiri.
                </p>
                <Link
                  className="mt-4 inline-flex min-h-10 items-center border border-amber-300/50 px-4 text-[10px] tracking-[0.14em] text-amber-200 transition-colors hover:bg-amber-300 hover:text-[#141414]"
                  href="/login"
                >
                  MASUK UNTUK MENILAI
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}

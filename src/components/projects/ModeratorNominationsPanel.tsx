"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, LoaderCircle, RefreshCw, Trash2 } from "lucide-react";
import { CompactCardsSkeleton } from "@/components/skeletons";
import {
  deleteModeratorNomination,
  recomputeModeratorNominations,
  type ModeratorNomination,
} from "@/lib/moderator/client";
import { ALL_AWARD_META, getAwardLabel } from "@/lib/projects/shared/awards";

type ModeratorNominationsPanelProps = {
  nominations: ModeratorNomination[];
  loading: boolean;
  onRefresh: () => Promise<void>;
};

const SOURCE_LABELS: Record<ModeratorNomination["source"], string> = {
  USER_ASSESSMENT: "Penilaian pengguna",
  USER_VOTE: "Vote pengguna",
  LEGACY_CURATED: "Kurasi lama (nonaktif publik)",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

/**
 * Daftar nominasi hasil perhitungan sistem. Moderator tidak lagi memilih
 * penerima nominasi secara manual: nominasi lahir dari penilaian pengguna
 * (rata-rata dimensi) dan vote tervalidasi. Panel ini hanya memantau,
 * memicu hitung ulang, dan menghapus nominasi kurasi lama.
 */
export function ModeratorNominationsPanel({
  nominations,
  loading,
  onRefresh,
}: ModeratorNominationsPanelProps) {
  const [recomputing, setRecomputing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const systemCount = nominations.filter(
    (item) => item.source !== "LEGACY_CURATED",
  ).length;

  async function handleRecompute() {
    setRecomputing(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const result = await recomputeModeratorNominations();
      setSuccessMessage(
        result.message ??
          `Nominasi sistem dihitung ulang (${result.recomputed} nominasi aktif).`,
      );
      await onRefresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal menghitung ulang nominasi.",
      );
    } finally {
      setRecomputing(false);
    }
  }

  async function handleDelete(nominationId: string) {
    setDeletingId(nominationId);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await deleteModeratorNomination(nominationId);
      setSuccessMessage("Nominasi kurasi lama berhasil dihapus.");
      await onRefresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal menghapus nominasi kurasi lama.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section
      aria-label="Nominasi sistem proyek"
      className="mb-10 border border-[#f2eeda]/12 bg-[#1a1a1a] p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-amber-300">
            <Award aria-hidden="true" className="h-3.5 w-3.5" />
            NOMINASI SISTEM
          </div>
          <h2 className="mt-2 font-[SCHABO,sans-serif] text-3xl uppercase">
            Nominasi dari Penilaian Pengguna
          </h2>
          <p className="mt-2 max-w-2xl text-xs normal-case leading-5 text-[#8c8a7f]">
            Moderator tidak memilih penerima nominasi. Sistem memberikan
            nominasi otomatis kepada proyek terbit yang rata-rata penilaian
            penggunanya mencapai ambang pada dimensi terkait (minimal 3
            penilai, rata-rata ≥4,0/5), serta People&apos;s Choice kepada
            proyek dengan vote tervalidasi tertinggi. Daftar ini hanya untuk
            pemantauan dan hitung ulang.
          </p>
        </div>
        <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
          {systemCount} NOMINASI SISTEM AKTIF
        </span>
      </div>

      {(errorMessage || successMessage) && (
        <div className="mt-4">
          {errorMessage && (
            <p
              className="border border-red-400/30 bg-red-400/8 p-3 text-xs normal-case text-red-200"
              role="alert"
            >
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p
              className="border border-emerald-400/30 bg-emerald-400/10 p-3 text-xs normal-case text-emerald-200"
              role="status"
            >
              {successMessage}
            </p>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs normal-case text-[#8c8a7f]">
          {ALL_AWARD_META.PEOPLES_CHOICE.description}
        </p>
        <button
          className="inline-flex min-h-10 items-center gap-2 bg-amber-300 px-4 text-[10px] font-semibold tracking-widest text-[#141414] hover:bg-amber-200 disabled:opacity-50"
          disabled={recomputing || loading}
          onClick={() => void handleRecompute()}
          type="button"
        >
          {recomputing ? (
            <LoaderCircle
              aria-hidden="true"
              className="h-3.5 w-3.5 animate-spin"
            />
          ) : (
            <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
          )}
          HITUNG ULANG DARI PENILAIAN PENGGUNA
        </button>
      </div>

      <div className="mt-6 border-t border-white/10 pt-5">
        {loading ? (
          <CompactCardsSkeleton
            count={2}
            columns={2}
            label="Memuat daftar nominasi..."
          />
        ) : nominations.length === 0 ? (
          <p className="text-xs normal-case text-[#77756d]">
            Belum ada nominasi. Nominasi akan muncul otomatis setelah proyek
            memenuhi ambang penilaian pengguna atau vote tervalidasi.
          </p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {nominations.map((nomination) => {
              const awardLabel =
                getAwardLabel(nomination.awardType) ??
                nomination.awardType;
              const isPublished =
                nomination.project.publicationStatus === "PUBLISHED";
              const isLegacy = nomination.source === "LEGACY_CURATED";

              return (
                <li
                  className="flex flex-col justify-between gap-3 border border-white/10 bg-[#141414] p-4"
                  key={nomination.id}
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 border border-amber-300/35 bg-amber-300/10 px-2.5 py-0.5 text-[9px] tracking-[0.12em] text-amber-200">
                        <Award aria-hidden="true" className="h-3 w-3" />
                        {awardLabel.toUpperCase()}
                      </span>
                      {isLegacy && (
                        <button
                          aria-label={`Hapus nominasi kurasi lama ${awardLabel} untuk ${nomination.project.title}`}
                          className="inline-flex h-7 w-7 items-center justify-center border border-white/15 bg-[#1a1a1a] text-[#aaa79b] transition-colors hover:border-red-400/50 hover:text-red-300 disabled:opacity-45"
                          disabled={deletingId === nomination.id}
                          onClick={() => void handleDelete(nomination.id)}
                          title="Hapus nominasi kurasi lama"
                          type="button"
                        >
                          {deletingId === nomination.id ? (
                            <LoaderCircle
                              aria-hidden="true"
                              className="h-3.5 w-3.5 animate-spin"
                            />
                          ) : (
                            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
                      {isPublished ? (
                        <Link
                          className="text-sm font-semibold normal-case text-[#f2eeda] hover:text-amber-300"
                          href={`/hall-of-legacy/${encodeURIComponent(nomination.project.slug)}`}
                        >
                          {nomination.project.title}
                        </Link>
                      ) : (
                        <span className="text-sm font-semibold normal-case text-[#aaa79b]">
                          {nomination.project.title} (
                          {nomination.project.publicationStatus})
                        </span>
                      )}
                      <span className="text-[11px] normal-case text-[#8c8a7f]">
                        · Angkatan {nomination.project.angkatan}
                      </span>
                    </div>

                    {nomination.notes && (
                      <p className="mt-2 text-xs normal-case leading-5 text-[#aaa79b]">
                        {nomination.notes}
                      </p>
                    )}
                  </div>

                  <p className="border-t border-white/8 pt-2 text-[10px] normal-case text-[#77756d]">
                    Sumber: {SOURCE_LABELS[nomination.source]}
                    {nomination.assessmentScore !== null &&
                      nomination.assessorCount !== null &&
                      ` · Rata-rata ${nomination.assessmentScore
                        .toFixed(2)
                        .replace(".", ",")}/5 dari ${nomination.assessorCount} penilai`}
                    {nomination.validatedVotes !== null &&
                      ` · ${nomination.validatedVotes} vote tervalidasi`}
                    {isLegacy &&
                      ` · Dikurasi oleh ${nomination.curatedByUser?.name ?? "Tim Kurasi"}`}
                    {` · ${formatDate(nomination.awardedAt)}`}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Award, LoaderCircle, Plus, Trash2 } from "lucide-react";
import {
  createModeratorNomination,
  deleteModeratorNomination,
  type ModeratorNomination,
  type ModeratorProject,
  type ModeratorProjectsResponse,
} from "@/lib/moderator/client";
import {
  CURATED_AWARD_META,
  CURATED_AWARD_TYPES,
  MAX_AWARD_NOTES_LENGTH,
  MAX_PERIOD_LABEL_LENGTH,
  getCuratedAwardLabel,
  type CuratedAwardType,
} from "@/lib/projects/awards";

type ModeratorNominationsPanelProps = {
  projects: ModeratorProject[];
  academicTerms: ModeratorProjectsResponse["academicTerms"];
  nominations: ModeratorNomination[];
  loading: boolean;
  onRefresh: () => Promise<void>;
};

const fieldClassName =
  "mt-1.5 w-full border border-white/15 bg-[#121212] px-3 py-2.5 text-sm normal-case text-[#f2eeda] outline-none focus:border-amber-300";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

/**
 * Curated award & nomination manager for moderators and admins.
 * Only PUBLISHED projects and non-vote curated AwardTypes are eligible.
 */
export function ModeratorNominationsPanel({
  projects,
  academicTerms,
  nominations,
  loading,
  onRefresh,
}: ModeratorNominationsPanelProps) {
  const publishedProjects = projects
    .filter((project) => project.publicationStatus === "PUBLISHED")
    .sort((left, right) => left.title.localeCompare(right.title, "id-ID"));

  const [projectId, setProjectId] = useState("");
  const [awardType, setAwardType] = useState<CuratedAwardType>(
    CURATED_AWARD_TYPES[0],
  );
  const [periodLabel, setPeriodLabel] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await createModeratorNomination({
        projectId,
        awardType,
        periodLabel: periodLabel.trim() || null,
        notes: notes.trim() || null,
      });
      setProjectId("");
      setPeriodLabel("");
      setNotes("");
      setSuccessMessage("Penghargaan kurasi berhasil diberikan.");
      await onRefresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan penghargaan kurasi.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(nominationId: string) {
    setDeletingId(nominationId);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await deleteModeratorNomination(nominationId);
      setSuccessMessage("Penghargaan berhasil dihapus.");
      await onRefresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal menghapus penghargaan kurasi.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section
      aria-label="Kurasi penghargaan proyek"
      className="mb-10 border border-[#f2eeda]/12 bg-[#1a1a1a] p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-amber-300">
            <Award aria-hidden="true" className="h-3.5 w-3.5" />
            KURASI PENGHARGAAN & NOMINASI
          </div>
          <h2 className="mt-2 font-[SCHABO,sans-serif] text-3xl uppercase">
            Penghargaan Kurasi
          </h2>
          <p className="mt-2 max-w-2xl text-xs normal-case leading-5 text-[#8c8a7f]">
            Berikan penghargaan kurasi hanya untuk proyek terbit (
            <span className="text-[#d8d4c2]">PUBLISHED</span>). Kategori{" "}
            <span className="text-[#d8d4c2]">People&apos;s Choice</span>{" "}
            dinonaktifkan sementara hingga jalur vote terverifikasi tersedia.
          </p>
        </div>
        <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
          {nominations.length} PENGHARGAAN AKTIF
        </span>
      </div>

      <form
        className="mt-5 grid gap-4 md:grid-cols-2"
        onSubmit={handleSubmit}
      >
        <label className="text-[10px] tracking-widest text-[#c8c4b5]">
          PROYEK TERBIT *
          <select
            className={fieldClassName}
            disabled={submitting || loading || publishedProjects.length === 0}
            onChange={(event) => setProjectId(event.target.value)}
            required
            value={projectId}
          >
            <option value="">
              {publishedProjects.length === 0
                ? "Belum ada proyek berstatus PUBLISHED"
                : "Pilih proyek terbit..."}
            </option>
            {publishedProjects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title} (Angkatan {project.angkatan})
              </option>
            ))}
          </select>
        </label>

        <label className="text-[10px] tracking-widest text-[#c8c4b5]">
          JENIS PENGHARGAAN *
          <select
            className={fieldClassName}
            disabled={submitting || loading}
            onChange={(event) =>
              setAwardType(event.target.value as CuratedAwardType)
            }
            value={awardType}
          >
            {CURATED_AWARD_TYPES.map((type) => (
              <option key={type} value={type}>
                {CURATED_AWARD_META[type].label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-[10px] tracking-widest text-[#c8c4b5]">
          PERIODE (OPSIONAL)
          <input
            className={fieldClassName}
            disabled={submitting || loading}
            list="moderator-award-periods"
            maxLength={MAX_PERIOD_LABEL_LENGTH}
            onChange={(event) => setPeriodLabel(event.target.value)}
            placeholder="Contoh: Semester Ganjil 2026/2027 (kosongkan jika lintas periode)"
            type="text"
            value={periodLabel}
          />
          <datalist id="moderator-award-periods">
            {academicTerms.map((term) => (
              <option key={term.id} value={term.label} />
            ))}
          </datalist>
        </label>

        <label className="text-[10px] tracking-widest text-[#c8c4b5]">
          CATATAN KURATOR (OPSIONAL)
          <input
            className={fieldClassName}
            disabled={submitting || loading}
            maxLength={MAX_AWARD_NOTES_LENGTH}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Alasan atau highlight keunggulan karya..."
            type="text"
            value={notes}
          />
        </label>

        {(errorMessage || successMessage) && (
          <div className="md:col-span-2">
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

        <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
          <p className="text-xs normal-case text-[#8c8a7f]">
            {CURATED_AWARD_META[awardType].description}
          </p>
          <button
            className="inline-flex min-h-10 items-center gap-2 bg-amber-300 px-4 text-[10px] font-semibold tracking-widest text-[#141414] hover:bg-amber-200 disabled:opacity-50"
            disabled={submitting || loading || !projectId}
            type="submit"
          >
            {submitting ? (
              <LoaderCircle
                aria-hidden="true"
                className="h-3.5 w-3.5 animate-spin"
              />
            ) : (
              <Plus aria-hidden="true" className="h-3.5 w-3.5" />
            )}
            BERIKAN PENGHARGAAN
          </button>
        </div>
      </form>

      <div className="mt-6 border-t border-white/10 pt-5">
        {loading ? (
          <p className="text-xs normal-case text-[#8c8a7f]">
            Memuat daftar penghargaan...
          </p>
        ) : nominations.length === 0 ? (
          <p className="text-xs normal-case text-[#77756d]">
            Belum ada penghargaan kurasi yang diberikan.
          </p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {nominations.map((nomination) => {
              const awardLabel =
                getCuratedAwardLabel(nomination.awardType) ??
                nomination.awardType;
              const isPublished =
                nomination.project.publicationStatus === "PUBLISHED";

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
                      <button
                        aria-label={`Hapus penghargaan ${awardLabel} untuk ${nomination.project.title}`}
                        className="inline-flex h-7 w-7 items-center justify-center border border-white/15 bg-[#1a1a1a] text-[#aaa79b] transition-colors hover:border-red-400/50 hover:text-red-300 disabled:opacity-45"
                        disabled={deletingId === nomination.id}
                        onClick={() => void handleDelete(nomination.id)}
                        title="Hapus penghargaan"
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

                    {nomination.periodLabel && (
                      <p className="mt-1.5 inline-block border border-white/12 px-2 py-0.5 text-[10px] normal-case text-[#c8c4b5]">
                        Periode: {nomination.periodLabel}
                      </p>
                    )}

                    {nomination.notes && (
                      <p className="mt-2 text-xs normal-case leading-5 text-[#aaa79b]">
                        {nomination.notes}
                      </p>
                    )}
                  </div>

                  <p className="border-t border-white/8 pt-2 text-[10px] normal-case text-[#77756d]">
                    Dikurasi oleh {nomination.curatedByUser?.name ?? "Tim Kurasi"}{" "}
                    · {formatDate(nomination.awardedAt)}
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

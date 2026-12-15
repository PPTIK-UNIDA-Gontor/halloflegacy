"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ExternalLink,
  LoaderCircle,
  MessageSquareText,
  Trophy,
  X,
} from "lucide-react";
import {
  submitLecturerAchievementReview,
  type LecturerAchievementReviewPayload,
  type LecturerProject,
  type LecturerProjectAchievement,
} from "@/lib/lecturer/client";
import {
  PROJECT_ACHIEVEMENT_CATEGORY_LABELS,
  PROJECT_ACHIEVEMENT_LEVEL_LABELS,
} from "@/lib/projects/shared/achievements";

type PendingAchievementItem = {
  project: LecturerProject;
  achievement: LecturerProjectAchievement;
};

const PUBLICATION_STATUS_LABELS: Record<
  LecturerProject["publicationStatus"],
  string
> = {
  DRAFT: "Draft",
  PENDING_REVIEW: "Menunggu verifikasi proyek",
  REVISION_REQUESTED: "Perlu revisi proyek",
  PUBLISHED: "Proyek terbit",
  ARCHIVED: "Proyek diarsipkan",
  UNAVAILABLE: "Proyek tidak tersedia",
};

function formatMonth(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export default function LecturerAchievementQueue({
  projects,
  onReviewed,
}: {
  projects: LecturerProject[];
  onReviewed: () => Promise<void>;
}) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const pendingItems = useMemo<PendingAchievementItem[]>(
    () =>
      projects
        .flatMap((project) =>
          project.achievements
            .filter((achievement) => achievement.verificationStatus === "PENDING")
            .map((achievement) => ({ project, achievement })),
        )
        .sort(
          (left, right) =>
            new Date(left.achievement.createdAt).getTime() -
            new Date(right.achievement.createdAt).getTime(),
        ),
    [projects],
  );

  async function handleDecision(
    achievement: LecturerProjectAchievement,
    decision: LecturerAchievementReviewPayload["decision"],
  ) {
    const note = notes[achievement.id]?.trim() ?? "";
    if (decision !== "VERIFIED" && !note) {
      setErrorMessage(
        "Catatan wajib diisi saat menolak atau meminta revisi penghargaan.",
      );
      return;
    }

    const key = `${achievement.id}:${decision}`;
    setBusyKey(key);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await submitLecturerAchievementReview(achievement.id, {
        decision,
        note: note || null,
      });
      setNotes((current) => {
        const next = { ...current };
        delete next[achievement.id];
        return next;
      });
      setSuccessMessage("Keputusan penghargaan berhasil disimpan.");
      await onReviewed();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan keputusan penghargaan.",
      );
    } finally {
      setBusyKey(null);
    }
  }

  if (pendingItems.length === 0) return null;

  return (
    <section
      aria-label="Penghargaan menunggu verifikasi dosen"
      className="mb-8 border border-amber-300/30 bg-[#171410] p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 text-[10px] tracking-[0.15em] text-amber-300">
            <Trophy aria-hidden="true" className="h-4 w-4" />
            PENGHARGAAN MENUNGGU VERIFIKASI DOSEN ({pendingItems.length})
          </p>
          <p className="mt-2 max-w-3xl text-sm normal-case leading-6 text-[#aaa79b]">
            Periksa bukti setiap claim, lalu verifikasi, minta revisi, atau
            tolak. Keputusan penghargaan bersifat per item dan tidak mengubah
            status publikasi proyek.
          </p>
        </div>
      </div>

      {errorMessage && (
        <p className="mt-4 border border-red-400/35 bg-red-400/8 px-4 py-3 text-xs normal-case leading-5 text-red-200">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p className="mt-4 border border-emerald-400/30 bg-emerald-400/8 px-4 py-3 text-xs normal-case leading-5 text-emerald-200">
          {successMessage}
        </p>
      )}

      <div className="mt-6 space-y-4">
        {pendingItems.map(({ project, achievement }) => {
          const noteId = `lecturer-achievement-note-${achievement.id}`;
          const busy =
            busyKey !== null && busyKey.startsWith(`${achievement.id}:`);

          return (
            <article
              className="border border-white/12 bg-[#141414] p-4 sm:p-5"
              key={achievement.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.13em] text-[#77756d]">
                    {project.title} ·{" "}
                    {PUBLICATION_STATUS_LABELS[project.publicationStatus]} ·{" "}
                    Diajukan {formatDateTime(achievement.createdAt)}
                  </p>
                  <h3 className="mt-2 text-base font-semibold normal-case leading-6 text-[#f2eeda]">
                    {achievement.placementLabel} — {achievement.title}
                  </h3>
                  <p className="mt-1 text-xs normal-case leading-5 text-[#8c8a7f]">
                    {achievement.organizer} ·{" "}
                    {
                      PROJECT_ACHIEVEMENT_CATEGORY_LABELS[
                        achievement.category
                      ]
                    }{" "}
                    · {PROJECT_ACHIEVEMENT_LEVEL_LABELS[achievement.level]} ·{" "}
                    {formatMonth(achievement.awardedAt)}
                    {achievement.placementRank
                      ? ` · Peringkat angka ${achievement.placementRank}`
                      : ""}
                  </p>
                  <p className="mt-1 text-xs normal-case text-[#77756d]">
                    Diajukan oleh {achievement.submittedBy.name} (
                    {achievement.submittedBy.email})
                  </p>
                  {achievement.description && (
                    <p className="mt-3 max-w-3xl text-sm normal-case leading-6 text-[#c8c4b5]">
                      {achievement.description}
                    </p>
                  )}
                </div>
                <a
                  className="inline-flex shrink-0 items-center gap-1.5 border border-amber-300/40 px-3 py-2 text-[10px] font-semibold tracking-[0.11em] text-amber-200 transition-colors hover:bg-amber-300/10"
                  href={achievement.evidenceUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  PERIKSA BUKTI
                  <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              </div>

              <label
                className="mt-5 block text-[10px] tracking-[0.12em] text-[#d8d4c2]"
                htmlFor={noteId}
              >
                CATATAN DOSEN
                <textarea
                  className="mt-2 min-h-20 w-full resize-y border border-white/15 bg-[#111111] px-4 py-3 text-sm normal-case text-[#f2eeda] outline-none placeholder:text-[#77756d] focus:border-[#ee6436] disabled:opacity-60"
                  disabled={busy}
                  id={noteId}
                  maxLength={2000}
                  onChange={(event) =>
                    setNotes((current) => ({
                      ...current,
                      [achievement.id]: event.target.value,
                    }))
                  }
                  placeholder="Wajib diisi untuk revisi atau penolakan; opsional bila diverifikasi."
                  value={notes[achievement.id] ?? ""}
                />
              </label>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  className="inline-flex min-h-10 items-center gap-2 bg-emerald-400 px-4 text-[10px] font-semibold tracking-[0.12em] text-[#141414] transition-colors hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={busy}
                  onClick={() => void handleDecision(achievement, "VERIFIED")}
                  type="button"
                >
                  {busyKey === `${achievement.id}:VERIFIED` ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin"
                    />
                  ) : (
                    <Check aria-hidden="true" className="h-4 w-4" />
                  )}
                  VERIFIKASI
                </button>
                <button
                  className="inline-flex min-h-10 items-center gap-2 border border-orange-300/45 px-4 text-[10px] font-semibold tracking-[0.12em] text-orange-200 transition-colors hover:bg-orange-300/10 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={busy}
                  onClick={() =>
                    void handleDecision(achievement, "REVISION_REQUESTED")
                  }
                  type="button"
                >
                  {busyKey === `${achievement.id}:REVISION_REQUESTED` ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin"
                    />
                  ) : (
                    <MessageSquareText aria-hidden="true" className="h-4 w-4" />
                  )}
                  MINTA REVISI
                </button>
                <button
                  className="inline-flex min-h-10 items-center gap-2 border border-red-400/45 px-4 text-[10px] font-semibold tracking-[0.12em] text-red-200 transition-colors hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={busy}
                  onClick={() => void handleDecision(achievement, "REJECTED")}
                  type="button"
                >
                  {busyKey === `${achievement.id}:REJECTED` ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin"
                    />
                  ) : (
                    <X aria-hidden="true" className="h-4 w-4" />
                  )}
                  TOLAK
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

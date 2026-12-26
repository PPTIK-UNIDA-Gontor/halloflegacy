"use client";

import { useState, type FormEvent } from "react";
import { ExternalLink, LoaderCircle, Pencil, Save, Trophy, X } from "lucide-react";
import ProjectAchievementEditor from "@/components/projects/ProjectAchievementEditor";
import { updateModeratorProjectAchievement } from "@/lib/moderator/client";
import type { StudentProjectAchievement } from "@/lib/projects/client";
import {
  PROJECT_ACHIEVEMENT_CATEGORY_LABELS,
  PROJECT_ACHIEVEMENT_LEVEL_LABELS,
  PROJECT_ACHIEVEMENT_STATUS_LABELS,
  type ProjectAchievementInput,
} from "@/lib/projects/shared/achievements";

const STATUS_CLASSES: Record<
  StudentProjectAchievement["verificationStatus"],
  string
> = {
  PENDING: "border-amber-300/40 bg-amber-300/10 text-amber-200",
  VERIFIED: "border-emerald-400/35 bg-emerald-400/10 text-emerald-200",
  REVISION_REQUESTED: "border-orange-300/40 bg-orange-300/10 text-orange-200",
  REJECTED: "border-red-400/35 bg-red-400/10 text-red-200",
};

function formatMonth(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function toAchievementInput(
  achievement: StudentProjectAchievement,
): ProjectAchievementInput {
  return {
    title: achievement.title,
    organizer: achievement.organizer,
    level: achievement.level,
    category: achievement.category,
    placementLabel: achievement.placementLabel,
    placementRank: achievement.placementRank,
    awardedAt: achievement.awardedAt,
    description: achievement.description ?? "",
    evidenceUrl: achievement.evidenceUrl ?? "",
  };
}

export default function ModeratorAchievementsSection({
  projectId,
  achievements,
  onSaved,
}: {
  projectId: string;
  achievements: StudentProjectAchievement[];
  onSaved: () => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProjectAchievementInput[]>([]);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (achievements.length === 0) {
    return null;
  }

  function startEdit(achievement: StudentProjectAchievement) {
    setErrorMessage(null);
    setSuccessMessage(null);
    setEditingId(achievement.id);
    setDraft([toAchievementInput(achievement)]);
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft([]);
    setErrorMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = draft[0];
    if (!editingId || !payload) return;

    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await updateModeratorProjectAchievement(projectId, editingId, payload);
      setEditingId(null);
      setDraft([]);
      setSuccessMessage("Metadata penghargaan berhasil diperbarui.");
      await onSaved();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan perubahan metadata penghargaan.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      aria-label="Penghargaan eksternal proyek"
      className="mt-5 border-t border-white/8 pt-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-amber-300">
          <Trophy aria-hidden="true" className="h-3.5 w-3.5" />
          PENGHARGAAN EKSTERNAL ({achievements.length})
        </p>
        <p className="text-[11px] normal-case text-[#8c8a7f]">
          Perubahan moderator langsung berlaku tanpa verifikasi ulang dosen.
        </p>
      </div>

      {errorMessage && (
        <p
          className="mt-3 border border-red-400/30 bg-red-400/8 px-3 py-2 text-xs normal-case text-red-200"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p className="mt-3 border border-emerald-400/30 bg-emerald-400/8 px-3 py-2 text-xs normal-case text-emerald-200">
          {successMessage}
        </p>
      )}

      <ul className="mt-3 space-y-3">
        {achievements.map((achievement) => {
          const isEditing = editingId === achievement.id;
          return (
            <li
              className="border border-white/12 bg-[#141414] p-4"
              key={achievement.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-flex border px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] ${STATUS_CLASSES[achievement.verificationStatus]}`}
                  >
                    {
                      PROJECT_ACHIEVEMENT_STATUS_LABELS[
                        achievement.verificationStatus
                      ]
                    }
                  </span>
                  <h3 className="mt-2.5 break-words text-sm font-semibold normal-case leading-6 text-[#f2eeda]">
                    {achievement.placementLabel} — {achievement.title}
                  </h3>
                  <p className="mt-1 break-words text-xs normal-case leading-5 text-[#8c8a7f]">
                    {achievement.organizer} ·{" "}
                    {
                      PROJECT_ACHIEVEMENT_CATEGORY_LABELS[
                        achievement.category
                      ]
                    }{" "}
                    · {PROJECT_ACHIEVEMENT_LEVEL_LABELS[achievement.level]} ·{" "}
                    {formatMonth(achievement.awardedAt)}
                  </p>
                  {achievement.description && (
                    <p className="mt-2 break-words text-xs normal-case leading-5 text-[#aaa79b]">
                      {achievement.description}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] normal-case text-[#77756d]">
                    {achievement.evidenceUrl && (
                      <a
                        className="inline-flex items-center gap-1 text-[#e2a66f] hover:text-white"
                        href={achievement.evidenceUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        LIHAT BUKTI
                        <ExternalLink aria-hidden="true" className="h-3 w-3" />
                      </a>
                    )}
                    {achievement.lecturerVerificationNote && (
                      <span className="break-words text-amber-200/80">
                        Catatan dosen: {achievement.lecturerVerificationNote}
                      </span>
                    )}
                  </div>
                </div>

                {!isEditing && (
                  <button
                    className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 border border-amber-300/35 px-3 text-[10px] tracking-widest text-amber-200 transition-colors hover:bg-amber-300/10"
                    disabled={saving}
                    onClick={() => startEdit(achievement)}
                    type="button"
                  >
                    <Pencil aria-hidden="true" className="h-3 w-3" />
                    EDIT
                  </button>
                )}
              </div>

              {isEditing && (
                <form
                  className="mt-4 border-t border-white/10 pt-4"
                  onSubmit={(event) => void handleSubmit(event)}
                >
                  <ProjectAchievementEditor
                    disabled={saving}
                    idPrefix={`moderator-${projectId}-${achievement.id}`}
                    maxItems={1}
                    onChange={setDraft}
                    value={draft}
                  />
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      className="inline-flex min-h-10 items-center gap-2 bg-amber-300 px-4 text-[10px] font-semibold tracking-widest text-[#141414] hover:bg-amber-200 disabled:opacity-50"
                      disabled={saving}
                      type="submit"
                    >
                      {saving ? (
                        <LoaderCircle
                          aria-hidden="true"
                          className="h-3.5 w-3.5 animate-spin"
                        />
                      ) : (
                        <Save aria-hidden="true" className="h-3.5 w-3.5" />
                      )}
                      SIMPAN PERUBAHAN
                    </button>
                    <button
                      className="inline-flex min-h-10 items-center gap-2 border border-white/15 px-4 text-[10px] tracking-widest text-[#aaa79b] hover:text-white disabled:opacity-50"
                      disabled={saving}
                      onClick={cancelEdit}
                      type="button"
                    >
                      <X aria-hidden="true" className="h-3.5 w-3.5" />
                      BATAL
                    </button>
                  </div>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

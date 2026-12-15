"use client";

import { useState, type FormEvent } from "react";
import {
  ExternalLink,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import ProjectAchievementEditor, {
  createEmptyProjectAchievementInput,
} from "@/components/projects/ProjectAchievementEditor";
import {
  createStudentProjectAchievement,
  deleteStudentProjectAchievement,
  updateStudentProjectAchievement,
  type StudentProject,
  type StudentProjectAchievement,
} from "@/lib/projects/client";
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

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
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

export default function ProjectAchievementsManager({
  project,
  onChanged,
}: {
  project: StudentProject;
  onChanged: () => Promise<void>;
}) {
  const [editingAchievementId, setEditingAchievementId] = useState<string | null>(
    null,
  );
  const [draft, setDraft] = useState<ProjectAchievementInput[]>([]);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isEditingNew = editingAchievementId === "new";

  function startCreate() {
    setErrorMessage(null);
    setSuccessMessage(null);
    setEditingAchievementId("new");
    setDraft([createEmptyProjectAchievementInput()]);
  }

  function startEdit(achievement: StudentProjectAchievement) {
    setErrorMessage(null);
    setSuccessMessage(null);
    setEditingAchievementId(achievement.id);
    setDraft([toAchievementInput(achievement)]);
  }

  function cancelEditing() {
    setEditingAchievementId(null);
    setDraft([]);
    setErrorMessage(null);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = draft[0];
    if (!payload) return;

    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      if (isEditingNew) {
        await createStudentProjectAchievement(project.id, payload);
      } else if (editingAchievementId) {
        await updateStudentProjectAchievement(
          project.id,
          editingAchievementId,
          payload,
        );
      }
      setEditingAchievementId(null);
      setDraft([]);
      setSuccessMessage("Penghargaan tersimpan dan menunggu verifikasi dosen.");
      await onChanged();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan penghargaan.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(achievement: StudentProjectAchievement) {
    if (
      !window.confirm(
        `Hapus penghargaan “${achievement.title}”? Tindakan ini tidak dapat dibatalkan.`,
      )
    ) {
      return;
    }

    setDeletingId(achievement.id);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await deleteStudentProjectAchievement(project.id, achievement.id);
      if (editingAchievementId === achievement.id) {
        setEditingAchievementId(null);
        setDraft([]);
      }
      setSuccessMessage("Penghargaan berhasil dihapus.");
      await onChanged();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal menghapus penghargaan.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section
      aria-label="Penghargaan eksternal proyek"
      className="mt-6 border-t border-white/10 pt-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 text-[10px] tracking-[0.14em] text-amber-300">
            <Trophy aria-hidden="true" className="h-3.5 w-3.5" />
            PENGHARGAAN EKSTERNAL ({project.achievements.length})
          </p>
          <p className="mt-2 max-w-2xl text-xs normal-case leading-5 text-[#8c8a7f]">
            Claim penghargaan tidak mengubah status publikasi proyek. Setiap
            claim akan diverifikasi dosen berdasarkan bukti yang dilampirkan.
          </p>
        </div>
        {project.isCreator && !editingAchievementId && (
          <button
            className="inline-flex min-h-10 items-center gap-2 border border-amber-300/40 px-3.5 text-[10px] font-semibold tracking-[0.12em] text-amber-200 transition-colors hover:bg-amber-300/10"
            onClick={startCreate}
            type="button"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            AJUKAN PENGHARGAAN
          </button>
        )}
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

      {project.achievements.length ? (
        <ul className="mt-5 space-y-3">
          {project.achievements.map((achievement) => (
            <li
              className="border border-white/12 bg-[#141414] p-4"
              key={achievement.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <span
                    className={`inline-flex border px-2.5 py-1 text-[9px] uppercase tracking-[0.12em] ${STATUS_CLASSES[achievement.verificationStatus]}`}
                  >
                    {PROJECT_ACHIEVEMENT_STATUS_LABELS[
                      achievement.verificationStatus
                    ]}
                  </span>
                  <h3 className="mt-3 text-sm font-semibold normal-case leading-6 text-[#f2eeda]">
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
                  </p>
                  {achievement.description && (
                    <p className="mt-2 text-xs normal-case leading-5 text-[#aaa79b]">
                      {achievement.description}
                    </p>
                  )}
                </div>

                {project.isCreator &&
                  achievement.verificationStatus !== "VERIFIED" &&
                  editingAchievementId !== achievement.id && (
                    <div className="flex shrink-0 gap-2">
                      <button
                        aria-label={`Ubah penghargaan ${achievement.title}`}
                        className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-[#aaa79b] transition-colors hover:border-amber-300/50 hover:text-amber-200 disabled:opacity-50"
                        disabled={deletingId === achievement.id || saving}
                        onClick={() => startEdit(achievement)}
                        type="button"
                      >
                        <Pencil aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <button
                        aria-label={`Hapus penghargaan ${achievement.title}`}
                        className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-[#aaa79b] transition-colors hover:border-red-400/50 hover:text-red-200 disabled:opacity-50"
                        disabled={deletingId === achievement.id || saving}
                        onClick={() => void handleDelete(achievement)}
                        type="button"
                      >
                        {deletingId === achievement.id ? (
                          <LoaderCircle
                            aria-hidden="true"
                            className="h-4 w-4 animate-spin"
                          />
                        ) : (
                          <Trash2 aria-hidden="true" className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] normal-case text-[#77756d]">
                {achievement.evidenceUrl && (
                  <a
                    className="inline-flex items-center gap-1.5 text-[#e2a66f] hover:text-white"
                    href={achievement.evidenceUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    LIHAT BUKTI
                    <ExternalLink aria-hidden="true" className="h-3 w-3" />
                  </a>
                )}
                {achievement.lecturerReviewedAt && (
                  <span>
                    Diputuskan dosen {formatDate(achievement.lecturerReviewedAt)}
                  </span>
                )}
                {achievement.verificationStatus === "VERIFIED" && (
                  <span>Penghargaan terverifikasi bersifat tetap dari sisi mahasiswa.</span>
                )}
              </div>

              {achievement.lecturerVerificationNote && (
                <p className="mt-3 border-l-2 border-amber-300/45 bg-amber-300/5 px-3 py-2 text-xs normal-case leading-5 text-amber-100">
                  Catatan dosen: {achievement.lecturerVerificationNote}
                </p>
              )}

              {editingAchievementId === achievement.id && (
                <form
                  className="mt-5 border-t border-white/10 pt-5"
                  onSubmit={(event) => void handleSave(event)}
                >
                  <ProjectAchievementEditor
                    disabled={saving}
                    idPrefix={`project-${project.id}-edit`}
                    maxItems={1}
                    onChange={setDraft}
                    value={draft}
                  />
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      className="inline-flex min-h-10 items-center gap-2 bg-amber-300 px-4 text-[10px] font-semibold tracking-[0.12em] text-[#141414] hover:bg-amber-200 disabled:opacity-50"
                      disabled={saving}
                      type="submit"
                    >
                      {saving ? (
                        <LoaderCircle
                          aria-hidden="true"
                          className="h-4 w-4 animate-spin"
                        />
                      ) : (
                        <Pencil aria-hidden="true" className="h-4 w-4" />
                      )}
                      SIMPAN & AJUKAN ULANG
                    </button>
                    <button
                      className="inline-flex min-h-10 items-center gap-2 border border-white/15 px-4 text-[10px] tracking-[0.12em] text-[#aaa79b] hover:text-white disabled:opacity-50"
                      disabled={saving}
                      onClick={cancelEditing}
                      type="button"
                    >
                      <X aria-hidden="true" className="h-4 w-4" />
                      BATAL
                    </button>
                  </div>
                </form>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 border border-dashed border-white/15 px-4 py-5 text-xs normal-case leading-5 text-[#8c8a7f]">
          Belum ada penghargaan eksternal yang diajukan untuk proyek ini.
        </p>
      )}

      {isEditingNew && (
        <form
          className="mt-5 border border-amber-300/25 bg-[#151310] p-4 sm:p-5"
          onSubmit={(event) => void handleSave(event)}
        >
          <h3 className="text-[10px] tracking-[0.14em] text-amber-300">
            AJUKAN PENGHARGAAN BARU
          </h3>
          <div className="mt-4">
            <ProjectAchievementEditor
              disabled={saving}
              idPrefix={`project-${project.id}-new`}
              maxItems={1}
              onChange={setDraft}
              value={draft}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              className="inline-flex min-h-10 items-center gap-2 bg-amber-300 px-4 text-[10px] font-semibold tracking-[0.12em] text-[#141414] hover:bg-amber-200 disabled:opacity-50"
              disabled={saving}
              type="submit"
            >
              {saving ? (
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <Plus aria-hidden="true" className="h-4 w-4" />
              )}
              KIRIM KE DOSEN
            </button>
            <button
              className="inline-flex min-h-10 items-center gap-2 border border-white/15 px-4 text-[10px] tracking-[0.12em] text-[#aaa79b] hover:text-white disabled:opacity-50"
              disabled={saving}
              onClick={cancelEditing}
              type="button"
            >
              <X aria-hidden="true" className="h-4 w-4" />
              BATAL
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

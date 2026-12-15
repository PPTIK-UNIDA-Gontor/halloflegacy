"use client";

import { Plus, Trash2 } from "lucide-react";
import {
  MAX_PROJECT_ACHIEVEMENTS,
  PROJECT_ACHIEVEMENT_CATEGORY_OPTIONS,
  PROJECT_ACHIEVEMENT_LEVEL_OPTIONS,
  type ProjectAchievementInput,
} from "@/lib/projects/shared/achievements";

const fieldClassName =
  "mt-2 w-full rounded-md border border-[#f2eeda]/15 bg-[#111111] px-4 py-3 text-sm normal-case text-[#f2eeda] outline-none transition-colors placeholder:text-[#77756d] focus:border-[#ee6436] disabled:cursor-not-allowed disabled:opacity-60";

export function createEmptyProjectAchievementInput(): ProjectAchievementInput {
  return {
    title: "",
    organizer: "",
    level: "NATIONAL",
    category: "COMPETITION",
    placementLabel: "",
    placementRank: null,
    awardedAt: "",
    description: "",
    evidenceUrl: "",
  };
}

function Field({
  label,
  htmlFor,
  hint,
  children,
  className = "",
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label
        className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]"
        htmlFor={htmlFor}
      >
        {label}
        {children}
      </label>
      {hint && (
        <p className="mt-2 text-xs normal-case leading-5 text-[#8c8a7f]">
          {hint}
        </p>
      )}
    </div>
  );
}

export default function ProjectAchievementEditor({
  value,
  onChange,
  disabled = false,
  idPrefix,
  maxItems = MAX_PROJECT_ACHIEVEMENTS,
}: {
  value: ProjectAchievementInput[];
  onChange: (value: ProjectAchievementInput[]) => void;
  disabled?: boolean;
  idPrefix: string;
  maxItems?: number;
}) {
  function updateAchievement(
    index: number,
    patch: Partial<ProjectAchievementInput>,
  ) {
    onChange(
      value.map((achievement, achievementIndex) =>
        achievementIndex === index
          ? { ...achievement, ...patch }
          : achievement,
      ),
    );
  }

  function removeAchievement(index: number) {
    onChange(
      value.filter((_, achievementIndex) => achievementIndex !== index),
    );
  }

  return (
    <div className="space-y-4">
      {value.map((achievement, index) => {
        const fieldId = (field: string) =>
          `${idPrefix}-achievement-${index}-${field}`;
        const monthValue = achievement.awardedAt
          ? achievement.awardedAt.slice(0, 7)
          : "";

        return (
          <fieldset
            className="border border-white/12 bg-[#141414] p-4 sm:p-5"
            key={index}
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <span className="text-[10px] tracking-[0.14em] text-amber-300">
                PENGHARGAAN {index + 1}
              </span>
              <button
                aria-label={`Hapus penghargaan ${index + 1}`}
                className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-[#aaa79b] transition-colors hover:border-red-400/50 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={disabled}
                onClick={() => removeAchievement(index)}
                type="button"
              >
                <Trash2 aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field
                className="md:col-span-2"
                htmlFor={fieldId("title")}
                label="NAMA PENGHARGAAN *"
              >
                <input
                  autoComplete="off"
                  className={fieldClassName}
                  disabled={disabled}
                  id={fieldId("title")}
                  maxLength={160}
                  minLength={3}
                  onChange={(event) =>
                    updateAchievement(index, { title: event.target.value })
                  }
                  placeholder="Contoh: Gemastik 2025 — Pengembangan Perangkat Lunak"
                  required
                  value={achievement.title}
                />
              </Field>

              <Field htmlFor={fieldId("organizer")} label="PENYELENGGARA *">
                <input
                  autoComplete="organization"
                  className={fieldClassName}
                  disabled={disabled}
                  id={fieldId("organizer")}
                  maxLength={120}
                  minLength={2}
                  onChange={(event) =>
                    updateAchievement(index, { organizer: event.target.value })
                  }
                  placeholder="Nama instansi atau penyelenggara"
                  required
                  value={achievement.organizer}
                />
              </Field>

              <Field
                htmlFor={fieldId("placementLabel")}
                label="PERINGKAT / GELAR *"
              >
                <input
                  className={fieldClassName}
                  disabled={disabled}
                  id={fieldId("placementLabel")}
                  maxLength={120}
                  onChange={(event) =>
                    updateAchievement(index, {
                      placementLabel: event.target.value,
                    })
                  }
                  placeholder="Contoh: Juara 1, Finalis, Best Paper"
                  required
                  value={achievement.placementLabel}
                />
              </Field>

              <Field htmlFor={fieldId("level")} label="TINGKAT *">
                <select
                  className={fieldClassName}
                  disabled={disabled}
                  id={fieldId("level")}
                  onChange={(event) =>
                    updateAchievement(index, {
                      level: event.target
                        .value as ProjectAchievementInput["level"],
                    })
                  }
                  required
                  value={achievement.level}
                >
                  {PROJECT_ACHIEVEMENT_LEVEL_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field htmlFor={fieldId("category")} label="KATEGORI *">
                <select
                  className={fieldClassName}
                  disabled={disabled}
                  id={fieldId("category")}
                  onChange={(event) =>
                    updateAchievement(index, {
                      category: event.target
                        .value as ProjectAchievementInput["category"],
                    })
                  }
                  required
                  value={achievement.category}
                >
                  {PROJECT_ACHIEVEMENT_CATEGORY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                hint="Opsional. Isi bila gelar punya angka, misalnya Juara 1 diisi 1."
                htmlFor={fieldId("placementRank")}
                label="PERINGKAT ANGKA (OPSIONAL)"
              >
                <input
                  className={fieldClassName}
                  disabled={disabled}
                  id={fieldId("placementRank")}
                  max={1000}
                  min={1}
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    updateAchievement(index, {
                      placementRank:
                        nextValue === "" ? null : Number(nextValue),
                    });
                  }}
                  placeholder="1"
                  type="number"
                  value={achievement.placementRank ?? ""}
                />
              </Field>

              <Field
                hint="Pilih bulan dan tahun penghargaan diterima."
                htmlFor={fieldId("awardedAt")}
                label="BULAN PENGHARGAAN *"
              >
                <input
                  className={fieldClassName}
                  disabled={disabled}
                  id={fieldId("awardedAt")}
                  max="2999-12"
                  min="2000-01"
                  onChange={(event) =>
                    updateAchievement(index, {
                      awardedAt: event.target.value
                        ? `${event.target.value}-01T00:00:00.000Z`
                        : "",
                    })
                  }
                  required
                  type="month"
                  value={monthValue}
                />
              </Field>

              <Field
                className="md:col-span-2"
                hint="Wajib berupa URL pengumuman penyelenggara, berita, sertifikat, atau dokumentasi yang dapat diperiksa dosen."
                htmlFor={fieldId("evidenceUrl")}
                label="URL BUKTI PENGHARGAAN *"
              >
                <input
                  className={fieldClassName}
                  disabled={disabled}
                  id={fieldId("evidenceUrl")}
                  onChange={(event) =>
                    updateAchievement(index, {
                      evidenceUrl: event.target.value,
                    })
                  }
                  placeholder="https://..."
                  required
                  type="url"
                  value={achievement.evidenceUrl}
                />
              </Field>

              <Field
                className="md:col-span-2"
                hint="Opsional, maks. 500 karakter."
                htmlFor={fieldId("description")}
                label="DESKRIPSI (OPSIONAL)"
              >
                <textarea
                  className={`${fieldClassName} min-h-24 resize-y`}
                  disabled={disabled}
                  id={fieldId("description")}
                  maxLength={500}
                  onChange={(event) =>
                    updateAchievement(index, {
                      description: event.target.value,
                    })
                  }
                  placeholder="Ceritakan singkat konteks penghargaan ini..."
                  value={achievement.description ?? ""}
                />
              </Field>
            </div>
          </fieldset>
        );
      })}

      <button
        className="inline-flex min-h-11 items-center gap-2 border border-amber-300/40 px-4 text-[10px] font-semibold tracking-[0.12em] text-amber-200 transition-colors hover:bg-amber-300/10 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled || value.length >= maxItems}
        hidden={value.length >= maxItems}
        onClick={() =>
          onChange([...value, createEmptyProjectAchievementInput()])
        }
        type="button"
      >
        <Plus aria-hidden="true" className="h-4 w-4" />
        TAMBAH PENGHARGAAN
      </button>
      <p className="text-xs normal-case leading-5 text-[#8c8a7f]">
        Maksimal {maxItems} penghargaan per proyek. Setiap
        penghargaan akan diperiksa dosen secara terpisah.
      </p>
    </div>
  );
}

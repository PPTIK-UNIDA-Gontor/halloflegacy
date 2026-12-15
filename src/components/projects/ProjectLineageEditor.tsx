"use client";

import { Plus, Trash2 } from "lucide-react";
import {
  LINEAGE_RELATION_LABELS,
  LINEAGE_RELATION_TYPES,
  MAX_LINEAGE_NOTES_LENGTH,
  MAX_PROJECT_LINEAGES,
  type LineageDraftInput,
} from "@/lib/projects/shared/lineage";
import type { LineageRelationType } from "@prisma/client";

export type LineageCandidateProject = {
  id: string;
  title: string;
  slug: string;
  angkatan: number;
};

type ProjectLineageEditorProps = {
  isPublished: boolean;
  candidateProjects: LineageCandidateProject[];
  incomingLineages: LineageDraftInput[];
  outgoingLineages: LineageDraftInput[];
  onIncomingChange: (next: LineageDraftInput[]) => void;
  onOutgoingChange: (next: LineageDraftInput[]) => void;
  disabled?: boolean;
};

const fieldClassName =
  "w-full border border-white/15 bg-[#121212] px-3 py-2 text-xs normal-case text-[#ddd8c2] outline-none transition-colors focus:border-[#ff8a2a]";

function LineageDirectionGroup({
  title,
  description,
  emptyLabel,
  addLabel,
  projectLabel,
  items,
  candidateProjects,
  onChange,
  disabled,
}: {
  title: string;
  description: string;
  emptyLabel: string;
  addLabel: string;
  projectLabel: string;
  items: LineageDraftInput[];
  candidateProjects: LineageCandidateProject[];
  onChange: (next: LineageDraftInput[]) => void;
  disabled?: boolean;
}) {
  const canAdd =
    !disabled &&
    candidateProjects.length > 0 &&
    items.length < MAX_PROJECT_LINEAGES;

  const handleAdd = () => {
    const usedIds = new Set(items.map((item) => item.projectId));
    const defaultProject =
      candidateProjects.find((candidate) => !usedIds.has(candidate.id)) ??
      candidateProjects[0];

    if (!defaultProject) {
      return;
    }

    onChange([
      ...items,
      {
        projectId: defaultProject.id,
        relationType: LINEAGE_RELATION_TYPES[0],
        notes: "",
      },
    ]);
  };

  const handleUpdate = (
    index: number,
    patch: Partial<LineageDraftInput>
  ) => {
    onChange(
      items.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  };

  const handleRemove = (index: number) => {
    onChange(items.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-3 border border-white/10 bg-[#151515] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] tracking-widest text-[#e2a66f]">{title}</p>
          <p className="mt-1 text-xs normal-case text-[#8c8a7f]">
            {description}
          </p>
        </div>
        <button
          className="inline-flex items-center gap-1.5 border border-white/15 bg-[#1f1f1f] px-2.5 py-1.5 text-[10px] tracking-widest text-[#ddd8c2] transition-colors hover:border-white/30 hover:bg-[#2a2a2a] disabled:cursor-not-allowed disabled:opacity-45"
          disabled={!canAdd}
          onClick={handleAdd}
          type="button"
        >
          <Plus aria-hidden="true" className="h-3 w-3" />
          {addLabel}
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-xs normal-case text-[#77756d]">{emptyLabel}</p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item, index) => (
            <div
              className="grid gap-2 border border-white/8 bg-[#1a1a1a] p-2.5 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto]"
              key={`${title}-${index}`}
            >
              <label className="block text-[10px] tracking-wider text-[#aaa79b]">
                {projectLabel}
                <select
                  className={`${fieldClassName} mt-1`}
                  disabled={disabled}
                  onChange={(event) =>
                    handleUpdate(index, { projectId: event.target.value })
                  }
                  value={item.projectId}
                >
                  <option value="">Pilih proyek terbit...</option>
                  {candidateProjects.map((candidate) => (
                    <option key={candidate.id} value={candidate.id}>
                      {candidate.title} ({candidate.angkatan})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-[10px] tracking-wider text-[#aaa79b]">
                TIPE RELASI
                <select
                  className={`${fieldClassName} mt-1`}
                  disabled={disabled}
                  onChange={(event) =>
                    handleUpdate(index, {
                      relationType: event.target.value as LineageRelationType,
                    })
                  }
                  value={item.relationType}
                >
                  {LINEAGE_RELATION_TYPES.map((relationType) => (
                    <option key={relationType} value={relationType}>
                      {LINEAGE_RELATION_LABELS[relationType]}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-end">
                <button
                  aria-label="Hapus relasi"
                  className="inline-flex h-[34px] items-center justify-center border border-white/15 bg-[#121212] px-2.5 text-[#aaa79b] transition-colors hover:border-red-400/50 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-45"
                  disabled={disabled}
                  onClick={() => handleRemove(index)}
                  title="Hapus relasi"
                  type="button"
                >
                  <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>

              <label className="block text-[10px] tracking-wider text-[#aaa79b] sm:col-span-3">
                CATATAN (OPSIONAL)
                <input
                  className={`${fieldClassName} mt-1`}
                  disabled={disabled}
                  maxLength={MAX_LINEAGE_NOTES_LENGTH}
                  onChange={(event) =>
                    handleUpdate(index, { notes: event.target.value })
                  }
                  placeholder="Contoh: Melanjutkan modul analitik dari versi angkatan 2023"
                  type="text"
                  value={item.notes ?? ""}
                />
              </label>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Form section for moderators/admins to manage directed lineage links between PUBLISHED projects.
 */
export function ProjectLineageEditor({
  isPublished,
  candidateProjects,
  incomingLineages,
  outgoingLineages,
  onIncomingChange,
  onOutgoingChange,
  disabled,
}: ProjectLineageEditorProps) {
  if (!isPublished) {
    return (
      <div className="border border-white/10 bg-[#151515] p-3.5 text-xs normal-case text-[#8c8a7f]">
        Jejak keterkaitan hanya dapat ditambahkan atau diubah ketika proyek
        berstatus <span className="text-[#ddd8c2]">PUBLISHED</span>.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {candidateProjects.length === 0 && (
        <p className="text-xs normal-case text-[#8c8a7f]">
          Belum ada proyek terbit lain yang dapat dikaitkan saat ini.
        </p>
      )}
      <LineageDirectionGroup
        addLabel="Tambah Proyek Asal"
        candidateProjects={candidateProjects}
        description="Proyek terbit yang menginspirasi atau menjadi fondasi proyek ini."
        disabled={disabled}
        emptyLabel="Belum ada proyek asal yang ditautkan."
        items={incomingLineages}
        onChange={onIncomingChange}
        projectLabel="PROYEK ASAL"
        title="TERINSPIRASI DARI / DIBANGUN DARI"
      />
      <LineageDirectionGroup
        addLabel="Tambah Karya Lanjutan"
        candidateProjects={candidateProjects}
        description="Proyek terbit lain yang melanjutkan atau mem-fork proyek ini."
        disabled={disabled}
        emptyLabel="Belum ada karya lanjutan yang ditautkan."
        items={outgoingLineages}
        onChange={onOutgoingChange}
        projectLabel="PROYEK LANJUTAN"
        title="KARYA LANJUTAN"
      />
    </div>
  );
}

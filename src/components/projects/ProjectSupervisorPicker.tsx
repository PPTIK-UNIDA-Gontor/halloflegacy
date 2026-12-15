"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import type { ProjectSupervisorOption } from "@/lib/projects/client";

type ProjectSupervisorPickerProps = {
  className?: string;
  currentSupervisorIds?: string[];
  disabled?: boolean;
  onChange?: (ids: string[]) => void;
  supervisors: ProjectSupervisorOption[];
};

export default function ProjectSupervisorPicker({
  className = "",
  currentSupervisorIds = [],
  disabled = false,
  onChange,
  supervisors,
}: ProjectSupervisorPickerProps) {
  const [selectedIds, setSelectedIds] =
    useState<string[]>(currentSupervisorIds);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedSet = new Set(selectedIds);

  function toggleSupervisor(id: string) {
    if (disabled) return;
    const nextIds = selectedSet.has(id)
      ? selectedIds.filter((item) => item !== id)
      : [...selectedIds, id];
    setSelectedIds(nextIds);
    onChange?.(nextIds);
  }

  function clearAll() {
    if (disabled || selectedIds.length === 0) return;
    setSelectedIds([]);
    onChange?.([]);
  }

  const filteredSupervisors = supervisors.filter((supervisor) => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return true;
    return `${supervisor.name} ${supervisor.nidn ?? ""}`
      .toLowerCase()
      .includes(keyword);
  });

  const selectedSupervisors = supervisors.filter((s) => selectedSet.has(s.id));

  return (
    <div ref={wrapperRef} className="relative">
      {selectedIds.map((id) => (
        <input key={id} name="supervisorIds" type="hidden" value={id} />
      ))}

      <button
        aria-expanded={open}
        className={`${className} flex items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:opacity-50`}
        disabled={disabled || supervisors.length === 0}
        onClick={() => setOpen((prev) => !prev)}
        type="button"
      >
        <span
          className={`truncate ${
            selectedSupervisors.length === 0
              ? "text-[#77756d]"
              : "text-[#f2eeda]"
          }`}
        >
          {supervisors.length === 0
            ? "Belum ada dosen terdaftar"
            : selectedSupervisors.length === 0
              ? "Pilih dosen pembimbing"
              : selectedSupervisors.length === 1
                ? selectedSupervisors[0].name
                : `${selectedSupervisors.length} dosen dipilih`}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-[#8c8a7f] transition-transform ${
            open ? "rotate-180 text-[#ee6436]" : ""
          }`}
        />
      </button>

      {selectedSupervisors.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {selectedSupervisors.map((supervisor) => (
            <span
              key={supervisor.id}
              className="inline-flex max-w-full items-center gap-1 rounded border border-[#ee6436]/35 bg-[#ee6436]/12 px-2 py-0.5 text-[11px] normal-case text-[#ff9a77]"
            >
              <span className="truncate">{supervisor.name}</span>
              <button
                aria-label={`Hapus ${supervisor.name}`}
                className="shrink-0 text-[#ff9a77]/80 hover:text-white"
                disabled={disabled}
                onClick={() => toggleSupervisor(supervisor.id)}
                type="button"
              >
                <X aria-hidden="true" className="h-3 w-3" />
              </button>
            </span>
          ))}
          {selectedSupervisors.length > 1 && (
            <button
              className="px-1 text-[10px] tracking-[0.08em] text-[#8c8a7f] hover:text-[#e2a66f]"
              disabled={disabled}
              onClick={clearAll}
              type="button"
            >
              HAPUS SEMUA
            </button>
          )}
        </div>
      )}

      {open && supervisors.length > 0 && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 overflow-hidden rounded-md border border-[#f2eeda]/20 bg-[#161616] shadow-xl">
          <div className="flex items-center gap-2 border-b border-[#f2eeda]/10 px-3 py-2">
            <Search
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 text-[#77756d]"
            />
            <input
              autoFocus
              className="w-full bg-transparent text-xs normal-case text-[#f2eeda] outline-none placeholder:text-[#77756d]"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama / NIDN..."
              type="text"
              value={query}
            />
            {query && (
              <button
                className="text-[#77756d] hover:text-[#f2eeda]"
                onClick={() => setQuery("")}
                type="button"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <ul className="max-h-48 overflow-y-auto py-1">
            {filteredSupervisors.length === 0 ? (
              <li className="px-3 py-2.5 text-xs normal-case text-[#8c8a7f]">
                Dosen tidak ditemukan.
              </li>
            ) : (
              filteredSupervisors.map((supervisor) => {
                const selected = selectedSet.has(supervisor.id);
                return (
                  <li key={supervisor.id}>
                    <button
                      className={`flex w-full items-center justify-between gap-2.5 px-3 py-2 text-left text-xs normal-case transition-colors ${
                        selected
                          ? "bg-[#ee6436]/15 text-[#ff9a77]"
                          : "text-[#d8d4c2] hover:bg-[#f2eeda]/6"
                      }`}
                      onClick={() => toggleSupervisor(supervisor.id)}
                      type="button"
                    >
                      <span className="min-w-0 flex-1 truncate">
                        <span>{supervisor.name}</span>
                        {supervisor.nidn && (
                          <span className="ml-1.5 text-[10px] text-[#77756d]">
                            {supervisor.nidn}
                          </span>
                        )}
                      </span>
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          selected
                            ? "border-[#ee6436] bg-[#ee6436] text-[#141414]"
                            : "border-[#f2eeda]/25"
                        }`}
                      >
                        {selected && (
                          <Check
                            aria-hidden="true"
                            className="h-3 w-3 stroke-[2.5]"
                          />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

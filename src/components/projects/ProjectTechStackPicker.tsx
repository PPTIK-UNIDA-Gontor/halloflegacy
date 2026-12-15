"use client";

import { useState } from "react";
import { Check, Plus, X } from "lucide-react";
import {
  MAX_CUSTOM_TECH_STACK_NAME_LENGTH,
  MAX_PROJECT_TECH_STACK,
  TECH_STACK_CATEGORIES,
  TECH_STACK_CATEGORY_META,
  type CustomTechStackInput,
  type TechStackCategory,
  type TechStackOption,
} from "@/lib/projects/shared/tech-stack";

type ProjectTechStackPickerProps = {
  options: TechStackOption[];
  value: string[];
  onChange: (nextIds: string[]) => void;
  customValue?: CustomTechStackInput[];
  onCustomChange?: (nextCustom: CustomTechStackInput[]) => void;
  loading?: boolean;
  disabled?: boolean;
};

export default function ProjectTechStackPicker({
  options,
  value,
  onChange,
  customValue = [],
  onCustomChange,
  loading = false,
  disabled = false,
}: ProjectTechStackPickerProps) {
  const [openCustomCategories, setOpenCustomCategories] = useState<
    Record<TechStackCategory, boolean>
  >({
    TECH_LANGUAGE: false,
    TECH_FRAMEWORK: false,
    TECH_DATABASE: false,
    TECH_INFRA_TOOLS: false,
  });
  const [draftNames, setDraftNames] = useState<
    Record<TechStackCategory, string>
  >({
    TECH_LANGUAGE: "",
    TECH_FRAMEWORK: "",
    TECH_DATABASE: "",
    TECH_INFRA_TOOLS: "",
  });
  const [categoryErrors, setCategoryErrors] = useState<
    Partial<Record<TechStackCategory, string>>
  >({});

  const selectedSet = new Set(value);
  const totalSelected = value.length + customValue.length;
  const limitReached = totalSelected >= MAX_PROJECT_TECH_STACK;

  function toggleOption(id: string) {
    if (disabled) return;
    if (selectedSet.has(id)) {
      onChange(value.filter((item) => item !== id));
      return;
    }
    if (limitReached) return;
    onChange([...value, id]);
  }

  function toggleCustomInput(category: TechStackCategory) {
    if (disabled) return;
    setOpenCustomCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
    setCategoryErrors((prev) => ({ ...prev, [category]: undefined }));
  }

  function handleAddCustom(category: TechStackCategory) {
    if (disabled || !onCustomChange) return;

    const normalizedName = draftNames[category].trim().replace(/\s+/g, " ");
    if (!normalizedName) {
      setCategoryErrors((prev) => ({
        ...prev,
        [category]: "Masukkan nama teknologi terlebih dahulu.",
      }));
      return;
    }

    if (normalizedName.length > MAX_CUSTOM_TECH_STACK_NAME_LENGTH) {
      setCategoryErrors((prev) => ({
        ...prev,
        [category]: `Maksimal ${MAX_CUSTOM_TECH_STACK_NAME_LENGTH} karakter.`,
      }));
      return;
    }

    const matchingPreset = options.find(
      (opt) =>
        opt.category === category &&
        opt.name.toLowerCase() === normalizedName.toLowerCase(),
    );
    if (matchingPreset) {
      if (!selectedSet.has(matchingPreset.id)) {
        if (limitReached) {
          setCategoryErrors((prev) => ({
            ...prev,
            [category]: `Maksimal ${MAX_PROJECT_TECH_STACK} tech stack per proyek.`,
          }));
          return;
        }
        onChange([...value, matchingPreset.id]);
      }
      setDraftNames((prev) => ({ ...prev, [category]: "" }));
      setCategoryErrors((prev) => ({ ...prev, [category]: undefined }));
      return;
    }

    const duplicateCustom = customValue.some(
      (item) =>
        item.category === category &&
        item.name.toLowerCase() === normalizedName.toLowerCase(),
    );
    if (duplicateCustom) {
      setCategoryErrors((prev) => ({
        ...prev,
        [category]: `"${normalizedName}" sudah ditambahkan di kategori ini.`,
      }));
      return;
    }

    if (limitReached) {
      setCategoryErrors((prev) => ({
        ...prev,
        [category]: `Maksimal ${MAX_PROJECT_TECH_STACK} tech stack per proyek.`,
      }));
      return;
    }

    onCustomChange([...customValue, { category, name: normalizedName }]);
    setDraftNames((prev) => ({ ...prev, [category]: "" }));
    setCategoryErrors((prev) => ({ ...prev, [category]: undefined }));
  }

  function removeCustom(category: TechStackCategory, name: string) {
    if (disabled || !onCustomChange) return;
    onCustomChange(
      customValue.filter(
        (item) => !(item.category === category && item.name === name),
      ),
    );
  }

  function clearAll() {
    if (disabled) return;
    onChange([]);
    onCustomChange?.([]);
    setCategoryErrors({});
  }

  if (loading) {
    return (
      <div className="border border-white/10 bg-[#111111] p-5 text-xs tracking-[0.12em] text-[#8c8a7f]">
        MEMUAT PILIHAN TECH STACK...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 text-[10px] tracking-[0.12em] text-[#8c8a7f]">
        <span>
          TERPILIH {totalSelected} / {MAX_PROJECT_TECH_STACK}
        </span>
        {totalSelected > 0 && (
          <button
            className="inline-flex cursor-pointer items-center gap-1.5 text-[#e2a66f] transition-colors hover:text-white disabled:opacity-50"
            disabled={disabled}
            onClick={clearAll}
            type="button"
          >
            <X aria-hidden="true" className="h-3 w-3" />
            KOSONGKAN PILIHAN
          </button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {TECH_STACK_CATEGORIES.map((category) => {
          const meta = TECH_STACK_CATEGORY_META[category];
          const categoryPresets = options.filter(
            (item) => item.category === category,
          );
          const categoryCustom = customValue.filter(
            (item) => item.category === category,
          );
          const isInputOpen = openCustomCategories[category];
          const error = categoryErrors[category];

          return (
            <fieldset
              className="rounded-md border border-[#f2eeda]/12 bg-[#111111] p-4 sm:p-5"
              key={category}
            >
              <legend className="px-1.5 text-[10px] font-semibold tracking-[0.12em] text-[#ee6436]">
                {meta.label.toUpperCase()}
              </legend>
              <p className="mb-3 text-xs normal-case leading-5 text-[#8c8a7f]">
                {meta.description}
              </p>

              <div className="flex flex-wrap gap-2">
                {categoryPresets.map((item) => {
                  const selected = selectedSet.has(item.id);
                  return (
                    <button
                      aria-pressed={selected}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded border px-3 py-1.5 text-xs normal-case transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                        selected
                          ? "border-[#ee6436] bg-[#ee6436]/18 text-[#ff9a77]"
                          : "border-[#f2eeda]/15 bg-[#171717] text-[#c8c4b5] hover:border-[#f2eeda]/40 hover:text-[#f2eeda]"
                      }`}
                      disabled={disabled || (!selected && limitReached)}
                      key={item.id}
                      onClick={() => toggleOption(item.id)}
                      type="button"
                    >
                      {selected && (
                        <Check
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0"
                        />
                      )}
                      <span>{item.name}</span>
                    </button>
                  );
                })}

                {categoryCustom.map((item) => (
                  <span
                    className="inline-flex items-center gap-1.5 rounded border border-[#ee6436] bg-[#ee6436]/18 px-3 py-1.5 text-xs normal-case text-[#ff9a77]"
                    key={`custom-${category}-${item.name}`}
                  >
                    <Check aria-hidden="true" className="h-3 w-3 shrink-0" />
                    <span>{item.name}</span>
                    <span className="text-[9px] uppercase tracking-[0.08em] text-[#f2eeda]/70">
                      Lainnya
                    </span>
                    <button
                      aria-label={`Hapus ${item.name}`}
                      className="ml-0.5 cursor-pointer text-[#ff9a77] hover:text-white disabled:opacity-50"
                      disabled={disabled}
                      onClick={() => removeCustom(category, item.name)}
                      type="button"
                    >
                      <X aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </span>
                ))}

                {onCustomChange && (
                  <button
                    aria-expanded={isInputOpen}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded border border-dashed px-3 py-1.5 text-xs normal-case transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                      isInputOpen
                        ? "border-[#ee6436] bg-[#ee6436]/10 text-[#ff9a77]"
                        : "border-[#f2eeda]/25 bg-[#161616] text-[#d8d4c2] hover:border-[#ee6436]/70 hover:text-[#ff9a77]"
                    }`}
                    disabled={disabled}
                    onClick={() => toggleCustomInput(category)}
                    type="button"
                  >
                    <Plus aria-hidden="true" className="h-3 w-3" />
                    <span>Lain-lain</span>
                  </button>
                )}
              </div>

              {onCustomChange && isInputOpen && (
                <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
                  <div className="flex gap-2">
                    <input
                      aria-label={`Tambah tech stack custom untuk ${meta.label}`}
                      className="min-w-0 flex-1 rounded border border-[#f2eeda]/15 bg-[#171717] px-3 py-2 text-xs normal-case text-[#f2eeda] outline-none placeholder:text-[#77756d] focus:border-[#ee6436] disabled:opacity-50"
                      disabled={disabled || limitReached}
                      maxLength={MAX_CUSTOM_TECH_STACK_NAME_LENGTH}
                      onChange={(event) => {
                        const val = event.target.value;
                        setDraftNames((prev) => ({
                          ...prev,
                          [category]: val,
                        }));
                        if (error) {
                          setCategoryErrors((prev) => ({
                            ...prev,
                            [category]: undefined,
                          }));
                        }
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          handleAddCustom(category);
                        }
                      }}
                      placeholder={`Ketik ${meta.shortLabel.toLowerCase()} lain...`}
                      type="text"
                      value={draftNames[category]}
                    />
                    <button
                      className="shrink-0 cursor-pointer rounded border border-[#ee6436]/50 bg-[#ee6436]/15 px-3.5 py-2 text-[10px] font-semibold tracking-[0.12em] text-[#ff9a77] transition-colors hover:bg-[#ee6436] hover:text-[#141414] disabled:cursor-not-allowed disabled:opacity-45"
                      disabled={disabled || limitReached}
                      onClick={() => handleAddCustom(category)}
                      type="button"
                    >
                      TAMBAH
                    </button>
                  </div>
                  {error && (
                    <p className="text-[11px] normal-case text-red-300">
                      {error}
                    </p>
                  )}
                </div>
              )}
            </fieldset>
          );
        })}
      </div>
    </div>
  );
}

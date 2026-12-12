"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  createAcademicTerm,
  deleteAcademicTerm,
  getAcademicTerms,
  updateAcademicTerm,
  type AcademicTermDto,
  type AcademicTermPayload,
} from "@/lib/admin/academic-terms-client";

type AcademicTermForm = Omit<AcademicTermPayload, "semesterNumber"> & {
  semesterNumber: string;
};

const EMPTY_FORM: AcademicTermForm = {
  academicYear: "",
  semesterType: "ODD",
  semesterNumber: "1",
  startDate: "",
  endDate: "",
  label: "",
};

const SEMESTER_LABELS = {
  ODD: "Ganjil",
  EVEN: "Genap",
  INTERMEDIATE: "Antara",
} as const;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

function toFormValue(term: AcademicTermDto): AcademicTermForm {
  return {
    academicYear: term.academicYear,
    semesterType: term.semesterType,
    semesterNumber: String(term.semesterNumber),
    startDate: term.startDate.slice(0, 10),
    endDate: term.endDate.slice(0, 10),
    label: term.label,
  };
}

export default function AcademicTermConsole() {
  const [terms, setTerms] = useState<AcademicTermDto[]>([]);
  const [form, setForm] = useState<AcademicTermForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadTerms = useCallback(async () => {
    setLoading(true);
    try {
      setTerms(await getAcademicTerms());
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memuat term akademik.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void getAcademicTerms()
      .then((data) => {
        if (!cancelled) {
          setTerms(data);
          setErrorMessage(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "Gagal memuat term akademik.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  function updateField<K extends keyof AcademicTermForm>(
    key: K,
    value: AcademicTermForm[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const payload: AcademicTermPayload = {
      ...form,
      semesterNumber: Number(form.semesterNumber),
    };

    try {
      if (editingId) {
        await updateAcademicTerm(editingId, payload);
        setSuccessMessage("Term akademik berhasil diperbarui.");
      } else {
        await createAcademicTerm(payload);
        setSuccessMessage("Term akademik berhasil ditambahkan.");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadTerms();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal menyimpan term akademik.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(term: AcademicTermDto) {
    if (
      !window.confirm(
        `Hapus term "${term.label}"? Term yang sudah dipakai proyek tidak bisa dihapus.`,
      )
    ) {
      return;
    }

    setDeletingId(term.id);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await deleteAcademicTerm(term.id);
      setTerms((current) => current.filter((item) => item.id !== term.id));
      if (editingId === term.id) resetForm();
      setSuccessMessage("Term akademik berhasil dihapus.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal menghapus term akademik.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-20 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 border-b border-[#f2eeda]/15 pb-8">
          <Link
            className="inline-flex items-center gap-2 text-[11px] tracking-[0.13em] text-[#aaa79b] transition-colors hover:text-[#ee6436]"
            href="/admin"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            KEMBALI KE ADMIN
          </Link>
          <div className="mt-7 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-[11px] tracking-[0.18em] text-[#ee6436]">
                ADMIN CONSOLE // ACADEMIC CALENDAR
              </p>
              <h1 className="mt-3 font-[SCHABO,sans-serif] text-[clamp(3rem,7vw,6rem)] uppercase leading-[0.9]">
                Term Akademik
              </h1>
            </div>
            <button
              className="inline-flex min-h-11 items-center gap-2 border border-[#f2eeda]/20 px-4 text-[11px] tracking-[0.12em] transition-colors hover:border-[#ee6436] disabled:opacity-50"
              disabled={loading}
              onClick={() => void loadTerms()}
              type="button"
            >
              <RefreshCw
                aria-hidden="true"
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              MUAT ULANG
            </button>
          </div>
          <p className="mt-5 max-w-2xl text-sm normal-case leading-6 text-[#aaa79b]">
            Atur periode akademik yang tersedia saat mahasiswa mengajukan karya.
            Term yang sudah dipakai proyek tidak dapat dihapus.
          </p>
        </header>

        {(errorMessage || successMessage) && (
          <div
            className={`mb-7 border p-4 text-sm normal-case ${
              errorMessage
                ? "border-red-400/30 bg-red-400/8 text-red-200"
                : "border-emerald-400/30 bg-emerald-400/8 text-emerald-200"
            }`}
            role={errorMessage ? "alert" : "status"}
          >
            {errorMessage ?? successMessage}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <section className="h-fit border border-[#f2eeda]/12 bg-[#1a1a1a] p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] tracking-[0.15em] text-[#ee6436]">
                  {editingId ? "EDIT PERIODE" : "PERIODE BARU"}
                </p>
                <h2 className="mt-2 font-[SCHABO,sans-serif] text-3xl uppercase">
                  {editingId ? "Perbarui Term" : "Tambah Term"}
                </h2>
              </div>
              {editingId ? (
                <button
                  aria-label="Batalkan edit"
                  className="rounded border border-white/15 p-2 text-[#aaa79b] hover:text-white"
                  onClick={resetForm}
                  type="button"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              ) : (
                <CalendarDays
                  aria-hidden="true"
                  className="h-6 w-6 text-[#ee6436]"
                />
              )}
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="text-[10px] tracking-[0.12em] text-[#c8c4b5]">
                  Tahun akademik *
                </span>
                <input
                  className="mt-2 w-full rounded border border-white/15 bg-[#111] px-3 py-3 text-sm normal-case outline-none focus:border-[#ee6436]"
                  onChange={(event) =>
                    updateField("academicYear", event.target.value)
                  }
                  pattern="\d{4}/\d{4}"
                  placeholder="2025/2026"
                  required
                  value={form.academicYear}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[10px] tracking-[0.12em] text-[#c8c4b5]">
                    Jenis semester *
                  </span>
                  <select
                    className="mt-2 w-full rounded border border-white/15 bg-[#111] px-3 py-3 text-sm normal-case outline-none focus:border-[#ee6436]"
                    onChange={(event) =>
                      updateField(
                        "semesterType",
                        event.target
                          .value as AcademicTermPayload["semesterType"],
                      )
                    }
                    value={form.semesterType}
                  >
                    <option value="ODD">Ganjil</option>
                    <option value="EVEN">Genap</option>
                    <option value="INTERMEDIATE">Antara</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-[10px] tracking-[0.12em] text-[#c8c4b5]">
                    Nomor semester *
                  </span>
                  <input
                    className="mt-2 w-full rounded border border-white/15 bg-[#111] px-3 py-3 text-sm normal-case outline-none focus:border-[#ee6436]"
                    max={14}
                    min={1}
                    onChange={(event) =>
                      updateField("semesterNumber", event.target.value)
                    }
                    required
                    type="number"
                    value={form.semesterNumber}
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[10px] tracking-[0.12em] text-[#c8c4b5]">
                  Label tampilan *
                </span>
                <input
                  className="mt-2 w-full rounded border border-white/15 bg-[#111] px-3 py-3 text-sm normal-case outline-none focus:border-[#ee6436]"
                  maxLength={120}
                  onChange={(event) => updateField("label", event.target.value)}
                  placeholder="Semester Ganjil 2025/2026"
                  required
                  value={form.label}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[10px] tracking-[0.12em] text-[#c8c4b5]">
                    Tanggal mulai *
                  </span>
                  <input
                    className="mt-2 w-full rounded border border-white/15 bg-[#111] px-3 py-3 text-sm outline-none focus:border-[#ee6436]"
                    onChange={(event) =>
                      updateField("startDate", event.target.value)
                    }
                    required
                    type="date"
                    value={form.startDate}
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] tracking-[0.12em] text-[#c8c4b5]">
                    Tanggal selesai *
                  </span>
                  <input
                    className="mt-2 w-full rounded border border-white/15 bg-[#111] px-3 py-3 text-sm outline-none focus:border-[#ee6436]"
                    onChange={(event) =>
                      updateField("endDate", event.target.value)
                    }
                    required
                    type="date"
                    value={form.endDate}
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  className="inline-flex min-h-12 items-center gap-2 bg-[#ee6436] px-5 text-[10px] font-semibold tracking-[0.13em] text-[#141414] transition-colors hover:bg-[#ff8055] disabled:opacity-50"
                  disabled={saving}
                  type="submit"
                >
                  {saving ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin"
                    />
                  ) : editingId ? (
                    <Save aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Plus aria-hidden="true" className="h-4 w-4" />
                  )}
                  {editingId ? "SIMPAN PERUBAHAN" : "TAMBAH TERM"}
                </button>
                {editingId && (
                  <button
                    className="inline-flex min-h-12 items-center gap-2 border border-white/15 px-5 text-[10px] tracking-[0.13em] text-[#c8c4b5] hover:border-white/40"
                    onClick={resetForm}
                    type="button"
                  >
                    BATAL
                  </button>
                )}
              </div>
            </form>
          </section>

          <section>
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <h2 className="font-[SCHABO,sans-serif] text-3xl uppercase">
                Daftar Periode
              </h2>
              <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
                {terms.length} TERM
              </span>
            </div>

            {loading ? (
              <div className="flex min-h-48 items-center justify-center border border-white/10 bg-[#1a1a1a] text-xs tracking-[0.12em] text-[#aaa79b]">
                <LoaderCircle
                  aria-hidden="true"
                  className="mr-3 h-4 w-4 animate-spin"
                />
                MEMUAT TERM AKADEMIK...
              </div>
            ) : terms.length === 0 ? (
              <div className="border border-dashed border-white/15 bg-[#1a1a1a] p-8 text-center">
                <p className="text-xs tracking-[0.12em] text-[#aaa79b]">
                  BELUM ADA TERM AKADEMIK
                </p>
                <p className="mt-3 text-sm normal-case leading-6 text-[#77756d]">
                  Tambahkan term agar mahasiswa dapat mulai mengajukan karya.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {terms.map((term) => (
                  <article
                    className="border border-[#f2eeda]/12 bg-[#1a1a1a] p-5"
                    key={term.id}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] tracking-[0.12em] text-[#ee6436]">
                          {term.academicYear} /{" "}
                          {SEMESTER_LABELS[term.semesterType]} / SEMESTER{" "}
                          {term.semesterNumber}
                        </p>
                        <h3 className="mt-2 text-lg font-medium normal-case">
                          {term.label}
                        </h3>
                        <p className="mt-2 text-xs normal-case text-[#8c8a7f]">
                          {formatDate(term.startDate)} —{" "}
                          {formatDate(term.endDate)}
                        </p>
                      </div>
                      <span className="rounded border border-white/10 px-2.5 py-1 text-[9px] tracking-[0.1em] text-[#aaa79b]">
                        {term._count?.projects ?? 0} PROYEK
                      </span>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2 border-t border-white/8 pt-4">
                      <button
                        className="inline-flex items-center gap-2 border border-white/12 px-3 py-2 text-[9px] tracking-[0.1em] text-[#c8c4b5] transition-colors hover:border-[#ee6436] hover:text-[#ee6436]"
                        onClick={() => {
                          setForm(toFormValue(term));
                          setEditingId(term.id);
                          setErrorMessage(null);
                          setSuccessMessage(null);
                        }}
                        type="button"
                      >
                        <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                        EDIT
                      </button>
                      <button
                        className="inline-flex items-center gap-2 border border-red-400/20 px-3 py-2 text-[9px] tracking-[0.1em] text-red-300 transition-colors hover:border-red-400 hover:bg-red-400/8 disabled:opacity-50"
                        disabled={deletingId === term.id}
                        onClick={() => void handleDelete(term)}
                        type="button"
                      >
                        {deletingId === term.id ? (
                          <LoaderCircle
                            aria-hidden="true"
                            className="h-3.5 w-3.5 animate-spin"
                          />
                        ) : (
                          <Trash2
                            aria-hidden="true"
                            className="h-3.5 w-3.5"
                          />
                        )}
                        HAPUS
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  GraduationCap,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  createSupervisor,
  deleteSupervisor,
  getSupervisors,
  updateSupervisor,
  type SupervisorDto,
  type SupervisorPayload,
} from "@/lib/admin/supervisors/client";

type SupervisorForm = SupervisorPayload;

const EMPTY_FORM: SupervisorForm = {
  name: "",
  nidn: "",
  email: "",
  isActive: true,
};

function toFormValue(supervisor: SupervisorDto): SupervisorForm {
  return {
    name: supervisor.name,
    nidn: supervisor.nidn ?? "",
    email: supervisor.email ?? "",
    isActive: supervisor.isActive,
  };
}

const inputClassName =
  "mt-2 w-full rounded border border-white/15 bg-[#111] px-3 py-3 text-sm normal-case outline-none focus:border-[#ee6436]";

export default function SupervisorConsole() {
  const [supervisors, setSupervisors] = useState<SupervisorDto[]>([]);
  const [form, setForm] = useState<SupervisorForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadSupervisors = useCallback(async () => {
    setLoading(true);
    try {
      setSupervisors(await getSupervisors());
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memuat supervisor.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void getSupervisors()
      .then((data) => {
        if (!cancelled) {
          setSupervisors(data);
          setErrorMessage(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "Gagal memuat supervisor.",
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

  function updateField<K extends keyof SupervisorForm>(
    key: K,
    value: SupervisorForm[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (editingId) {
        await updateSupervisor(editingId, form);
        setSuccessMessage("Supervisor berhasil diperbarui.");
      } else {
        await createSupervisor(form);
        setSuccessMessage("Supervisor berhasil ditambahkan.");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadSupervisors();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal menyimpan supervisor.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(supervisor: SupervisorDto) {
    const projectCount = supervisor._count?.projectSupervisors ?? 0;
    const warning =
      projectCount > 0
        ? `Hapus supervisor "${supervisor.name}"? Supervisor ini dipakai ${projectCount} proyek. Nama tetap tampil pada proyek lama, tetapi tidak lagi dapat dipilih untuk pengajuan baru.`
        : `Hapus supervisor "${supervisor.name}"?`;
    if (!window.confirm(warning)) {
      return;
    }

    setDeletingId(supervisor.id);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await deleteSupervisor(supervisor.id);
      setSupervisors((current) =>
        current.filter((item) => item.id !== supervisor.id),
      );
      if (editingId === supervisor.id) resetForm();
      setSuccessMessage("Supervisor berhasil dihapus.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal menghapus supervisor.",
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
              <h1 className="mt-3 font-[SCHABO,sans-serif] text-[clamp(3rem,7vw,6rem)] uppercase leading-[0.9]">
                Supervisor
              </h1>
            </div>
            <button
              className="inline-flex min-h-11 items-center gap-2 border border-[#f2eeda]/20 px-4 text-[11px] tracking-[0.12em] transition-colors hover:border-[#ee6436] disabled:opacity-50"
              disabled={loading}
              onClick={() => void loadSupervisors()}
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
            Kelola daftar dosen pembimbing yang dapat dipilih mahasiswa saat
            inisiasi proyek. Supervisor nonaktif tidak muncul pada pilihan,
            tetapi riwayat proyek yang sudah memakai nama tersebut tetap
            dipertahankan.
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
                  {editingId ? "EDIT SUPERVISOR" : "SUPERVISOR BARU"}
                </p>
                <h2 className="mt-2 font-[SCHABO,sans-serif] text-3xl uppercase">
                  {editingId ? "Perbarui Supervisor" : "Tambah Supervisor"}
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
                <GraduationCap
                  aria-hidden="true"
                  className="h-6 w-6 text-[#ee6436]"
                />
              )}
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="text-[10px] tracking-[0.12em] text-[#c8c4b5]">
                  Nama dosen pembimbing *
                </span>
                <input
                  className={inputClassName}
                  maxLength={160}
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                  placeholder="Dr. Nama Dosen, M.Kom."
                  required
                  value={form.name}
                />
              </label>

              <label className="block">
                <span className="text-[10px] tracking-[0.12em] text-[#c8c4b5]">
                  NIDN
                </span>
                <input
                  className={inputClassName}
                  maxLength={64}
                  onChange={(event) =>
                    updateField("nidn", event.target.value)
                  }
                  placeholder="Opsional, contoh: 0415088501"
                  value={form.nidn}
                />
                <span className="mt-2 block text-xs normal-case leading-5 text-[#8c8a7f]">
                  Ditampilkan di samping nama pada pilihan supervisor agar
                  mudah dibedakan.
                </span>
              </label>

              <label className="block">
                <span className="text-[10px] tracking-[0.12em] text-[#c8c4b5]">
                  Email
                </span>
                <input
                  className={inputClassName}
                  maxLength={254}
                  onChange={(event) =>
                    updateField("email", event.target.value)
                  }
                  placeholder="Opsional"
                  type="email"
                  value={form.email}
                />
              </label>

              <label className="flex cursor-pointer items-center gap-3">
                <input
                  checked={form.isActive}
                  className="h-4 w-4 accent-[#ee6436]"
                  onChange={(event) =>
                    updateField("isActive", event.target.checked)
                  }
                  type="checkbox"
                />
                <span className="text-[10px] tracking-[0.12em] text-[#c8c4b5]">
                  AKTIF — DAPAT DIPILIH SAAT INISIASI PROYEK
                </span>
              </label>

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
                  {editingId ? "SIMPAN PERUBAHAN" : "TAMBAH SUPERVISOR"}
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
                Daftar Supervisor
              </h2>
              <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
                {supervisors.length} SUPERVISOR
              </span>
            </div>

            {loading ? (
              <div className="flex min-h-48 items-center justify-center border border-white/10 bg-[#1a1a1a] text-xs tracking-[0.12em] text-[#aaa79b]">
                <LoaderCircle
                  aria-hidden="true"
                  className="mr-3 h-4 w-4 animate-spin"
                />
                MEMUAT SUPERVISOR...
              </div>
            ) : supervisors.length === 0 ? (
              <div className="border border-dashed border-white/15 bg-[#1a1a1a] p-8 text-center">
                <p className="text-xs tracking-[0.12em] text-[#aaa79b]">
                  BELUM ADA SUPERVISOR
                </p>
                <p className="mt-3 text-sm normal-case leading-6 text-[#77756d]">
                  Tambahkan dosen pembimbing agar mahasiswa dapat memilihnya
                  saat inisiasi proyek.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {supervisors.map((supervisor) => (
                  <article
                    className="border border-[#f2eeda]/12 bg-[#1a1a1a] p-5"
                    key={supervisor.id}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] tracking-[0.12em] text-[#ee6436]">
                          {supervisor.nidn
                            ? `NIDN ${supervisor.nidn}`
                            : "DOSEN PEMBIMBING"}
                        </p>
                        <h3 className="mt-2 text-lg font-medium normal-case">
                          {supervisor.name}
                        </h3>
                        {supervisor.email && (
                          <p className="mt-1 text-xs normal-case text-[#8c8a7f]">
                            {supervisor.email}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded border px-2.5 py-1 text-[9px] tracking-[0.1em] ${
                            supervisor.isActive
                              ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-300"
                              : "border-neutral-600/50 bg-neutral-800 text-neutral-400"
                          }`}
                        >
                          {supervisor.isActive ? "AKTIF" : "NONAKTIF"}
                        </span>
                        <span className="rounded border border-white/10 px-2.5 py-1 text-[9px] tracking-[0.1em] text-[#aaa79b]">
                          {supervisor._count?.projectSupervisors ?? 0} PROYEK
                        </span>
                      </div>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2 border-t border-white/8 pt-4">
                      <button
                        className="inline-flex items-center gap-2 border border-white/12 px-3 py-2 text-[9px] tracking-[0.1em] text-[#c8c4b5] transition-colors hover:border-[#ee6436] hover:text-[#ee6436]"
                        onClick={() => {
                          setForm(toFormValue(supervisor));
                          setEditingId(supervisor.id);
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
                        disabled={deletingId === supervisor.id}
                        onClick={() => void handleDelete(supervisor)}
                        type="button"
                      >
                        {deletingId === supervisor.id ? (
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

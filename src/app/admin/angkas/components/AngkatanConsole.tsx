"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  LoaderCircle,
  Plus,
  RefreshCw,
  Trash2,
  Users,
} from "lucide-react";
import {
  createAngkatan,
  deleteAngkatan,
  getAdminAngkatas,
} from "@/lib/admin/angkatas/client";
import { ANGKATAN_MAX_YEAR, ANGKATAN_MIN_YEAR } from "@/lib/admin/angkatas/validation";

const inputClassName =
  "mt-2 w-full rounded border border-white/15 bg-[#111] px-3 py-3 text-sm normal-case outline-none focus:border-[#ee6436]";

export default function AngkatanConsole() {
  const [angkatas, setAngkatas] = useState<number[]>([]);
  const [yearInput, setYearInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadAngkatas = useCallback(async () => {
    setLoading(true);
    try {
      setAngkatas(await getAdminAngkatas());
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memuat angkatan.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void getAdminAngkatas()
      .then((data) => {
        if (!cancelled) {
          setAngkatas(data);
          setErrorMessage(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "Gagal memuat angkatan.",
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const year = Number(yearInput);
    if (!Number.isInteger(year)) {
      setErrorMessage("Angkatan harus berupa tahun yang valid.");
      setSaving(false);
      return;
    }

    try {
      const created = await createAngkatan(year);
      setAngkatas((current) =>
        current.includes(created)
          ? current
          : [...current, created].sort((a, b) => a - b),
      );
      setYearInput("");
      setSuccessMessage(`Angkatan ${created} berhasil ditambahkan.`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal menambah angkatan.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(angkatan: number) {
    if (!window.confirm(`Hapus angkatan "${angkatan}"?`)) {
      return;
    }

    setDeletingId(angkatan);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await deleteAngkatan(angkatan);
      setAngkatas((current) => current.filter((item) => item !== angkatan));
      setSuccessMessage(`Angkatan ${angkatan} berhasil dihapus.`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal menghapus angkatan.",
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
                Angkatan
              </h1>
            </div>
            <button
              className="inline-flex min-h-11 items-center gap-2 border border-[#f2eeda]/20 px-4 text-[11px] tracking-[0.12em] transition-colors hover:border-[#ee6436] disabled:opacity-50"
              disabled={loading}
              onClick={() => void loadAngkatas()}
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
            Daftar angkatan ini adalah satu-satunya pilihan yang muncul saat
            mahasiswa baru mendaftar. Tambahkan angkatan atau hapus angkatan
            yang sudah tidak berlaku; pengguna tidak dapat mengetik tahun
            secara bebas.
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
                  ANGKATAN BARU
                </p>
                <h2 className="mt-2 font-[SCHABO,sans-serif] text-3xl uppercase">
                  Tambah Angkatan
                </h2>
              </div>
              <Users aria-hidden="true" className="h-6 w-6 text-[#ee6436]" />
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="text-[10px] tracking-[0.12em] text-[#c8c4b5]">
                  Tahun angkatan *
                </span>
                <input
                  className={inputClassName}
                  inputMode="numeric"
                  max={ANGKATAN_MAX_YEAR}
                  min={ANGKATAN_MIN_YEAR}
                  onChange={(event) => setYearInput(event.target.value)}
                  placeholder="Contoh: 2024"
                  required
                  type="number"
                  value={yearInput}
                />
                <span className="mt-2 block text-xs normal-case leading-5 text-[#8c8a7f]">
                  Tahun mulai masuk perkuliahan, misalnya 2024 untuk
                  &ldquo;Angkatan 2024&rdquo;.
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
                  ) : (
                    <Plus aria-hidden="true" className="h-4 w-4" />
                  )}
                  TAMBAH ANGKATAN
                </button>
              </div>
            </form>
          </section>

          <section className="border border-[#f2eeda]/12 bg-[#1a1a1a] p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] tracking-[0.15em] text-[#ee6436]">
                  TERDAFTAR — {angkatas.length} ANGKATAN
                </p>
                <h2 className="mt-2 font-[SCHABO,sans-serif] text-3xl uppercase">
                  Daftar Angkatan
                </h2>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center gap-3 py-10 text-xs tracking-[0.12em] text-[#aaa79b]">
                <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin" />
                MEMUAT ANGKATAN...
              </div>
            ) : angkatas.length === 0 ? (
              <p className="py-10 text-sm normal-case leading-6 text-[#aaa79b]">
                Belum ada angkatan yang terdaftar. Tambahkan tahun angkatan
                pertama agar pilihan tersedia pada formulir registrasi.
              </p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {angkatas.map((angkatan) => (
                  <li
                    key={angkatan}
                    className="flex items-center justify-between gap-3 border border-[#f2eeda]/12 bg-[#111111] px-4 py-3"
                  >
                    <span className="font-[SCHABO,sans-serif] text-2xl">
                      {angkatan}
                    </span>
                    <button
                      aria-label={`Hapus angkatan ${angkatan}`}
                      className="rounded border border-white/15 p-2 text-[#aaa79b] transition-colors hover:border-red-400/50 hover:text-red-300 disabled:opacity-50"
                      disabled={deletingId === angkatan}
                      onClick={() => void handleDelete(angkatan)}
                      type="button"
                    >
                      {deletingId === angkatan ? (
                        <LoaderCircle
                          aria-hidden="true"
                          className="h-4 w-4 animate-spin"
                        />
                      ) : (
                        <Trash2 aria-hidden="true" className="h-4 w-4" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

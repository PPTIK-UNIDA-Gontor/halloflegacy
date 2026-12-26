"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  SkipForward,
} from "lucide-react";
import { parseApiResponse } from "@/lib/api-response";
import {
  MAX_NIM_OR_NIDN_LENGTH,
  resolveSafeRedirectTarget,
} from "@/lib/auth/onboarding";
import { acceptProjectInvitation } from "@/lib/projects/client";

type StepId = "angkatan" | "nim" | "github";

const STEPS: Array<{
  id: StepId;
  number: string;
  label: string;
  required: boolean;
  title: string;
  description: string;
}> = [
  {
    id: "angkatan",
    number: "01",
    label: "ANGKATAN",
    required: true,
    title: "Tahun Angkatan Anda",
    description:
      "Data ini wajib diisi agar karya dan profil Anda tercatat pada angkatan yang tepat.",
  },
  {
    id: "nim",
    number: "02",
    label: "NIM / NIDN",
    required: false,
    title: "Nomor Induk Mahasiswa / Dosen",
    description:
      "Opsional. Memudahkan identifikasi akademik di portal internal. Bisa dilewati sekarang.",
  },
  {
    id: "github",
    number: "03",
    label: "GITHUB",
    required: false,
    title: "Username GitHub",
    description:
      "Opsional. Tautan profil GitHub akan ditampilkan di halaman kreator Anda.",
  },
];

async function saveOnboardingPatch(payload: Record<string, unknown>) {
  const response = await fetch("/api/auth/onboarding", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseApiResponse<{
    user: {
      id: string;
      angkatan: number | null;
      nimOrNidn: string | null;
      githubUsername: string | null;
    };
  }>(response, "Gagal menyimpan data profil.");
}

export default function OnboardingWizard({
  userName,
  angkatanOptions,
  initialAngkatan,
  initialNimOrNidn,
  initialGithubUsername,
  redirectParam,
  inviteToken,
}: {
  userName: string;
  angkatanOptions: number[];
  initialAngkatan: number | null;
  initialNimOrNidn: string | null;
  initialGithubUsername: string | null;
  redirectParam: string | null;
  inviteToken: string | null;
}) {
  const router = useRouter();
  const redirectTo = resolveSafeRedirectTarget(redirectParam);

  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [angkatan, setAngkatan] = useState(
    initialAngkatan ? String(initialAngkatan) : "",
  );
  const [nimOrNidn, setNimOrNidn] = useState(initialNimOrNidn ?? "");
  const [githubUsername, setGithubUsername] = useState(
    initialGithubUsername ?? "",
  );
  const [saving, setSaving] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const currentStep = STEPS[stepIndex];
  const progressPercent = ((stepIndex + 1) / STEPS.length) * 100;

  function goToStep(nextIndex: number) {
    setErrorMessage(null);
    setDirection(nextIndex >= stepIndex ? 1 : -1);
    setStepIndex(nextIndex);
  }

  async function finishOnboarding() {
    setFinishing(true);
    setErrorMessage(null);
    try {
      if (inviteToken) {
        await acceptProjectInvitation(inviteToken);
        router.push("/proyek-saya");
        router.refresh();
        return;
      }
      router.push(redirectTo);
      router.refresh();
    } catch (error) {
      setFinishing(false);
      setErrorMessage(
        error instanceof Error
          ? `Profil tersimpan, tetapi undangan belum dapat diterima: ${error.message}`
          : "Profil tersimpan, tetapi gagal mengarahkan ke halaman tujuan.",
      );
    }
  }

  async function handleNextSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (currentStep.id === "angkatan") {
      const trimmed = angkatan.trim();
      if (!trimmed) {
        setErrorMessage("Silakan pilih angkatan terlebih dahulu.");
        return;
      }
      const parsed = Number(trimmed);
      if (!Number.isInteger(parsed)) {
        setErrorMessage("Angkatan tidak valid.");
        return;
      }

      setSaving(true);
      try {
        await saveOnboardingPatch({ angkatan: parsed });
        goToStep(1);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Gagal menyimpan angkatan.",
        );
      } finally {
        setSaving(false);
      }
      return;
    }

    if (currentStep.id === "nim") {
      const trimmed = nimOrNidn.trim();
      if (!trimmed) {
        goToStep(2);
        return;
      }

      setSaving(true);
      try {
        await saveOnboardingPatch({ nimOrNidn: trimmed });
        goToStep(2);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Gagal menyimpan NIM / NIDN.",
        );
      } finally {
        setSaving(false);
      }
      return;
    }

    const cleanedGithub = githubUsername.trim().replace(/^@+/, "");
    if (!cleanedGithub) {
      await finishOnboarding();
      return;
    }

    setSaving(true);
    try {
      await saveOnboardingPatch({ githubUsername: cleanedGithub });
      await finishOnboarding();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan username GitHub.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSkip() {
    if (currentStep.required || saving || finishing) return;
    if (stepIndex < STEPS.length - 1) {
      goToStep(stepIndex + 1);
      return;
    }
    await finishOnboarding();
  }

  const busy = saving || finishing;

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#141414] text-[12px] uppercase text-[#f2eeda] font-[Geist_Mono,monospace] [&_a]:text-inherit [&_a]:no-underline">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.055)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
      />

      <section className="mx-auto grid min-h-svh w-full max-w-[2000px] place-items-center p-4 pt-24 sm:pt-28 max-[600px]:p-3 max-[600px]:pt-22">
        <div className="relative flex min-h-[calc(100svh-8rem)] w-full items-center justify-center overflow-hidden bg-[#262626] [clip-path:polygon(4rem_0,calc(100%_-_4rem)_0,100%_4rem,100%_calc(100%_-_4rem),calc(100%_-_4rem)_100%,4rem_100%,0_calc(100%_-_4rem),0_4rem)] max-[1000px]:[clip-path:none] max-[600px]:rounded-lg">
          <Image
            alt="Latar arsitektur ruang pamer Hall of Legacy"
            className="absolute object-cover opacity-25"
            fill
            priority
            sizes="100vw"
            src="/hero.jpg"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-1 bg-[linear-gradient(125deg,rgba(14,14,14,0.94)_0%,rgba(20,20,20,0.85)_55%,rgba(14,14,14,0.95)_100%)]"
          />

          <div className="relative z-2 w-full max-w-xl px-4 py-12 sm:px-6">
            <div className="mb-6 text-center">
              <p className="inline-flex items-center gap-2 rounded border border-[#f2eeda]/15 bg-[#141414]/80 px-3.5 py-1.5 text-[10px] tracking-[0.14em] text-[#ee6436]">
                <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                AKUN TERDAFTAR // {userName}
              </p>
              <h1 className="mt-4 font-[SCHABO,sans-serif] text-[clamp(2.8rem,6vw,4.5rem)] font-medium uppercase leading-[0.9] tracking-[-0.01em]">
                Lengkapi Profil
              </h1>
              <p className="mx-auto mt-3 max-w-md text-xs normal-case leading-6 text-[#aaa79b] font-[Host_Grotesk,sans-serif]">
                Satu langkah kecil setiap kali — data opsional dapat dilewati
                dan Anda langsung kembali ke Hall of Legacy.
              </p>
            </div>

            <div className="rounded-xl border border-[#f2eeda]/18 bg-[#141414]/95 p-6 shadow-2xl backdrop-blur-md sm:p-8">
              {/* Step Indicator */}
              <div className="mb-6">
                <div className="mb-3 flex items-center justify-between gap-2 text-[10px] tracking-[0.14em]">
                  <span className="text-[#f2eeda]">
                    LANGKAH {stepIndex + 1} DARI {STEPS.length}
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 text-[9px] tracking-[0.14em] ${
                      currentStep.required
                        ? "border-[#ee6436]/50 bg-[#ee6436]/12 text-[#ff936d]"
                        : "border-white/15 bg-white/5 text-[#aaa79b]"
                    }`}
                  >
                    {currentStep.required ? "WAJIB" : "OPSIONAL"}
                  </span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#ee6436] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-[9px] tracking-[0.12em]">
                  {STEPS.map((step, index) => (
                    <span
                      className={`truncate ${
                        index === stepIndex
                          ? "text-[#f2eeda]"
                          : index < stepIndex
                            ? "text-emerald-400"
                            : "text-[#6f6d66]"
                      }`}
                      key={step.id}
                    >
                      {step.number} / {step.label}
                    </span>
                  ))}
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="mb-5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs normal-case leading-5 text-red-300 font-[Host_Grotesk,sans-serif]"
                >
                  {errorMessage}
                </div>
              )}

              <form onSubmit={(event) => void handleNextSubmit(event)} noValidate>
                <div className="min-h-48 overflow-hidden">
                  <AnimatePresence custom={direction} mode="wait">
                    <motion.div
                      animate={{ opacity: 1, x: 0 }}
                      custom={direction}
                      exit={{ opacity: 0, x: direction * -24 }}
                      initial={{ opacity: 0, x: direction * 24 }}
                      key={currentStep.id}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                    >
                      <h2 className="font-[SCHABO,sans-serif] text-3xl uppercase leading-none text-[#f2eeda]">
                        {currentStep.title}
                      </h2>
                      <p className="mt-2.5 text-sm normal-case leading-6 text-[#b8b5a8] font-[Host_Grotesk,sans-serif]">
                        {currentStep.description}
                      </p>

                      {currentStep.id === "angkatan" && (
                        <div className="mt-5">
                          {angkatanOptions.length === 0 ? (
                            <p className="rounded-lg border border-amber-300/35 bg-amber-300/8 px-4 py-3 text-xs normal-case leading-5 text-amber-200 font-[Host_Grotesk,sans-serif]">
                              Belum ada daftar angkatan yang tersedia. Hubungi
                              admin untuk menambahkan angkatan terlebih dahulu.
                            </p>
                          ) : angkatanOptions.length <= 12 ? (
                            <div
                              aria-label="Pilih angkatan"
                              className="grid grid-cols-3 gap-2.5 sm:grid-cols-4"
                              role="radiogroup"
                            >
                              {angkatanOptions.map((option) => {
                                const selected = angkatan === String(option);
                                return (
                                  <button
                                    aria-checked={selected}
                                    className={`min-h-12 cursor-pointer rounded-lg border px-3 text-sm font-semibold transition-colors font-[Geist_Mono,monospace] ${
                                      selected
                                        ? "border-[#ee6436] bg-[#ee6436] text-[#141414]"
                                        : "border-[#f2eeda]/15 bg-[#1d1d1d] text-[#f2eeda] hover:border-[#ee6436]/60"
                                    }`}
                                    disabled={busy}
                                    key={option}
                                    onClick={() => setAngkatan(String(option))}
                                    role="radio"
                                    type="button"
                                  >
                                    {option}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <select
                              aria-label="Pilih angkatan"
                              className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-3.5 text-sm normal-case text-[#f2eeda] font-[Host_Grotesk,sans-serif] transition-colors focus:border-[#ee6436] focus:outline-none"
                              disabled={busy}
                              onChange={(e) => setAngkatan(e.target.value)}
                              required
                              value={angkatan}
                            >
                              <option value="" disabled>
                                Pilih tahun angkatan
                              </option>
                              {angkatanOptions.map((option) => (
                                <option key={option} value={String(option)}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      )}

                      {currentStep.id === "nim" && (
                        <div className="mt-5 space-y-1.5">
                          <label
                            className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
                            htmlFor="onboarding-nim"
                          >
                            NIM / NIDN{" "}
                            <span className="text-[#8c8a7f]/60">
                              (Opsional)
                            </span>
                          </label>
                          <input
                            autoFocus
                            className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-3.5 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] transition-colors focus:border-[#ee6436] focus:outline-none"
                            disabled={busy}
                            id="onboarding-nim"
                            maxLength={MAX_NIM_OR_NIDN_LENGTH}
                            name="nimOrNidn"
                            onChange={(e) => setNimOrNidn(e.target.value)}
                            placeholder="Contoh: 2110511001"
                            type="text"
                            value={nimOrNidn}
                          />
                        </div>
                      )}

                      {currentStep.id === "github" && (
                        <div className="mt-5 space-y-1.5">
                          <label
                            className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
                            htmlFor="onboarding-github"
                          >
                            Username GitHub{" "}
                            <span className="text-[#8c8a7f]/60">
                              (Opsional)
                            </span>
                          </label>
                          <div className="relative">
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-sm text-[#8c8a7f]"
                            >
                              @
                            </span>
                            <input
                              autoFocus
                              className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] py-3.5 pl-9 pr-4 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] transition-colors focus:border-[#ee6436] focus:outline-none"
                              disabled={busy}
                              id="onboarding-github"
                              maxLength={40}
                              name="githubUsername"
                              onChange={(e) => setGithubUsername(e.target.value)}
                              placeholder="username-github"
                              type="text"
                              value={githubUsername}
                            />
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#f2eeda]/10 pt-5">
                  <div className="flex items-center gap-2">
                    {stepIndex > 0 && (
                      <button
                        className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 px-3.5 text-[10px] tracking-[0.12em] text-[#aaa79b] transition-colors hover:border-white/35 hover:text-[#f2eeda] disabled:opacity-50"
                        disabled={busy}
                        onClick={() => goToStep(stepIndex - 1)}
                        type="button"
                      >
                        <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
                        KEMBALI
                      </button>
                    )}
                    {!currentStep.required && (
                      <button
                        className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 px-3.5 text-[10px] tracking-[0.12em] text-[#d8d4c2] transition-colors hover:border-[#f2eeda]/40 hover:text-white disabled:opacity-50"
                        disabled={busy}
                        onClick={() => void handleSkip()}
                        type="button"
                      >
                        <SkipForward aria-hidden="true" className="h-3.5 w-3.5" />
                        LEWATI
                      </button>
                    )}
                  </div>

                  <button
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#ee6436] px-5 text-[10px] font-semibold tracking-[0.14em] text-[#141414] transition-colors hover:bg-[#ff8055] disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={
                      busy ||
                      (currentStep.id === "angkatan" &&
                        angkatanOptions.length === 0)
                    }
                    type="submit"
                  >
                    {busy ? (
                      <>
                        <LoaderCircle
                          aria-hidden="true"
                          className="h-3.5 w-3.5 animate-spin"
                        />
                        {finishing ? "MEMPROSES..." : "MENYIMPAN..."}
                      </>
                    ) : stepIndex < STEPS.length - 1 ? (
                      <>
                        SIMPAN & LANJUT
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        SIMPAN & SELESAI
                        <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

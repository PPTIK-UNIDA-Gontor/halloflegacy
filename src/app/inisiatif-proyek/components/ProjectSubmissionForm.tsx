"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  LoaderCircle,
  Send,
} from "lucide-react";
import ProjectAchievementEditor from "@/components/projects/ProjectAchievementEditor";
import ProjectCollaboratorPicker from "@/components/projects/ProjectCollaboratorPicker";
import ProjectInvitationDrafts from "@/components/projects/ProjectInvitationDrafts";
import ProjectSupervisorPicker from "@/components/projects/ProjectSupervisorPicker";
import ProjectTechStackPicker from "@/components/projects/ProjectTechStackPicker";
import { useFeedback } from "@/components/feedback/FeedbackProvider";
import {
  getProjectSubmissionOptions,
  postProjectSubmission,
  type ProjectCollaborator,
  type ProjectSubmissionOptions,
  type ProjectSubmissionPayload,
  type ProjectSubmissionResult,
} from "@/lib/projects/client";
import type { ProjectAchievementInput } from "@/lib/projects/shared/achievements";
import type { CustomTechStackInput } from "@/lib/projects/shared/tech-stack";
import {
  PROJECT_TYPES,
  REPO_ACCESS_OPTIONS,
  STUDY_LEVELS,
} from "@/lib/projects/shared/options";

type ProjectSubmissionFormProps = {
  creatorAngkatan: number | null;
};

const fieldClassName =
  "mt-2 w-full rounded-md border border-[#f2eeda]/15 bg-[#111111] px-4 py-3 text-sm normal-case text-[#f2eeda] outline-none transition-colors placeholder:text-[#77756d] focus:border-[#ee6436]";

function FormField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[11px] tracking-[0.12em] text-[#d8d4c2]">
        {label}
      </span>
      {children}
      {hint && (
        <span className="mt-2 block text-xs normal-case leading-5 text-[#8c8a7f]">
          {hint}
        </span>
      )}
    </label>
  );
}

function FormSection({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-[#f2eeda]/12 pt-7 sm:pt-9">
      <div className="mb-6 flex items-baseline gap-4">
        <span className="text-xs text-[#ee6436]">{number}</span>
        <h2 className="font-[SCHABO,sans-serif] text-3xl uppercase tracking-wide sm:text-4xl">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

export default function ProjectSubmissionForm({
  creatorAngkatan,
}: ProjectSubmissionFormProps) {
  const { toast, showDialog } = useFeedback();
  const [options, setOptions] = useState<ProjectSubmissionOptions | null>(null);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedProject, setSubmittedProject] =
    useState<ProjectSubmissionResult | null>(null);
  const [projectType, setProjectType] =
    useState<ProjectSubmissionPayload["projectType"]>("COURSEWORK");
  const [studyLevel, setStudyLevel] =
    useState<ProjectSubmissionPayload["studyLevel"]>("ROOKIE");
  const [repoAccess, setRepoAccess] =
    useState<ProjectSubmissionPayload["repoAccess"]>("PRIVATE");
  const [collaborators, setCollaborators] = useState<ProjectCollaborator[]>([]);
  const [invitedEmails, setInvitedEmails] = useState<string[]>([]);
  const [techStackIds, setTechStackIds] = useState<string[]>([]);
  const [customTechStacks, setCustomTechStacks] = useState<
    CustomTechStackInput[]
  >([]);
  const [achievements, setAchievements] = useState<ProjectAchievementInput[]>(
    [],
  );
  const [descriptionLength, setDescriptionLength] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void getProjectSubmissionOptions()
      .then((data) => {
        if (!cancelled) {
          setOptions(data);
          setLoadingError(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadingError(
            error instanceof Error
              ? error.message
              :               "Gagal memuat pilihan term akademik.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingOptions(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSubmittedProject(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload: ProjectSubmissionPayload = {
      academicTermId: String(formData.get("academicTermId") ?? ""),
      title: String(formData.get("title") ?? ""),
      tagline: String(formData.get("tagline") ?? ""),
      description: String(formData.get("description") ?? ""),
      studyLevel,
      projectType,
      domain: String(formData.get("domain") ?? ""),
      courseName: String(formData.get("courseName") ?? ""),
      repoAccess,
      supervisorIds: formData.getAll("supervisorIds") as string[],
      repoUrl: String(formData.get("repoUrl") ?? ""),
      licenseName: String(formData.get("licenseName") ?? ""),
      liveDemoUrl: String(formData.get("liveDemoUrl") ?? ""),
      videoDemoUrl: String(formData.get("videoDemoUrl") ?? ""),
      collaboratorIds: collaborators.map((collaborator) => collaborator.id),
      collaboratorEmails: invitedEmails,
      techStackIds,
      customTechStacks,
      achievements,
    };

    setSubmitting(true);
    try {
      const result = await postProjectSubmission(payload);
      setSubmittedProject(result);
      showDialog({
        tone: "success",
        title: "Pengajuan Tercatat",
        description: `Proyek "${result.project.title}" telah dikirim dan menunggu verifikasi dosen. Statusnya belum dipublikasikan.`,
        content:
          result.invitations.length > 0 ? (
            <ProjectInvitationDrafts
              invitations={result.invitations}
              projectTitle={result.project.title}
            />
          ) : undefined,
        secondaryAction: {
          label: "AJUKAN KARYA LAIN",
        },
        primaryAction: {
          label: "LIHAT PROYEK SAYA",
          href: "/proyek-saya",
        },
      });
      form.reset();
      setProjectType("COURSEWORK");
      setStudyLevel("ROOKIE");
      setRepoAccess("PRIVATE");
      setCollaborators([]);
      setInvitedEmails([]);
      setTechStackIds([]);
      setCustomTechStacks([]);
      setAchievements([]);
      setDescriptionLength(0);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal mengirim pengajuan proyek.";
      setErrorMessage(message);
      toast.error(message, "Pengajuan Gagal");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-20 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div className="mx-auto max-w-6xl">
        <header className="mb-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-[11px] tracking-[0.18em] text-[#ee6436]"></p>
            <Link
              href="/hall-of-legacy"
              className="inline-flex items-center gap-2 text-[11px] tracking-[0.12em] text-[#b8b5a8] transition-colors hover:text-[#ee6436]"
            >
              JELAJAHI KARYA
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>
          <h1 className="mt-6 max-w-4xl font-[SCHABO,sans-serif] text-[clamp(3.4rem,9vw,7.5rem)] uppercase leading-[0.88]">
            Inisiasi
            <br />
            <span className="text-[#ee6436]">Proyek.</span>
          </h1>
          <p className="mt-7 max-w-2xl text-sm leading-7 text-[#b8b5a8] sm:text-base">
            Setiap karya punya jejak. Daftarkan proyekmu untuk masuk proses
            kurasi dan menjadi bagian dari perjalanan teknologi Teknik
            Informatika.
          </p>
        </header>

        {submittedProject && (
          <div
            className="mb-8 flex gap-4 border border-emerald-400/30 bg-emerald-400/8 p-5"
            role="status"
          >
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300"
            />
            <div>
              <p className="text-xs tracking-[0.12em] text-emerald-200">
                PENGAJUAN TERCATAT
              </p>
              <p className="mt-2 text-sm normal-case leading-6 text-[#d8d4c2]">
                {submittedProject.project.title} telah dikirim dan menunggu
                verifikasi dosen. Statusnya belum dipublikasikan.
              </p>
              <ProjectInvitationDrafts
                invitations={submittedProject.invitations}
                projectTitle={submittedProject.project.title}
              />
              <Link
                className="mt-3 inline-flex items-center gap-2 text-xs tracking-widest text-emerald-200 hover:text-white"
                href="/proyek-saya"
              >
                LIHAT STATUS PENGAJUAN
                <ExternalLink aria-hidden="true" className="h-3 w-3" />
              </Link>
            </div>
          </div>
        )}

        {errorMessage && (
          <div
            className="mb-8 border border-red-400/35 bg-red-400/8 p-5 text-sm normal-case text-red-200"
            role="alert"
          >
            {errorMessage}
          </div>
        )}

        {loadingError && (
          <div
            className="mb-8 border border-red-400/35 bg-red-400/8 p-5 text-sm normal-case text-red-200"
            role="alert"
          >
            {loadingError}
          </div>
        )}

        {!loadingOptions && options?.academicTerms.length === 0 && (
          <div className="mb-8 border border-amber-300/30 bg-amber-300/8 p-5 text-sm normal-case leading-6 text-amber-100">
            Pengajuan belum dapat dibuka karena belum ada term akademik aktif
            yang disiapkan. Silakan hubungi administrator program studi.
          </div>
        )}

        <form className="space-y-9" onSubmit={handleSubmit}>
          <FormSection number="01" title="Identitas Karya">
            <div className="space-y-6">
              {/* Baris 1: Judul & Tagline */}
              <div className="grid gap-6 md:grid-cols-2">
                <FormField label="Judul proyek *">
                  <input
                    autoComplete="off"
                    className={fieldClassName}
                    maxLength={120}
                    minLength={3}
                    name="title"
                    placeholder="Nama yang merepresentasikan karya"
                    required
                  />
                </FormField>
                <FormField label="Tagline" hint="Opsional, maks. 160 karakter.">
                  <input
                    className={fieldClassName}
                    maxLength={160}
                    name="tagline"
                    placeholder="Satu kalimat tentang proyekmu"
                  />
                </FormField>
              </div>

              {/* Baris 2: Deskripsi (kiri) + Klasifikasi & Term (kanan) */}
              <div className="grid gap-6 md:grid-cols-12 md:items-start">
                <div className="md:col-span-7">
                  <FormField
                    label={`Deskripsi * (${descriptionLength}/5000)`}
                    hint="Masalah, solusi, dan dampak karya (30–5000 karakter)."
                  >
                    <textarea
                      className={`${fieldClassName} min-h-[212px] resize-y`}
                      maxLength={5000}
                      minLength={30}
                      name="description"
                      onChange={(event) =>
                        setDescriptionLength(event.target.value.length)
                      }
                      placeholder="Jelaskan konteks dan hal yang membuat proyek ini berarti..."
                      required
                    />
                  </FormField>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 md:col-span-5">
                  <FormField label="Jenis karya *">
                    <select
                      className={`${fieldClassName} py-2.5`}
                      onChange={(event) =>
                        setProjectType(
                          event.target
                            .value as ProjectSubmissionPayload["projectType"],
                        )
                      }
                      value={projectType}
                    >
                      {PROJECT_TYPES.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Jenjang karya *">
                    <select
                      className={`${fieldClassName} py-2.5`}
                      onChange={(event) =>
                        setStudyLevel(
                          event.target
                            .value as ProjectSubmissionPayload["studyLevel"],
                        )
                      }
                      value={studyLevel}
                    >
                      {STUDY_LEVELS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Term akademik *">
                    <select
                      className={`${fieldClassName} py-2.5`}
                      defaultValue=""
                      name="academicTermId"
                      required
                    >
                      <option disabled value="">
                        {loadingOptions ? "Memuat term..." : "Pilih term"}
                      </option>
                      {options?.academicTerms.map((term) => (
                        <option key={term.id} value={term.id}>
                          {term.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField
                    label="Angkatan"
                    hint={
                      creatorAngkatan !== null
                        ? `Otomatis dari akun (${creatorAngkatan}).`
                        : "Otomatis dari profil akun."
                    }
                  >
                    <input
                      className={`${fieldClassName} cursor-not-allowed py-2.5 opacity-75`}
                      disabled
                      readOnly
                      value={creatorAngkatan ?? ""}
                      placeholder="Dari akun Anda"
                    />
                  </FormField>
                </div>
              </div>

              {/* Baris 3: Konteks akademik & Pembimbing (3 kolom) */}
              <div className="grid gap-6 md:grid-cols-3">
                <FormField
                  label="Bidang / domain"
                  hint="Misal: AI, pendidikan, kesehatan."
                >
                  <input
                    className={`${fieldClassName} py-2.5`}
                    maxLength={100}
                    name="domain"
                    placeholder="Bidang utama proyek"
                  />
                </FormField>

                <FormField label="Mata kuliah / konteks">
                  <input
                    className={`${fieldClassName} py-2.5`}
                    maxLength={120}
                    name="courseName"
                    placeholder="Nama mata kuliah atau program"
                  />
                </FormField>

                <FormField
                  label="Dosen pembimbing"
                  hint="Pilih supervisor terdaftar; hubungi admin jika belum ada."
                >
                  <ProjectSupervisorPicker
                    className={`${fieldClassName} py-2.5`}
                    disabled={loadingOptions || submitting}
                    supervisors={options?.supervisors ?? []}
                  />
                </FormField>
              </div>
            </div>
          </FormSection>

          <FormSection number="02" title="Akses & Demo">
            <div className="grid gap-6 md:grid-cols-2">
              <FormField
                label="Status akses source code *"
                hint="Informasi ini membantu kurator memastikan akses karya ditampilkan dengan aman."
              >
                <select
                  className={fieldClassName}
                  onChange={(event) =>
                    setRepoAccess(
                      event.target
                        .value as ProjectSubmissionPayload["repoAccess"],
                    )
                  }
                  value={repoAccess}
                >
                  {REPO_ACCESS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField
                label="URL repositori"
                hint={
                  repoAccess === "OPEN_SOURCE"
                    ? "Wajib untuk karya open source."
                    : "Jangan cantumkan URL private/restricted jika tidak boleh dibagikan."
                }
              >
                <input
                  className={fieldClassName}
                  name="repoUrl"
                  placeholder="https://github.com/..."
                  type="url"
                />
              </FormField>
              <FormField label="Lisensi" hint="Wajib untuk karya open source.">
                <input
                  className={fieldClassName}
                  maxLength={100}
                  name="licenseName"
                  placeholder="Contoh: MIT, Apache-2.0"
                />
              </FormField>
              <FormField label="Live demo">
                <input
                  className={fieldClassName}
                  name="liveDemoUrl"
                  placeholder="https://..."
                  type="url"
                />
              </FormField>
              <FormField label="Video demo">
                <input
                  className={fieldClassName}
                  name="videoDemoUrl"
                  placeholder="https://..."
                  type="url"
                />
              </FormField>
            </div>
          </FormSection>

          <FormSection number="03" title="Tech Stack (Opsional)">
            <p className="mb-5 max-w-2xl text-sm normal-case leading-6 text-[#8c8a7f]">
              Pilih bahasa pemrograman, framework, database, atau tools
              infrastruktur yang digunakan pada proyek ini. Jika belum tersedia
              di daftar, pilih &ldquo;Lain-lain&rdquo; pada kategori terkait.
            </p>
            <ProjectTechStackPicker
              customValue={customTechStacks}
              disabled={submitting}
              loading={loadingOptions}
              onChange={setTechStackIds}
              onCustomChange={setCustomTechStacks}
              options={options?.techStackOptions ?? []}
              value={techStackIds}
            />
          </FormSection>

          <FormSection number="04" title="Tim Kolaborator">
            <p className="mb-5 max-w-2xl text-sm normal-case leading-6 text-[#8c8a7f]">
              Cari akun mahasiswa yang sudah terdaftar atau masukkan email baru
              untuk membuat undangan. Penerima yang mendaftar melalui tautan
              undangan akan otomatis masuk sebagai collaborator.
            </p>
            <ProjectCollaboratorPicker
              onChange={setCollaborators}
              invitedEmails={invitedEmails}
              onInvitedEmailsChange={setInvitedEmails}
              value={collaborators}
            />
          </FormSection>

          <FormSection number="05" title="Penghargaan Eksternal (Opsional)">
            <p className="mb-5 max-w-2xl text-sm normal-case leading-6 text-[#8c8a7f]">
              Tambahkan penghargaan yang sudah diterima proyek ini, misalnya
              juara lomba, finalis kompetisi, publikasi, grant, atau
              sertifikasi. Setiap penghargaan wajib menyertakan bukti dan
              akan diverifikasi dosen secara terpisah dari keputusan publikasi
              proyek.
            </p>
            <ProjectAchievementEditor
              disabled={submitting}
              idPrefix="submission"
              onChange={setAchievements}
              value={achievements}
            />
          </FormSection>

          <div className="flex flex-col justify-between gap-5 border-t border-[#f2eeda]/12 pt-7 sm:flex-row sm:items-center">
            <p className="max-w-xl text-xs normal-case leading-6 text-[#8c8a7f]">
              Setelah dikirim, proyek menunggu verifikasi dan keputusan dosen.
              Informasi repositori private atau restricted tidak akan
              dipublikasikan sebagai karya terverifikasi tanpa pemeriksaan.
            </p>
            <button
              className="inline-flex min-h-14 shrink-0 items-center justify-center gap-3 bg-[#ee6436] px-7 text-xs font-semibold tracking-[0.14em] text-[#141414] transition-colors hover:bg-[#ff8055] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={
                submitting || loadingOptions || !options?.academicTerms.length
              }
              type="submit"
            >
              {submitting ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin"
                />
              ) : (
                <Send aria-hidden="true" className="h-4 w-4" />
              )}
              {submitting ? "MENGIRIM..." : "KIRIM UNTUK KURASI"}
              {!submitting && (
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

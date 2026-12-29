"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  RefreshCw,
  Send,
} from "lucide-react";
import ProjectAchievementsManager from "@/components/projects/ProjectAchievementsManager";
import ProjectActivityTimeline from "@/components/projects/ProjectActivityTimeline";
import ProjectCollaboratorPicker from "@/components/projects/ProjectCollaboratorPicker";
import ProjectInvitationDrafts from "@/components/projects/ProjectInvitationDrafts";
import ProjectSupervisorPicker from "@/components/projects/ProjectSupervisorPicker";
import ProjectTechStackPicker from "@/components/projects/ProjectTechStackPicker";
import { StudentBadgesPanel } from "@/components/projects/StudentBadgesPanel";
import {
  getStudentProjects,
  resubmitStudentProject,
  type ProjectCollaborator,
  type ProjectInvitationDraft,
  type ResubmittedProjectResult,
  type StudentProject,
  type StudentProjectsResponse,
} from "@/lib/projects/client";
import type { ProjectSubmissionPayload } from "@/lib/projects/client";
import type { CustomTechStackInput } from "@/lib/projects/shared/tech-stack";
import { PUBLISHED_PROJECT_REVISION_FIELD_LABELS } from "@/lib/projects/shared/revision";
import {
  PROJECT_TYPES,
  REPO_ACCESS_OPTIONS,
  STUDY_LEVELS,
} from "@/lib/projects/shared/options";

const fieldClassName =
  "mt-2 w-full rounded-md border border-[#f2eeda]/15 bg-[#111111] px-4 py-3 text-sm normal-case text-[#f2eeda] outline-none transition-colors placeholder:text-[#77756d] focus:border-[#ee6436]";

const STATUS_LABELS: Record<StudentProject["publicationStatus"], string> = {
  DRAFT: "Draft",
  PENDING_REVIEW: "Menunggu verifikasi dosen",
  REVISION_REQUESTED: "Perlu revisi",
  PUBLISHED: "Terbit",
  ARCHIVED: "Diarsipkan",
  UNAVAILABLE: "Tidak tersedia",
};

const STATUS_DESCRIPTIONS: Record<StudentProject["publicationStatus"], string> =
  {
    DRAFT: "Proyek ini masih berupa draft dan belum diajukan ke dosen.",
    PENDING_REVIEW:
      "Pengajuan Anda sedang menunggu verifikasi dosen. Anda tetap dapat memperbaikinya selama menunggu.",
    REVISION_REQUESTED:
      "Dosen meminta revisi. Perbarui data sesuai catatan, lalu kirim ulang untuk diverifikasi.",
    PUBLISHED:
      "Proyek Anda telah diterbitkan dan tampil publik. Jika Anda mengajukan perubahan, versi terbit tetap tampil sampai dosen menyetujui versi baru.",
    ARCHIVED:
      "Proyek telah diarsipkan. Penginisiasi dapat memperbarui data dan mengajukan ulang untuk verifikasi dosen.",
    UNAVAILABLE:
      "Proyek ditandai tidak tersedia. Penginisiasi dapat memperbarui data dan mengajukan ulang untuk verifikasi dosen.",
  };

function editButtonLabel(project: StudentProject): string {
  if (project.publicationStatus === "PUBLISHED") {
    if (project.pendingRevision?.status === "REVISION_REQUESTED") {
      return "PERBAIKI PENGAJUAN PERUBAHAN";
    }
    if (project.pendingRevision?.status === "PENDING_REVIEW") {
      return "UBAH PENGAJUAN PERUBAHAN";
    }
    return "EDIT & AJUKAN PERUBAHAN";
  }

  switch (project.publicationStatus) {
    case "REVISION_REQUESTED":
      return "PERBAIKI & KIRIM ULANG";
    case "PENDING_REVIEW":
      return "EDIT PENGAJUAN";
    case "DRAFT":
      return "EDIT DRAFT";
    default:
      return "EDIT & AJUKAN ULANG";
  }
}

function submitButtonLabel(project: StudentProject): string {
  if (project.publicationStatus === "PUBLISHED") {
    return "KIRIM PERUBAHAN UNTUK VERIFIKASI";
  }

  switch (project.publicationStatus) {
    case "REVISION_REQUESTED":
      return "KIRIM ULANG UNTUK VERIFIKASI";
    case "PENDING_REVIEW":
      return "SIMPAN PERUBAHAN PENGAJUAN";
    case "DRAFT":
      return "SIMPAN DRAFT";
    default:
      return "KIRIM ULANG UNTUK VERIFIKASI";
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

function normalizeProjectEditPayload(payload: ProjectSubmissionPayload) {
  return {
    ...payload,
    title: payload.title.trim(),
    tagline: payload.tagline?.trim() ?? "",
    description: payload.description.trim(),
    domain: payload.domain?.trim() ?? "",
    courseName: payload.courseName?.trim() ?? "",
    repoUrl: payload.repoUrl?.trim() ?? "",
    licenseName: payload.licenseName?.trim() ?? "",
    liveDemoUrl: payload.liveDemoUrl?.trim() ?? "",
    videoDemoUrl: payload.videoDemoUrl?.trim() ?? "",
    supervisorIds: [...payload.supervisorIds].sort(),
    collaboratorIds: [...payload.collaboratorIds].sort(),
    collaboratorEmails: payload.collaboratorEmails
      .map((email) => email.trim().toLowerCase())
      .sort(),
    techStackIds: [...(payload.techStackIds ?? [])].sort(),
    customTechStacks: (payload.customTechStacks ?? [])
      .map((item) => `${item.category}|${item.name.trim().toLowerCase()}`)
      .sort(),
  };
}

function ProjectEditForm({
  project,
  academicTerms,
  techStackOptions,
  supervisors,
  onCancel,
  onSubmitted,
}: {
  project: StudentProject;
  academicTerms: StudentProjectsResponse["academicTerms"];
  techStackOptions: StudentProjectsResponse["techStackOptions"];
  supervisors: StudentProjectsResponse["supervisors"];
  onCancel: () => void;
  onSubmitted: (result: ResubmittedProjectResult) => Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const pendingSnapshot =
    project.publicationStatus === "PUBLISHED"
      ? (project.pendingRevision?.snapshot ?? null)
      : null;
  const [collaborators, setCollaborators] = useState<ProjectCollaborator[]>(() =>
    pendingSnapshot
      ? pendingSnapshot.collaborators.map(({ id, name, email }) => ({
          id,
          name,
          email,
        }))
      : project.members.flatMap(({ id, name, memberRole }) =>
          memberRole === "CONTRIBUTOR" && id ? [{ id, name }] : [],
        ),
  );
  const [invitedEmails, setInvitedEmails] = useState(
    pendingSnapshot
      ? pendingSnapshot.pendingCollaboratorEmails
      : project.invitedEmails,
  );
  const [techStackIds, setTechStackIds] = useState<string[]>(() =>
    pendingSnapshot
      ? pendingSnapshot.techStackIds
      : project.techStack.map((item) => item.id),
  );
  const [customTechStacks, setCustomTechStacks] = useState<
    CustomTechStackInput[]
  >(() => pendingSnapshot?.customTechStacks ?? []);

  const baselinePayload: ProjectSubmissionPayload = {
    academicTermId: pendingSnapshot?.academicTermId ?? project.academicTermId,
    title: pendingSnapshot?.title ?? project.title,
    tagline: pendingSnapshot?.tagline ?? "",
    description: pendingSnapshot?.description ?? project.description,
    studyLevel: pendingSnapshot?.studyLevel ?? project.studyLevel,
    projectType: pendingSnapshot?.projectType ?? project.projectType,
    domain: pendingSnapshot?.domain ?? "",
    courseName: pendingSnapshot?.courseName ?? "",
    supervisorIds:
      pendingSnapshot?.supervisorIds ??
      project.supervisors.map((supervisor) => supervisor.id),
    repoAccess: pendingSnapshot?.repoAccess ?? project.repoAccess,
    repoUrl: pendingSnapshot?.repoUrl ?? "",
    licenseName: pendingSnapshot?.licenseName ?? "",
    liveDemoUrl: pendingSnapshot?.liveDemoUrl ?? "",
    videoDemoUrl: pendingSnapshot?.videoDemoUrl ?? "",
    collaboratorIds: pendingSnapshot
      ? pendingSnapshot.collaboratorIds
      : project.members.flatMap(({ id, memberRole }) =>
          memberRole === "CONTRIBUTOR" && id ? [id] : [],
        ),
    collaboratorEmails: pendingSnapshot
      ? pendingSnapshot.pendingCollaboratorEmails
      : project.invitedEmails,
    techStackIds: pendingSnapshot
      ? pendingSnapshot.techStackIds
      : project.techStack.map((item) => item.id),
    customTechStacks: pendingSnapshot?.customTechStacks ?? [],
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const formData = new FormData(event.currentTarget);
    const payload: ProjectSubmissionPayload = {
      academicTermId: String(formData.get("academicTermId") ?? ""),
      title: String(formData.get("title") ?? ""),
      tagline: String(formData.get("tagline") ?? ""),
      description: String(formData.get("description") ?? ""),
      studyLevel: String(
        formData.get("studyLevel"),
      ) as ProjectSubmissionPayload["studyLevel"],
      projectType: String(
        formData.get("projectType"),
      ) as ProjectSubmissionPayload["projectType"],
      domain: String(formData.get("domain") ?? ""),
      courseName: String(formData.get("courseName") ?? ""),
      supervisorIds: formData.getAll("supervisorIds") as string[],
      repoAccess: String(
        formData.get("repoAccess"),
      ) as ProjectSubmissionPayload["repoAccess"],
      repoUrl: String(formData.get("repoUrl") ?? ""),
      licenseName: String(formData.get("licenseName") ?? ""),
      liveDemoUrl: String(formData.get("liveDemoUrl") ?? ""),
      videoDemoUrl: String(formData.get("videoDemoUrl") ?? ""),
      collaboratorIds: collaborators.map((collaborator) => collaborator.id),
      collaboratorEmails: invitedEmails,
      techStackIds,
      customTechStacks,
    };

    if (
      project.publicationStatus === "PUBLISHED" &&
      JSON.stringify(normalizeProjectEditPayload(payload)) ===
        JSON.stringify(normalizeProjectEditPayload(baselinePayload))
    ) {
      setErrorMessage(
        "Tidak ada perubahan dari data yang terakhir diajukan. Ubah minimal satu field dulu sebelum meminta verifikasi ulang dosen.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await resubmitStudentProject(project.id, payload);
      await onSubmitted(result);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan perubahan proyek.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className="mt-6 space-y-6 border-t border-white/10 pt-6"
      onSubmit={handleSubmit}
    >
      <h3 className="font-[SCHABO,sans-serif] text-2xl uppercase">
        Perbarui Data Proyek
      </h3>
      {project.publicationStatus === "PUBLISHED" && (
        <p className="border-l-2 border-amber-300/50 bg-amber-300/5 px-4 py-3 text-xs normal-case leading-5 text-amber-100">
          Proyek ini sedang terbit publik. Perubahan yang dikirim hanya menjadi
          pengajuan untuk dosen — versi terbit saat ini tetap tampil di Hall of
          Legacy dan baru diganti setelah dosen menyetujui perubahan. Submit
          tanpa perubahan dari data terakhir yang diajukan akan ditolak.
        </p>
      )}
      {project.publicationStatus === "PENDING_REVIEW" && (
        <p className="border-l-2 border-white/20 bg-white/3 px-4 py-3 text-xs normal-case leading-5 text-[#c8c4b5]">
          Pengajuan ini sedang menunggu verifikasi dosen. Perubahan yang Anda
          simpan akan menjadi versi yang diperiksa dosen.
        </p>
      )}
      <div className="grid gap-5 md:grid-cols-2">
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          JUDUL PROYEK *
          <input
            className={fieldClassName}
            defaultValue={pendingSnapshot?.title ?? project.title}
            maxLength={120}
            minLength={3}
            name="title"
            required
          />
        </label>
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          TAGLINE
          <input
            className={fieldClassName}
            defaultValue={pendingSnapshot?.tagline ?? project.tagline ?? ""}
            maxLength={160}
            name="tagline"
          />
        </label>
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2] md:col-span-2">
          DESKRIPSI *
          <textarea
            className={`${fieldClassName} min-h-32 resize-y`}
            defaultValue={pendingSnapshot?.description ?? project.description}
            maxLength={5000}
            minLength={30}
            name="description"
            required
          />
        </label>
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          JENIS KARYA *
          <select
            className={fieldClassName}
            defaultValue={pendingSnapshot?.projectType ?? project.projectType}
            name="projectType"
            required
          >
            {PROJECT_TYPES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          JENJANG KARYA *
          <select
            className={fieldClassName}
            defaultValue={pendingSnapshot?.studyLevel ?? project.studyLevel}
            name="studyLevel"
            required
          >
            {STUDY_LEVELS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          TERM AKADEMIK *
          <select
            className={fieldClassName}
            defaultValue={
              pendingSnapshot?.academicTermId ?? project.academicTermId
            }
            name="academicTermId"
            required
          >
            {academicTerms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          BIDANG / DOMAIN
          <input
            className={fieldClassName}
            defaultValue={pendingSnapshot?.domain ?? project.domain ?? ""}
            maxLength={100}
            name="domain"
          />
        </label>
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          MATA KULIAH / KONTEKS
          <input
            className={fieldClassName}
            defaultValue={
              pendingSnapshot?.courseName ?? project.courseName ?? ""
            }
            maxLength={120}
            name="courseName"
          />
        </label>
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          DOSEN PEMBIMBING
          <ProjectSupervisorPicker
            className={fieldClassName}
            currentSupervisorIds={
              pendingSnapshot?.supervisorIds ??
              project.supervisors.map((supervisor) => supervisor.id)
            }
            disabled={submitting}
            supervisors={supervisors}
          />
        </label>
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          STATUS AKSES SOURCE *
          <select
            className={fieldClassName}
            defaultValue={pendingSnapshot?.repoAccess ?? project.repoAccess}
            name="repoAccess"
            required
          >
            {REPO_ACCESS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          URL REPOSITORI
          <input
            className={fieldClassName}
            defaultValue={pendingSnapshot?.repoUrl ?? project.repoUrl ?? ""}
            name="repoUrl"
            type="url"
          />
        </label>
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          LISENSI
          <input
            className={fieldClassName}
            defaultValue={
              pendingSnapshot?.licenseName ?? project.licenseName ?? ""
            }
            maxLength={100}
            name="licenseName"
          />
        </label>
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          LIVE DEMO
          <input
            className={fieldClassName}
            defaultValue={
              pendingSnapshot?.liveDemoUrl ?? project.liveDemoUrl ?? ""
            }
            name="liveDemoUrl"
            type="url"
          />
        </label>
        <label className="block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          VIDEO DEMO
          <input
            className={fieldClassName}
            defaultValue={
              pendingSnapshot?.videoDemoUrl ?? project.videoDemoUrl ?? ""
            }
            name="videoDemoUrl"
            type="url"
          />
        </label>
      </div>
      <div className="border-t border-white/10 pt-5">
        <h4 className="mb-4 text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          TECH STACK (OPSIONAL)
        </h4>
        <ProjectTechStackPicker
          customValue={customTechStacks}
          disabled={submitting}
          onChange={setTechStackIds}
          onCustomChange={setCustomTechStacks}
          options={techStackOptions}
          value={techStackIds}
        />
      </div>
      <div className="border-t border-white/10 pt-5">
        <h4 className="mb-4 text-[10px] tracking-[0.12em] text-[#d8d4c2]">
          TIM KOLABORATOR
        </h4>
        <ProjectCollaboratorPicker
          onChange={setCollaborators}
          invitedEmails={invitedEmails}
          onInvitedEmailsChange={setInvitedEmails}
          value={collaborators}
        />
      </div>
      {errorMessage && (
        <p
          className="border border-red-400/30 bg-red-400/8 p-3 text-sm normal-case text-red-200"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-3">
        <button
          className="min-h-11 border border-white/15 px-5 text-[10px] tracking-[0.12em] hover:border-white/35 disabled:opacity-50"
          disabled={submitting}
          onClick={onCancel}
          type="button"
        >
          BATAL
        </button>
        <button
          className="inline-flex min-h-11 items-center gap-2 bg-[#ee6436] px-5 text-[10px] font-semibold tracking-[0.12em] text-[#141414] hover:bg-[#ff8055] disabled:opacity-50"
          disabled={submitting}
          type="submit"
        >
          {submitting ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Send aria-hidden="true" className="h-4 w-4" />
          )}
          {submitting
            ? "MENYIMPAN..."
            : submitButtonLabel(project)}
        </button>
      </div>
    </form>
  );
}

export default function StudentProjectsConsole() {
  const [data, setData] = useState<StudentProjectsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [resubmissionInvitations, setResubmissionInvitations] = useState<{
    projectTitle: string;
    invitations: ProjectInvitationDraft[];
  } | null>(null);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  const refreshProjects = useCallback(async () => {
    setRefreshing(true);
    setErrorMessage(null);
    try {
      setData(await getStudentProjects());
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memuat daftar proyek.",
      );
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void getStudentProjects()
      .then((response) => {
        if (!cancelled) {
          setData(response);
          setErrorMessage(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "Gagal memuat daftar proyek.",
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

  async function handleResubmitted(result: ResubmittedProjectResult) {
    setEditingProjectId(null);
    setSuccessMessage(
      result.message ??
        `${result.project.title} berhasil dikirim ulang dan menunggu verifikasi dosen.`,
    );
    setResubmissionInvitations({
      projectTitle: result.project.title,
      invitations: result.invitations,
    });
    await refreshProjects();
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-20 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 border-b border-[#f2eeda]/15 pb-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-[11px] tracking-[0.18em] text-[#ee6436]">
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                className="text-[10px] tracking-[0.12em] text-[#b8b5a8] hover:text-[#ee6436]"
                href="/inisiatif-proyek"
              >
                INISIASI PROYEK
              </Link>
              <button
                className="inline-flex items-center gap-2 text-[10px] tracking-[0.12em] text-[#b8b5a8] hover:text-white disabled:opacity-50"
                disabled={refreshing}
                onClick={() => void refreshProjects()}
                type="button"
              >
                <RefreshCw
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                />
                MUAT ULANG
              </button>
            </div>
          </div>
          <h1 className="mt-6 font-[SCHABO,sans-serif] text-[clamp(3.2rem,8vw,7rem)] uppercase leading-[0.9]">
            Proyek Saya
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#b8b5a8]">
            Pantau proses verifikasi setiap pengajuan. Penginisiasi dapat
            memperbarui data kapan saja; perubahan pada proyek terbit tetap
            menunggu dosen dan baru mengganti versi publik setelah disetujui.
          </p>
        </header>

        {errorMessage && (
          <div
            className="mb-6 border border-red-400/30 bg-red-400/8 p-4 text-sm normal-case text-red-200"
            role="alert"
          >
            {errorMessage}
          </div>
        )}
        {successMessage && (
          <div
            className="mb-6 flex gap-3 border border-emerald-400/30 bg-emerald-400/8 p-4 text-sm normal-case text-emerald-100"
            role="status"
          >
            <CheckCircle2
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-emerald-300"
            />
            <div className="min-w-0 flex-1">
              <p>{successMessage}</p>
              {resubmissionInvitations && (
                <ProjectInvitationDrafts
                  invitations={resubmissionInvitations.invitations}
                  projectTitle={resubmissionInvitations.projectTitle}
                />
              )}
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-48 items-center justify-center border border-white/10 bg-[#1a1a1a] text-xs tracking-[0.12em] text-[#aaa79b]">
            <LoaderCircle
              aria-hidden="true"
              className="mr-3 h-4 w-4 animate-spin"
            />
            MEMUAT PROYEK...
          </div>
        ) : data?.projects.length ? (
          <div className="space-y-5">
            {data.projects.map((project) => (
              <article
                className="border border-[#f2eeda]/12 bg-[#1a1a1a] p-5 sm:p-7"
                id={`project-${project.id}`}
                key={project.id}
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="border border-[#ee6436]/35 bg-[#ee6436]/8 px-3 py-1 text-[9px] tracking-[0.12em] text-[#ff9a77]">
                        {STATUS_LABELS[project.publicationStatus].toUpperCase()}
                      </span>
                      <span className="text-[10px] tracking-widest text-[#8c8a7f]">
                        {project.academicTerm.label}
                      </span>
                    </div>
                    <h2 className="mt-4 font-[SCHABO,sans-serif] text-3xl uppercase sm:text-4xl">
                      {project.title}
                    </h2>
                    {project.tagline && (
                      <p className="mt-2 text-sm normal-case text-[#c8c4b5]">
                        {project.tagline}
                      </p>
                    )}
                    <div className="mt-4">
                      <p className="text-[9px] tracking-[0.12em] text-[#77756d]">
                        TIM PROYEK
                      </p>
                      <p className="mt-1 text-xs normal-case text-[#b8b5a8]">
                        {project.members.map((member) => member.name).join(", ")}
                      </p>
                    </div>
                  </div>
                  <div className="text-[10px] tracking-widest text-[#8c8a7f] sm:text-right">
                    <p>DIAJUKAN {formatDate(project.createdAt)}</p>
                    <p className="mt-2">DIPERBARUI {formatDate(project.updatedAt)}</p>
                  </div>
                </div>

                <p className="mt-5 text-sm normal-case leading-6 text-[#b8b5a8]">
                  {STATUS_DESCRIPTIONS[project.publicationStatus]}
                </p>
                {!project.isCreator && (
                  <p className="mt-3 border-l-2 border-sky-300/40 bg-sky-300/5 px-4 py-3 text-xs normal-case leading-5 text-sky-100">
                    Anda terdaftar sebagai collaborator dan dapat memantau
                    status proyek. Perubahan data dan pengiriman revisi hanya
                    dapat dilakukan oleh penginisiasi.
                  </p>
                )}

                {project.techStack.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.techStack.map((item) => (
                      <span
                        className="rounded border border-[#f2eeda]/15 bg-[#121212] px-2.5 py-1 text-[10px] normal-case text-[#d8d4c2]"
                        key={item.id}
                      >
                        {item.name}
                      </span>
                    ))}
                  </div>
                )}

                {project.reviewNote && (
                  <div className="mt-5 border-l-2 border-amber-300/50 bg-amber-300/5 px-4 py-3">
                    <p className="text-[9px] tracking-[0.12em] text-amber-200">
                      CATATAN VERIFIKASI DOSEN
                      {project.reviewedAt
                        ? ` · ${formatDate(project.reviewedAt)}`
                        : ""}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm normal-case leading-6 text-[#d8d4c2]">
                      {project.reviewNote}
                    </p>
                  </div>
                )}

                {project.isCreator && project.pendingRevision && (
                  <div className="mt-5 border-l-2 border-amber-300/50 bg-amber-300/5 px-4 py-3">
                    <p className="text-[9px] tracking-[0.12em] text-amber-200">
                      {project.pendingRevision.status === "PENDING_REVIEW"
                        ? "PERUBAHAN MENUNGGU VERIFIKASI DOSEN"
                        : "PERUBAHAN PERLU REVISI"}
                    </p>
                    <p className="mt-2 text-xs normal-case leading-5 text-[#d8d4c2]">
                      Versi terbit saat ini tetap tampil di Hall of Legacy.
                      Perubahan berikut belum diterapkan:{" "}
                      {Array.isArray(project.pendingRevision.changedFields)
                        ? project.pendingRevision.changedFields
                            .map(
                              (field) =>
                                PUBLISHED_PROJECT_REVISION_FIELD_LABELS[
                                  field as string
                                ] ?? field,
                            )
                            .join(", ")
                        : ""}
                    </p>
                    {project.pendingRevision.status ===
                      "REVISION_REQUESTED" &&
                      project.pendingRevision.lecturerNote && (
                        <p className="mt-2 whitespace-pre-wrap text-xs normal-case leading-5 text-amber-100">
                          Catatan dosen: {project.pendingRevision.lecturerNote}
                        </p>
                      )}
                  </div>
                )}

                <ProjectActivityTimeline activities={project.activities} />

                <ProjectAchievementsManager
                  onChanged={refreshProjects}
                  project={project}
                />

                {project.isCreator &&
                  editingProjectId !== project.id && (
                    <button
                      className="mt-6 inline-flex min-h-11 items-center gap-2 bg-[#ee6436] px-5 text-[10px] font-semibold tracking-[0.12em] text-[#141414] hover:bg-[#ff8055]"
                      onClick={() => setEditingProjectId(project.id)}
                      type="button"
                    >
                      {editButtonLabel(project)}
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </button>
                  )}

                {project.isCreator && editingProjectId === project.id && (
                  <ProjectEditForm
                    academicTerms={data.academicTerms}
                    onCancel={() => setEditingProjectId(null)}
                    onSubmitted={handleResubmitted}
                    project={project}
                    supervisors={data.supervisors ?? []}
                    techStackOptions={data.techStackOptions}
                  />
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-white/15 bg-[#1a1a1a] p-10 text-center">
            <p className="text-xs tracking-[0.14em] text-[#aaa79b]">
              BELUM ADA PROYEK
            </p>
            <p className="mt-3 text-sm normal-case text-[#77756d]">
              Pengajuan proyek dan statusnya akan muncul di halaman ini.
            </p>
            <Link
              className="mt-6 inline-flex min-h-11 items-center gap-2 bg-[#ee6436] px-5 text-[10px] font-semibold tracking-[0.12em] text-[#141414] hover:bg-[#ff8055]"
              href="/inisiatif-proyek"
            >
              MULAI INISIASI PROYEK
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        )}

        <StudentBadgesPanel />
      </div>
    </main>
  );
}

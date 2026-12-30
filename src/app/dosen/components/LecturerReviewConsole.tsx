"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArrowRight,
  Check,
  ExternalLink,
  GitCompareArrows,
  LoaderCircle,
  MessageSquareText,
  RefreshCw,
  TriangleAlert,
  X,
} from "lucide-react";
import LecturerAchievementQueue from "./LecturerAchievementQueue";
import ProjectActivityTimeline from "@/components/projects/ProjectActivityTimeline";
import { useFeedback } from "@/components/feedback/FeedbackProvider";
import {
  getLecturerProjects,
  submitLecturerPublishedRevisionReview,
  submitLecturerReview,
  type LecturerProject,
  type LecturerProjectsResponse,
  type LecturerPublishedRevisionReviewPayload,
  type LecturerReviewPayload,
} from "@/lib/lecturer/client";
import { PUBLISHED_PROJECT_REVISION_FIELD_LABELS } from "@/lib/projects/shared/revision";

const REPO_ACCESS_OPTIONS = [
  { value: "OPEN_SOURCE", label: "Open source" },
  { value: "SOURCE_AVAILABLE", label: "Source available" },
  { value: "PRIVATE", label: "Private" },
  { value: "INTERNAL_RESTRICTED", label: "Internal / restricted" },
  { value: "UNAVAILABLE", label: "Unavailable" },
] satisfies Array<{
  value: LecturerReviewPayload["repoAccess"];
  label: string;
}>;

const PROJECT_TYPE_LABELS: Record<LecturerProject["projectType"], string> = {
  SKRIPSI_TA: "Skripsi / Tugas Akhir",
  KP: "Kerja Praktik",
  COURSEWORK: "Proyek Mata Kuliah",
  COMPETITION: "Kompetisi",
  RESEARCH: "Riset",
  SIDE_PROJECT: "Side Project",
  OPEN_SOURCE: "Open Source",
};

const STATUS_LABELS: Record<LecturerProject["publicationStatus"], string> = {
  DRAFT: "Draft",
  PENDING_REVIEW: "Menunggu verifikasi",
  REVISION_REQUESTED: "Perlu revisi",
  PUBLISHED: "Terbit",
  ARCHIVED: "Diarsipkan",
  UNAVAILABLE: "Tidak tersedia",
};

type StatusFilter = "ALL" | LecturerProject["publicationStatus"];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex min-h-28 flex-col justify-between border border-[#f2eeda]/12 bg-[#1a1a1a] p-5">
      <p className="text-[10px] tracking-[0.13em] text-[#aaa79b]">{label}</p>
      <p className="font-[SCHABO,sans-serif] text-4xl text-[#f2eeda]">
        {value}
      </p>
    </div>
  );
}

function ProjectReviewCard({
  project,
  onReviewed,
}: {
  project: LecturerProject;
  onReviewed: (message: string) => Promise<void>;
}) {
  const { toast, confirm } = useFeedback();
  const [repoAccess, setRepoAccess] =
    useState<LecturerReviewPayload["repoAccess"]>(project.repoAccess);
  const [accessReason, setAccessReason] = useState(project.accessReason ?? "");
  const [isRepoArchived, setIsRepoArchived] = useState(
    project.isRepoArchived,
  );
  const [reviewNote, setReviewNote] = useState(project.reviewNote ?? "");
  const [savingStatus, setSavingStatus] =
    useState<LecturerReviewPayload["publicationStatus"] | null>(null);
  const [revisionNote, setRevisionNote] = useState("");
  const [savingRevisionDecision, setSavingRevisionDecision] =
    useState<LecturerPublishedRevisionReviewPayload["decision"] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleReview(
    publicationStatus: LecturerReviewPayload["publicationStatus"],
  ) {
    const requiresNote =
      publicationStatus === "REVISION_REQUESTED" ||
      (project.publicationStatus === "PUBLISHED" &&
        publicationStatus !== "PUBLISHED");
    if (requiresNote && !reviewNote.trim()) {
      const message =
        "Isi catatan dosen sebelum membatalkan penerbitan atau meminta revisi.";
      setErrorMessage(message);
      toast.warning(message, "Catatan Wajib");
      return;
    }

    if (
      project.publicationStatus === "PUBLISHED" &&
      (publicationStatus === "ARCHIVED" ||
        publicationStatus === "UNAVAILABLE")
    ) {
      const accepted = await confirm({
        tone: "warning",
        title: "Batalkan Penerbitan",
        description:
          "Batalkan penerbitan proyek ini? Proyek akan berhenti tampil publik dan pemilik proyek menerima catatan Anda.",
        confirmLabel: "YA, BATALKAN",
        cancelLabel: "KEMBALI",
      });
      if (!accepted) {
        return;
      }
    }

    setSavingStatus(publicationStatus);
    setErrorMessage(null);
    try {
      await submitLecturerReview(project.id, {
        publicationStatus,
        repoAccess,
        accessReason: accessReason.trim() || null,
        isRepoArchived,
        reviewNote: reviewNote.trim() || null,
      });
      const successByStatus: Record<
        LecturerReviewPayload["publicationStatus"],
        string
      > = {
        PUBLISHED: `Proyek "${project.title}" berhasil diterbitkan.`,
        REVISION_REQUESTED: `Permintaan revisi untuk "${project.title}" terkirim.`,
        ARCHIVED: `Proyek "${project.title}" telah diarsipkan.`,
        UNAVAILABLE: `Proyek "${project.title}" ditandai tidak tersedia.`,
      };
      await onReviewed(successByStatus[publicationStatus]);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal menyimpan keputusan verifikasi.";
      setErrorMessage(message);
      toast.error(message, "Verifikasi Gagal");
    } finally {
      setSavingStatus(null);
    }
  }

  async function handleRevisionReview(
    decision: LecturerPublishedRevisionReviewPayload["decision"],
  ) {
    const note = revisionNote.trim();
    if (decision !== "APPLIED" && !note) {
      const message =
        "Isi catatan perubahan sebelum meminta revisi atau menolak pengajuan.";
      setErrorMessage(message);
      toast.warning(message, "Catatan Wajib");
      return;
    }

    if (decision === "APPLIED") {
      const accepted = await confirm({
        tone: "warning",
        title: "Terapkan Perubahan",
        description:
          "Terapkan perubahan ini ke versi publik proyek? Data Hall of Legacy akan langsung diganti dengan pengajuan mahasiswa.",
        confirmLabel: "YA, TERAPKAN",
        cancelLabel: "BATAL",
      });
      if (!accepted) {
        return;
      }
    }

    setSavingRevisionDecision(decision);
    setErrorMessage(null);
    try {
      await submitLecturerPublishedRevisionReview(project.id, {
        decision,
        note: note || null,
      });
      const message =
        decision === "APPLIED"
          ? `Perubahan "${project.title}" berhasil diterapkan.`
          : decision === "REVISION_REQUESTED"
            ? `Permintaan revisi perubahan "${project.title}" terkirim.`
            : `Perubahan "${project.title}" ditolak.`;
      await onReviewed(message);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal menyimpan keputusan perubahan proyek.";
      setErrorMessage(message);
      toast.error(message, "Keputusan Gagal");
    } finally {
      setSavingRevisionDecision(null);
    }
  }

  const creator = project.members.find(
    (member) => member.memberRole === "CREATOR",
  )?.user;

  const isActionable =
    project.publicationStatus === "PENDING_REVIEW" ||
    project.publicationStatus === "PUBLISHED" ||
    project.publicationStatus === "ARCHIVED" ||
    project.publicationStatus === "UNAVAILABLE";
  const canUsePublicationControls =
    isActionable && !project.pendingRevision;

  return (
    <article className="border border-[#f2eeda]/12 bg-[#1a1a1a]">
      <div className="flex flex-col justify-between gap-5 border-b border-white/10 p-5 sm:flex-row sm:items-start sm:p-7">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[10px] tracking-[0.12em]">
            <span className="border border-amber-300/30 bg-amber-300/8 px-2.5 py-1 text-amber-200">
              {project.publicationStatus === "PENDING_REVIEW"
                ? "MENUNGGU VERIFIKASI"
                : STATUS_LABELS[project.publicationStatus].toUpperCase()}
            </span>
            <span className="text-[#aaa79b]">{project.academicTerm.label}</span>
            {project.pendingRevision && (
              <span className="border border-amber-300/40 bg-amber-300/10 px-2.5 py-1 text-amber-200">
                {project.pendingRevision.status === "PENDING_REVIEW"
                  ? "PERUBAHAN MENUNGGU VERIFIKASI"
                  : "PERUBAHAN PERLU REVISI"}
              </span>
            )}
          </div>
          <h2 className="mt-4 font-[SCHABO,sans-serif] text-3xl uppercase sm:text-4xl">
            {project.title}
          </h2>
          {project.tagline && (
            <p className="mt-2 text-sm normal-case text-[#c8c4b5]">
              {project.tagline}
            </p>
          )}
        </div>
        <div className="text-left text-[10px] tracking-widest text-[#8c8a7f] sm:text-right">
          <p>{PROJECT_TYPE_LABELS[project.projectType]}</p>
          <p className="mt-2">ANGKATAN {project.angkatan}</p>
          <p className="mt-2">DITERIMA {formatDate(project.createdAt)}</p>
        </div>
      </div>

      {project.pendingRevision && (
        <section
          aria-label="Pengajuan perubahan proyek terbit"
          className="border-b border-amber-300/25 bg-[#191510] p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-2 text-[10px] tracking-[0.14em] text-amber-300">
                <GitCompareArrows aria-hidden="true" className="h-4 w-4" />
                PERUBAHAN DARI VERSI TERBIT
              </p>
              <p className="mt-2 text-xs normal-case leading-5 text-[#aaa79b]">
                Diajukan oleh {project.pendingRevision.submittedBy.name} ·{" "}
                {formatDate(project.pendingRevision.submittedAt)} · Versi
                terbit saat ini tetap tampil publik sampai perubahan disetujui.
              </p>
            </div>
            <span className="border border-amber-300/35 bg-amber-300/10 px-2.5 py-1 text-[9px] tracking-[0.12em] text-amber-200">
              {project.pendingRevision.status === "PENDING_REVIEW"
                ? "MENUNGGU KEPUTUSAN"
                : "MENUNGGU PERBAIKAN MAHASISWA"}
            </span>
          </div>

          {project.pendingRevision.lecturerNote && (
            <p className="mt-4 border-l-2 border-amber-300/50 bg-amber-300/5 px-4 py-3 text-xs normal-case leading-5 text-amber-100">
              Catatan dosen terakhir: {project.pendingRevision.lecturerNote}
            </p>
          )}

          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {project.pendingRevision.diff.map((entry) => (
              <div
                className="border border-white/10 bg-[#141414] p-4"
                key={entry.field}
              >
                <p className="text-[9px] uppercase tracking-[0.13em] text-[#8c8a7f]">
                  {PUBLISHED_PROJECT_REVISION_FIELD_LABELS[entry.field] ??
                    entry.field}
                </p>
                <div className="mt-3 space-y-3">
                  <div>
                    <p className="text-[8px] tracking-[0.14em] text-red-200/80">
                      SEBELUM
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-xs normal-case leading-5 text-[#c8c4b5]">
                      {entry.before ?? "—"}
                    </p>
                  </div>
                  <p className="flex items-center gap-2 text-[9px] tracking-[0.14em] text-[#77756d]">
                    <ArrowRight aria-hidden="true" className="h-3 w-3" />
                    MENJADI
                  </p>
                  <div>
                    <p className="text-[8px] tracking-[0.14em] text-emerald-200/90">
                      USULAN
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-xs normal-case leading-5 text-[#f2eeda]">
                      {entry.after ?? "—"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {project.pendingRevision.status === "PENDING_REVIEW" ? (
            <>
              <label className="mt-5 block text-[10px] tracking-[0.12em] text-[#d8d4c2]">
                CATATAN KEPUTUSAN PERUBAHAN
                <textarea
                  className="mt-2 min-h-20 w-full resize-y rounded border border-white/15 bg-[#111] px-3 py-2.5 text-xs normal-case outline-none focus:border-[#ee6436] disabled:opacity-50"
                  disabled={savingRevisionDecision !== null}
                  maxLength={2000}
                  onChange={(event) => setRevisionNote(event.target.value)}
                  placeholder="Wajib diisi bila meminta revisi atau menolak; opsional bila menyetujui."
                  value={revisionNote}
                />
              </label>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  className="inline-flex min-h-10 items-center gap-2 bg-emerald-400 px-4 text-[9px] font-semibold tracking-widest text-[#141414] hover:bg-emerald-300 disabled:opacity-50"
                  disabled={savingRevisionDecision !== null}
                  onClick={() => void handleRevisionReview("APPLIED")}
                  type="button"
                >
                  {savingRevisionDecision === "APPLIED" ? (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                  SETUJUI & TERAPKAN
                </button>
                <button
                  className="inline-flex min-h-10 items-center gap-2 border border-orange-300/45 px-4 text-[9px] tracking-widest text-orange-200 hover:bg-orange-300/10 disabled:opacity-50"
                  disabled={savingRevisionDecision !== null}
                  onClick={() =>
                    void handleRevisionReview("REVISION_REQUESTED")
                  }
                  type="button"
                >
                  {savingRevisionDecision === "REVISION_REQUESTED" ? (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <MessageSquareText aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                  MINTA REVISI PERUBAHAN
                </button>
                <button
                  className="inline-flex min-h-10 items-center gap-2 border border-red-400/40 px-4 text-[9px] tracking-widest text-red-200 hover:bg-red-400/10 disabled:opacity-50"
                  disabled={savingRevisionDecision !== null}
                  onClick={() => void handleRevisionReview("REJECTED")}
                  type="button"
                >
                  {savingRevisionDecision === "REJECTED" ? (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <X aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                  TOLAK PERUBAHAN
                </button>
              </div>
            </>
          ) : (
            <p className="mt-4 text-xs normal-case leading-5 text-[#aaa79b]">
              Pengajuan ini sedang menunggu mahasiswa memperbaikinya. Versi
              terbit tetap digunakan sebagai data publik.
            </p>
          )}
        </section>
      )}

      <div className="grid gap-7 p-5 sm:p-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)]">
        <div>
          <h3 className="text-[10px] tracking-[0.14em] text-[#ee6436]">
            RINGKASAN KARYA
          </h3>
          <p className="mt-3 whitespace-pre-wrap text-sm normal-case leading-6 text-[#c8c4b5]">
            {project.description}
          </p>
          {project.reviewNote && (
            <div className="mt-5 border-l-2 border-amber-300/50 bg-amber-300/5 px-4 py-3">
              <p className="text-[9px] tracking-[0.12em] text-amber-200">
                CATATAN VERIFIKASI TERAKHIR
                {project.reviewedAt
                  ? ` · ${formatDate(project.reviewedAt)}`
                  : ""}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-xs normal-case leading-5 text-[#d8d4c2]">
                {project.reviewNote}
              </p>
            </div>
          )}
          <ProjectActivityTimeline activities={project.activities} />
          <dl className="mt-5 grid gap-3 text-xs normal-case sm:grid-cols-2">
            <div>
              <dt className="text-[9px] uppercase tracking-[0.12em] text-[#8c8a7f]">
                Jenjang
              </dt>
              <dd className="mt-1 text-[#d8d4c2]">{project.studyLevel}</dd>
            </div>
            <div>
              <dt className="text-[9px] uppercase tracking-[0.12em] text-[#8c8a7f]">
                Domain
              </dt>
              <dd className="mt-1 text-[#d8d4c2]">{project.domain ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-[9px] uppercase tracking-[0.12em] text-[#8c8a7f]">
                Mata kuliah / konteks
              </dt>
              <dd className="mt-1 text-[#d8d4c2]">
                {project.courseName ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[9px] uppercase tracking-[0.12em] text-[#8c8a7f]">
                Pengaju
              </dt>
              <dd className="mt-1 text-[#d8d4c2]">
                {creator ? (
                  <a
                    className="hover:text-[#ee6436]"
                    href={`mailto:${creator.email}`}
                  >
                    {creator.name}
                  </a>
                ) : (
                  "Tidak tersedia"
                )}
              </dd>
            </div>
            <div>
              <dt className="text-[9px] uppercase tracking-[0.12em] text-[#8c8a7f]">
                Dosen pembimbing
              </dt>
              <dd className="mt-1 text-[#d8d4c2]">
                {project.supervisors.join(", ") ||
                  "Belum dicantumkan"}
              </dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-white/8 pt-5">
            <h3 className="text-[10px] tracking-[0.14em] text-[#ee6436]">
              AKSES & DEMO
            </h3>
            <p className="mt-3 text-xs normal-case text-[#c8c4b5]">
              Akses source: {project.repoAccess.replaceAll("_", " ")}
              {project.licenseName ? ` · Lisensi ${project.licenseName}` : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs normal-case">
              {project.repoUrl && (
                <a
                  className="inline-flex items-center gap-1.5 text-[#e2a66f] hover:text-[#ffc492]"
                  href={project.repoUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  Repositori
                  <ExternalLink aria-hidden="true" className="h-3 w-3" />
                </a>
              )}
              {project.liveDemoUrl && (
                <a
                  className="inline-flex items-center gap-1.5 text-[#e2a66f] hover:text-[#ffc492]"
                  href={project.liveDemoUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  Live demo
                  <ExternalLink aria-hidden="true" className="h-3 w-3" />
                </a>
              )}
              {project.videoDemoUrl && (
                <a
                  className="inline-flex items-center gap-1.5 text-[#e2a66f] hover:text-[#ffc492]"
                  href={project.videoDemoUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  Video demo
                  <ExternalLink aria-hidden="true" className="h-3 w-3" />
                </a>
              )}
              {!project.repoUrl &&
                !project.liveDemoUrl &&
                !project.videoDemoUrl && (
                  <span className="text-[#77756d]">Belum ada tautan karya.</span>
                )}
            </div>
          </div>
        </div>

        <div className="space-y-5 border-t border-white/10 pt-6 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
          <div>
            <h3 className="text-[10px] tracking-[0.14em] text-[#ee6436]">
              VALIDASI REPOSITORI
            </h3>
            <label className="mt-3 block text-[10px] tracking-widest text-[#c8c4b5]">
              STATUS AKSES
              <select
                className="mt-2 w-full rounded border border-white/15 bg-[#111] px-3 py-2.5 text-xs normal-case outline-none focus:border-[#ee6436]"
                onChange={(event) =>
                  setRepoAccess(
                    event.target
                      .value as LecturerReviewPayload["repoAccess"],
                  )
                }
                disabled={!canUsePublicationControls}
                value={repoAccess}
              >
                {REPO_ACCESS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 flex items-center gap-2.5 text-xs normal-case text-[#c8c4b5]">
              <input
                checked={isRepoArchived}
                className="h-4 w-4 accent-[#ee6436]"
                disabled={!canUsePublicationControls}
                onChange={(event) =>
                  setIsRepoArchived(event.currentTarget.checked)
                }
                type="checkbox"
              />
              Repositori sudah diarsipkan
            </label>
            <label className="mt-4 block text-[10px] tracking-widest text-[#c8c4b5]">
              ALASAN PEMBATASAN AKSES (OPSIONAL · {accessReason.length}/500)
              <textarea
                className="mt-2 min-h-20 w-full resize-y rounded border border-white/15 bg-[#111] px-3 py-2.5 text-xs normal-case outline-none focus:border-[#ee6436]"
                maxLength={500}
                onChange={(event) => setAccessReason(event.target.value)}
                placeholder="Alasan akses source code dibatasi"
                disabled={!canUsePublicationControls}
                value={accessReason}
              />
            </label>
            <label className="mt-4 block text-[10px] tracking-widest text-[#c8c4b5]">
              CATATAN DOSEN / REVISI ({reviewNote.length}/2000)
              <textarea
                className="mt-2 min-h-24 w-full resize-y rounded border border-white/15 bg-[#111] px-3 py-2.5 text-xs normal-case outline-none focus:border-[#ee6436]"
                maxLength={2000}
                onChange={(event) => setReviewNote(event.target.value)}
                placeholder="Tuliskan catatan revisi atau alasan pembatalan penerbitan"
                disabled={!canUsePublicationControls}
                value={reviewNote}
              />
            </label>
          </div>

          {errorMessage && (
            <p
              className="border border-red-400/30 bg-red-400/8 p-3 text-xs normal-case text-red-200"
              role="alert"
            >
              {errorMessage}
            </p>
          )}

          {project.publicationStatus === "PENDING_REVIEW" ||
          project.publicationStatus === "PUBLISHED" ||
          project.publicationStatus === "ARCHIVED" ||
          project.publicationStatus === "UNAVAILABLE" ? (
            <div className="flex flex-wrap gap-2 border-t border-white/8 pt-5">
            {(project.publicationStatus === "PENDING_REVIEW" ||
              project.publicationStatus === "PUBLISHED") && (
              <button
                className="inline-flex min-h-10 items-center gap-2 border border-amber-300/35 px-4 text-[9px] tracking-widest text-amber-200 hover:bg-amber-300/8 disabled:opacity-50"
                disabled={savingStatus !== null || Boolean(project.pendingRevision)}
                onClick={() => void handleReview("REVISION_REQUESTED")}
                type="button"
              >
                {savingStatus === "REVISION_REQUESTED" ? (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <MessageSquareText aria-hidden="true" className="h-3.5 w-3.5" />
                )}
                {project.publicationStatus === "PUBLISHED"
                  ? "MINTA REVISI (BATAL TERBIT)"
                  : "MINTA REVISI"}
              </button>
            )}
            {project.publicationStatus !== "PUBLISHED" && (
              <button
                className="inline-flex min-h-10 items-center gap-2 bg-emerald-400 px-4 text-[9px] font-semibold tracking-widest text-[#141414] hover:bg-emerald-300 disabled:opacity-50"
                disabled={savingStatus !== null || Boolean(project.pendingRevision)}
                onClick={() => void handleReview("PUBLISHED")}
                type="button"
              >
                {savingStatus === "PUBLISHED" ? (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check aria-hidden="true" className="h-3.5 w-3.5" />
                )}
                {project.publicationStatus === "PENDING_REVIEW"
                  ? "TERBITKAN"
                  : "TERBITKAN KEMBALI"}
              </button>
            )}
            {project.publicationStatus !== "ARCHIVED" && (
              <button
                className="inline-flex min-h-10 items-center gap-2 border border-amber-300/35 px-4 text-[9px] tracking-widest text-amber-200 hover:bg-amber-300/8 disabled:opacity-50"
                disabled={savingStatus !== null || Boolean(project.pendingRevision)}
                onClick={() => void handleReview("ARCHIVED")}
                type="button"
              >
                <Archive aria-hidden="true" className="h-3.5 w-3.5" />
                {project.publicationStatus === "PUBLISHED"
                  ? "BATALKAN & ARSIPKAN"
                  : "ARSIPKAN"}
              </button>
            )}
            {project.publicationStatus !== "UNAVAILABLE" && (
              <button
                className="inline-flex min-h-10 items-center gap-2 border border-red-400/30 px-4 text-[9px] tracking-widest text-red-200 hover:bg-red-400/8 disabled:opacity-50"
                disabled={savingStatus !== null || Boolean(project.pendingRevision)}
                onClick={() => void handleReview("UNAVAILABLE")}
                type="button"
              >
                <TriangleAlert aria-hidden="true" className="h-3.5 w-3.5" />
                {project.publicationStatus === "PUBLISHED"
                  ? "BATALKAN (TIDAK TERSEDIA)"
                  : "TIDAK TERSEDIA"}
              </button>
            )}
            {project.pendingRevision && (
              <p className="w-full text-[11px] normal-case leading-5 text-amber-200/90">
                Selesaikan pengajuan perubahan di bagian atas kartu ini
                terlebih dahulu sebelum mengubah status publikasi proyek.
              </p>
            )}
            {project.publicationStatus === "PUBLISHED" && (
              <p className="w-full text-[11px] normal-case leading-5 text-[#8c8a7f]">
                Proyek ini sedang terbit publik. Membatalkan penerbitan
                memerlukan catatan dosen dan akan memberi tahu pemilik
                proyek.
              </p>
            )}
            </div>
          ) : (
            <p className="border-t border-white/8 pt-5 text-xs normal-case text-[#8c8a7f]">
              Keputusan verifikasi: {STATUS_LABELS[project.publicationStatus]}.
              {project.publicationStatus === "REVISION_REQUESTED"
                ? " Proyek menunggu perbaikan dari pemilik proyek."
                : ""}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default function LecturerReviewConsole() {
  const { toast } = useFeedback();
  const [data, setData] = useState<LecturerProjectsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  useEffect(() => {
    let cancelled = false;
    void getLecturerProjects()
      .then((response) => {
        if (!cancelled) {
          setData(response);
          setErrorMessage(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal memuat daftar proyek.",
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

  async function refreshProjects() {
    setRefreshing(true);
    setErrorMessage(null);
    try {
      setData(await getLecturerProjects());
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memuat daftar proyek.",
      );
    } finally {
      setRefreshing(false);
    }
  }

  async function handleReviewed(message: string) {
    toast.success(message, "Verifikasi Tersimpan");
    await refreshProjects();
  }

  const visibleProjects = useMemo(
    () =>
      (data?.projects ?? []).filter(
        (project) =>
          statusFilter === "ALL" ||
          project.publicationStatus === statusFilter,
      ),
    [data?.projects, statusFilter],
  );

  const filters: Array<{ value: StatusFilter; label: string }> = [
    { value: "ALL", label: "SEMUA" },
    { value: "DRAFT", label: "DRAFT" },
    { value: "PENDING_REVIEW", label: "MENUNGGU VERIFIKASI" },
    { value: "REVISION_REQUESTED", label: "PERLU REVISI" },
    { value: "PUBLISHED", label: "TERBIT" },
    { value: "ARCHIVED", label: "DIARSIPKAN" },
    { value: "UNAVAILABLE", label: "TIDAK TERSEDIA" },
  ];

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-20 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div className="mx-auto max-w-7xl">
        <header className="mb-9 border-b border-[#f2eeda]/15 pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="mt-5 font-[SCHABO,sans-serif] text-[clamp(3.2rem,7vw,6.5rem)] uppercase leading-[0.9]">
              Panel Dosen
            </h1>
            <button
              className="inline-flex min-h-10 items-center gap-2 border border-white/15 px-4 text-[10px] tracking-widest hover:border-sky-300 disabled:opacity-50"
              disabled={refreshing || loading}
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

          <p className="mt-4 max-w-2xl text-sm normal-case leading-6 text-[#aaa79b]">
            Semua dosen dapat memverifikasi seluruh proyek yang diajukan,
            memeriksa bukti penghargaan eksternal, memeriksa akses
            repositori, dan memutuskan status publikasinya.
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

        {data && (
          <section
            aria-label="Ringkasan status proyek"
            className="mb-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-8"
          >
            <StatCard label="SELURUH PROYEK" value={data.stats.total} />
            <StatCard
              label="MENUNGGU VERIFIKASI"
              value={data.stats.pendingReview}
            />
            <StatCard
              label="PERLU REVISI"
              value={data.stats.revisionRequested}
            />
            <StatCard label="SUDAH TERBIT" value={data.stats.published} />
            <StatCard label="DIARSIPKAN" value={data.stats.archived} />
            <StatCard label="TIDAK TERSEDIA" value={data.stats.unavailable} />
            <StatCard
              label="PENGHARGAAN MENUNGGU"
              value={data.stats.pendingAchievements}
            />
            <StatCard
              label="PERUBAHAN MENUNGGU"
              value={data.stats.pendingProjectRevisions}
            />
          </section>
        )}

        {data && (
          <LecturerAchievementQueue
            onReviewed={refreshProjects}
            projects={data.projects}
          />
        )}

        <section>
          <div className="mb-5 flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-[SCHABO,sans-serif] text-3xl uppercase">
                Semua Proyek
              </h2>
              <p className="mt-2 text-xs normal-case text-[#8c8a7f]">
                Daftar mencakup seluruh pengajuan dari semua mahasiswa dan dosen
                pembimbing.
              </p>
              {data && (
                <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
                  MENAMPILKAN {visibleProjects.length} DARI{" "}
                  {data.projects.length} PROYEK
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  className={`border px-3 py-2 text-[9px] tracking-widest transition-colors ${
                    statusFilter === filter.value
                      ? "border-sky-300/50 bg-sky-300/10 text-sky-100"
                      : "border-white/10 text-[#8c8a7f] hover:border-white/25 hover:text-white"
                  }`}
                  key={filter.value}
                  onClick={() => setStatusFilter(filter.value)}
                  type="button"
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-48 items-center justify-center border border-white/10 bg-[#1a1a1a] text-xs tracking-[0.12em] text-[#aaa79b]">
              <LoaderCircle
                aria-hidden="true"
                className="mr-3 h-4 w-4 animate-spin"
              />
              MEMUAT DAFTAR PROYEK...
            </div>
          ) : visibleProjects.length ? (
            <div className="space-y-5">
              {visibleProjects.map((project) => (
                <ProjectReviewCard
                  key={project.id}
                  onReviewed={handleReviewed}
                  project={project}
                />
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-white/15 bg-[#1a1a1a] p-10 text-center">
              <p className="text-xs tracking-[0.14em] text-[#aaa79b]">
                BELUM ADA PROYEK DI FILTER INI
              </p>
              <p className="mt-3 text-sm normal-case text-[#77756d]">
                {statusFilter === "ALL"
                  ? "Belum ada proyek yang diinisiasi."
                  : "Tidak ada proyek dengan status tersebut."}
              </p>
              <Link
                className="mt-5 inline-block text-xs tracking-widest text-sky-200 hover:text-white"
                href="/hall-of-legacy"
              >
                LIHAT HALL OF LEGACY
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

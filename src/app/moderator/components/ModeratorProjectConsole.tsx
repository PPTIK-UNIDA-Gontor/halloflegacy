"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ExternalLink,
  GitBranch,
  LoaderCircle,
  Pencil,
  RefreshCw,
  Save,
  X,
} from "lucide-react";
import ProjectActivityTimeline from "@/components/projects/ProjectActivityTimeline";
import { ModeratorNominationsPanel } from "@/components/projects/ModeratorNominationsPanel";
import {
  ProjectLineageEditor,
  type LineageCandidateProject,
} from "@/components/projects/ProjectLineageEditor";
import ProjectTechStackPicker from "@/components/projects/ProjectTechStackPicker";
import ProjectSupervisorPicker from "@/components/projects/ProjectSupervisorPicker";
import {
  getModeratorNominations,
  getModeratorProjects,
  updateModeratorProject,
  type ModeratorNomination,
  type ModeratorProject,
  type ModeratorProjectsResponse,
} from "@/lib/moderator/client";
import type { ProjectMetadataInput } from "@/lib/moderator/validation";
import {
  LINEAGE_RELATION_LABELS,
  type LineageDraftInput,
} from "@/lib/projects/lineage";
import type { CustomTechStackInput } from "@/lib/projects/tech-stack";

const PROJECT_TYPES = [
  { value: "COURSEWORK", label: "Proyek Mata Kuliah" },
  { value: "SKRIPSI_TA", label: "Skripsi / Tugas Akhir" },
  { value: "KP", label: "Kerja Praktik" },
  { value: "COMPETITION", label: "Kompetisi" },
  { value: "RESEARCH", label: "Riset" },
  { value: "SIDE_PROJECT", label: "Side Project" },
  { value: "OPEN_SOURCE", label: "Open Source" },
] satisfies Array<{ value: ModeratorProject["projectType"]; label: string }>;

const STUDY_LEVELS = [
  { value: "ROOKIE", label: "Rookie — Semester awal" },
  { value: "VANGUARD", label: "Vanguard — Semester menengah" },
  { value: "MASTERPIECE", label: "Masterpiece — Tingkat akhir" },
  { value: "ALUMNI", label: "Alumni" },
] satisfies Array<{ value: ModeratorProject["studyLevel"]; label: string }>;

const fieldClassName =
  "mt-2 w-full rounded-md border border-white/15 bg-[#111] px-3 py-2.5 text-sm normal-case text-[#f2eeda] outline-none focus:border-[#ee6436] disabled:opacity-50";

function toIncomingLineageDrafts(project: ModeratorProject): LineageDraftInput[] {
  return project.incomingLineages.map((item) => ({
    projectId: item.relatedProject.id,
    relationType: item.relationType,
    notes: item.notes ?? "",
  }));
}

function toOutgoingLineageDrafts(project: ModeratorProject): LineageDraftInput[] {
  return project.outgoingLineages.map((item) => ({
    projectId: item.relatedProject.id,
    relationType: item.relationType,
    notes: item.notes ?? "",
  }));
}

function ProjectMetadataEditor({
  project,
  academicTerms,
  techStackOptions,
  supervisors,
  publishedProjects,
  onSaved,
}: {
  project: ModeratorProject;
  academicTerms: ModeratorProjectsResponse["academicTerms"];
  techStackOptions: ModeratorProjectsResponse["techStackOptions"];
  supervisors: ModeratorProjectsResponse["supervisors"];
  publishedProjects: LineageCandidateProject[];
  onSaved: () => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [techStackIds, setTechStackIds] = useState<string[]>(() =>
    project.techStack.map((item) => item.id),
  );
  const [customTechStacks, setCustomTechStacks] = useState<
    CustomTechStackInput[]
  >([]);
  const [incomingLineages, setIncomingLineages] = useState<LineageDraftInput[]>(
    () => toIncomingLineageDrafts(project),
  );
  const [outgoingLineages, setOutgoingLineages] = useState<LineageDraftInput[]>(
    () => toOutgoingLineageDrafts(project),
  );

  const isPublished = project.publicationStatus === "PUBLISHED";
  const lineageCandidates = publishedProjects.filter(
    (candidate) => candidate.id !== project.id,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage(null);

    const formData = new FormData(event.currentTarget);
    const payload: ProjectMetadataInput = {
      academicTermId: String(formData.get("academicTermId") ?? ""),
      title: String(formData.get("title") ?? ""),
      tagline: String(formData.get("tagline") ?? ""),
      description: String(formData.get("description") ?? ""),
      angkatan: Number(formData.get("angkatan")),
      studyLevel: String(
        formData.get("studyLevel") ?? "",
      ) as ProjectMetadataInput["studyLevel"],
      projectType: String(
        formData.get("projectType") ?? "",
      ) as ProjectMetadataInput["projectType"],
      domain: String(formData.get("domain") ?? ""),
      courseName: String(formData.get("courseName") ?? ""),
      supervisorId: String(formData.get("supervisorId") ?? ""),
      repoUrl: String(formData.get("repoUrl") ?? ""),
      licenseName: String(formData.get("licenseName") ?? ""),
      liveDemoUrl: String(formData.get("liveDemoUrl") ?? ""),
      videoDemoUrl: String(formData.get("videoDemoUrl") ?? ""),
      techStackIds,
      customTechStacks,
      ...(isPublished
        ? {
            incomingLineages,
            outgoingLineages,
          }
        : {}),
    };

    try {
      await updateModeratorProject(project.id, payload);
      setEditing(false);
      await onSaved();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan perubahan proyek.",
      );
    } finally {
      setSaving(false);
    }
  }

  const creator = project.members.find(
    (member) => member.memberRole === "CREATOR",
  )?.user;

  return (
    <article className="border border-[#f2eeda]/12 bg-[#1a1a1a] p-5 sm:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[10px] tracking-[0.12em]">
            <span className="border border-white/15 px-2.5 py-1 text-[#d8d4c2]">
              {project.publicationStatus.replaceAll("_", " ")}
            </span>
            <span className="text-[#aaa79b]">{project.academicTerm.label}</span>
          </div>
          <h2 className="mt-4 font-[SCHABO,sans-serif] text-3xl uppercase sm:text-4xl">
            {project.title}
          </h2>
          {project.tagline && (
            <p className="mt-2 text-sm normal-case text-[#c8c4b5]">
              {project.tagline}
            </p>
          )}
          <p className="mt-3 text-xs normal-case text-[#8c8a7f]">
            Pengaju: {creator?.name ?? "Tidak tersedia"}
            {project.supervisorName
              ? ` · Dosen pembimbing: ${project.supervisorName}`
              : ""}
          </p>
        </div>
        <button
          className="inline-flex min-h-10 items-center justify-center gap-2 border border-amber-300/35 px-4 text-[10px] tracking-widest text-amber-200 hover:bg-amber-300/8"
          onClick={() => {
            setEditing((current) => {
              const next = !current;
              if (next) {
                setTechStackIds(project.techStack.map((item) => item.id));
                setCustomTechStacks([]);
                setIncomingLineages(toIncomingLineageDrafts(project));
                setOutgoingLineages(toOutgoingLineageDrafts(project));
              }
              return next;
            });
            setErrorMessage(null);
          }}
          type="button"
        >
          {editing ? (
            <X aria-hidden="true" className="h-3.5 w-3.5" />
          ) : (
            <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
          )}
          {editing ? "BATAL" : "EDIT METADATA"}
        </button>
      </div>

      {!editing ? (
        <>
          <p className="mt-5 whitespace-pre-wrap text-sm normal-case leading-6 text-[#aaa79b]">
            {project.description}
          </p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/8 pt-4 text-xs normal-case text-[#c8c4b5]">
            <span>Jenis: {project.projectType.replaceAll("_", " ")}</span>
            <span>Jenjang: {project.studyLevel}</span>
            <span>Angkatan: {project.angkatan}</span>
            <span>Akses repo: {project.repoAccess.replaceAll("_", " ")}</span>
            {creator?.email && (
              <a
                className="text-[#e2a66f] hover:text-[#ffc492]"
                href={`mailto:${creator.email}`}
              >
                Hubungi pengaju
              </a>
            )}
            {project.repoUrl && (
              <a
                className="inline-flex items-center gap-1 text-[#e2a66f] hover:text-[#ffc492]"
                href={project.repoUrl}
                rel="noreferrer"
                target="_blank"
              >
                Repositori
                <ExternalLink aria-hidden="true" className="h-3 w-3" />
              </a>
            )}
          </div>
          {project.techStack.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {project.techStack.map((item) => (
                <span
                  className="rounded border border-white/12 bg-[#121212] px-2.5 py-1 text-[10px] normal-case text-[#c8c4b5]"
                  key={item.id}
                >
                  {item.name}
                </span>
              ))}
            </div>
          )}
          {(project.incomingLineages.length > 0 ||
            project.outgoingLineages.length > 0) && (
            <div className="mt-4 space-y-2 border-t border-white/8 pt-3 text-xs normal-case text-[#aaa79b]">
              <div className="flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-[#e2a66f]">
                <GitBranch aria-hidden="true" className="h-3.5 w-3.5" />
                JEJAK KETERKAITAN
              </div>
              {project.incomingLineages.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-[#8c8a7f]">
                    Asal ({project.incomingLineages.length}):
                  </span>
                  {project.incomingLineages.map((item) => (
                    <span
                      className="rounded border border-white/12 bg-[#121212] px-2.5 py-1 text-[11px] text-[#ddd8c2]"
                      key={item.id}
                    >
                      {LINEAGE_RELATION_LABELS[item.relationType]}:{" "}
                      {item.relatedProject.title}
                    </span>
                  ))}
                </div>
              )}
              {project.outgoingLineages.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-[#8c8a7f]">
                    Lanjutan ({project.outgoingLineages.length}):
                  </span>
                  {project.outgoingLineages.map((item) => (
                    <span
                      className="rounded border border-white/12 bg-[#121212] px-2.5 py-1 text-[11px] text-[#ddd8c2]"
                      key={item.id}
                    >
                      {LINEAGE_RELATION_LABELS[item.relationType]}:{" "}
                      {item.relatedProject.title}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <form
          className="mt-6 grid gap-4 border-t border-white/10 pt-5 md:grid-cols-2"
          onSubmit={handleSubmit}
        >
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            JUDUL PROYEK *
            <input
              className={fieldClassName}
              defaultValue={project.title}
              maxLength={120}
              minLength={3}
              name="title"
              required
            />
          </label>
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            TAGLINE
            <input
              className={fieldClassName}
              defaultValue={project.tagline ?? ""}
              maxLength={160}
              name="tagline"
            />
          </label>
          <label className="text-[10px] tracking-widest text-[#c8c4b5] md:col-span-2">
            DESKRIPSI *
            <textarea
              className={`${fieldClassName} min-h-32 resize-y`}
              defaultValue={project.description}
              maxLength={5000}
              minLength={30}
              name="description"
              required
            />
          </label>
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            TERM AKADEMIK *
            <select
              className={fieldClassName}
              defaultValue={project.academicTermId}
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
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            ANGKATAN *
            <input
              className={fieldClassName}
              defaultValue={project.angkatan}
              max={2100}
              min={1990}
              name="angkatan"
              required
              type="number"
            />
          </label>
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            JENJANG *
            <select
              className={fieldClassName}
              defaultValue={project.studyLevel}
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
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            JENIS PROYEK *
            <select
              className={fieldClassName}
              defaultValue={project.projectType}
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
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            BIDANG / DOMAIN
            <input
              className={fieldClassName}
              defaultValue={project.domain ?? ""}
              maxLength={100}
              name="domain"
            />
          </label>
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            MATA KULIAH / KONTEKS
            <input
              className={fieldClassName}
              defaultValue={project.courseName ?? ""}
              maxLength={120}
              name="courseName"
            />
          </label>
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            DOSEN PEMBIMBING
            <ProjectSupervisorPicker
              className={fieldClassName}
              currentSupervisorId={project.supervisorId}
              currentSupervisorName={project.supervisorName}
              disabled={saving}
              supervisors={supervisors}
            />
          </label>
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            URL REPOSITORI
            <input
              className={fieldClassName}
              defaultValue={project.repoUrl ?? ""}
              name="repoUrl"
              type="url"
            />
          </label>
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            LISENSI
            <input
              className={fieldClassName}
              defaultValue={project.licenseName ?? ""}
              maxLength={100}
              name="licenseName"
            />
          </label>
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            LIVE DEMO
            <input
              className={fieldClassName}
              defaultValue={project.liveDemoUrl ?? ""}
              name="liveDemoUrl"
              type="url"
            />
          </label>
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            VIDEO DEMO
            <input
              className={fieldClassName}
              defaultValue={project.videoDemoUrl ?? ""}
              name="videoDemoUrl"
              type="url"
            />
          </label>

          <div className="border-t border-white/10 pt-4 md:col-span-2">
            <p className="mb-3 text-[10px] tracking-widest text-[#c8c4b5]">
              TECH STACK (OPSIONAL)
            </p>
            <ProjectTechStackPicker
              customValue={customTechStacks}
              disabled={saving}
              onChange={setTechStackIds}
              onCustomChange={setCustomTechStacks}
              options={techStackOptions}
              value={techStackIds}
            />
          </div>

          <div className="border-t border-white/10 pt-4 md:col-span-2">
            <p className="mb-3 text-[10px] tracking-widest text-[#c8c4b5]">
              JEJAK KETERKAITAN PROYEK (OPSIONAL)
            </p>
            <ProjectLineageEditor
              candidateProjects={lineageCandidates}
              disabled={saving}
              incomingLineages={incomingLineages}
              isPublished={isPublished}
              onIncomingChange={setIncomingLineages}
              onOutgoingChange={setOutgoingLineages}
              outgoingLineages={outgoingLineages}
            />
          </div>

          {errorMessage && (
            <p
              className="border border-red-400/30 bg-red-400/8 p-3 text-xs normal-case text-red-200 md:col-span-2"
              role="alert"
            >
              {errorMessage}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
            <p className="text-xs normal-case text-[#8c8a7f]">
              Moderator dapat mengubah metadata saja. Akses repositori dan
              keputusan publikasi tetap menjadi wewenang dosen.
            </p>
            <button
              className="inline-flex min-h-10 items-center gap-2 bg-amber-300 px-4 text-[10px] font-semibold tracking-widest text-[#141414] hover:bg-amber-200 disabled:opacity-50"
              disabled={saving}
              type="submit"
            >
              {saving ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="h-3.5 w-3.5 animate-spin"
                />
              ) : (
                <Save aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              SIMPAN PERUBAHAN
            </button>
          </div>
        </form>
      )}
      <ProjectActivityTimeline activities={project.activities} />
    </article>
  );
}

export default function ModeratorProjectConsole() {
  const [data, setData] = useState<ModeratorProjectsResponse | null>(null);
  const [nominations, setNominations] = useState<ModeratorNomination[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function refreshProjects() {
    setRefreshing(true);
    setErrorMessage(null);
    try {
      const [projectsResponse, nominationsResponse] = await Promise.all([
        getModeratorProjects(),
        getModeratorNominations(),
      ]);
      setData(projectsResponse);
      setNominations(nominationsResponse.nominations);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memuat daftar proyek.",
      );
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    void Promise.all([getModeratorProjects(), getModeratorNominations()])
      .then(([projectsResponse, nominationsResponse]) => {
        if (!cancelled) {
          setData(projectsResponse);
          setNominations(nominationsResponse.nominations);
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
              Panel Moderator
            </h1>

            <button
              className="inline-flex min-h-10 items-center gap-2 border border-white/15 px-4 text-[10px] tracking-widest hover:border-amber-300 disabled:opacity-50"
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
            <p className="mt-4 max-w-2xl text-sm normal-case leading-6 text-[#aaa79b]">
              Lihat semua proyek dan koreksi metadata yang kurang sesuai.
              Moderator tidak mengubah status publikasi maupun hasil verifikasi
              dosen.
            </p>
          </div>
        </header>

        {errorMessage && (
          <div
            className="mb-6 border border-red-400/30 bg-red-400/8 p-4 text-sm normal-case text-red-200"
            role="alert"
          >
            {errorMessage}
          </div>
        )}

        <ModeratorNominationsPanel
          academicTerms={data?.academicTerms ?? []}
          loading={loading}
          nominations={nominations}
          onRefresh={refreshProjects}
          projects={data?.projects ?? []}
        />

        <section>
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-4">
            <h2 className="font-[SCHABO,sans-serif] text-3xl uppercase">
              Semua Proyek
            </h2>
            {data && (
              <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
                {data.projects.length} PROYEK
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex min-h-48 items-center justify-center border border-white/10 bg-[#1a1a1a] text-xs tracking-[0.12em] text-[#aaa79b]">
              <LoaderCircle
                aria-hidden="true"
                className="mr-3 h-4 w-4 animate-spin"
              />
              MEMUAT DAFTAR PROYEK...
            </div>
          ) : data?.projects.length ? (
            <div className="space-y-4">
              {data.projects.map((project) => (
                <ProjectMetadataEditor
                  academicTerms={data.academicTerms}
                  key={project.id}
                  onSaved={refreshProjects}
                  project={project}
                  supervisors={data.supervisors ?? []}
                  publishedProjects={data.projects
                    .filter((item) => item.publicationStatus === "PUBLISHED")
                    .map((item) => ({
                      id: item.id,
                      title: item.title,
                      slug: item.slug,
                      angkatan: item.angkatan,
                    }))
                    .sort((a, b) => a.title.localeCompare(b.title, "id-ID"))}
                  techStackOptions={data.techStackOptions}
                />
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-white/15 bg-[#1a1a1a] p-10 text-center">
              <p className="text-xs tracking-[0.14em] text-[#aaa79b]">
                BELUM ADA PROYEK
              </p>
              <p className="mt-3 text-sm normal-case text-[#77756d]">
                Belum ada proyek yang diinisiasi mahasiswa.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

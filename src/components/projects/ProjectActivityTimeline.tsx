import type { ProjectActivityRecord } from "@/lib/projects/client";

const ACTIVITY_LABELS: Record<
  ProjectActivityRecord["activityType"],
  string
> = {
  SUBMITTED: "Pengajuan proyek dibuat",
  REVISION_REQUESTED: "Dosen meminta revisi",
  RESUBMITTED: "Mahasiswa mengirim revisi",
  PUBLISHED: "Dosen menerbitkan proyek",
  ARCHIVED: "Dosen mengarsipkan proyek",
  MARKED_UNAVAILABLE: "Dosen menandai proyek tidak tersedia",
  METADATA_UPDATED: "Moderator memperbarui metadata",
  ACHIEVEMENT_SUBMITTED: "Penghargaan diajukan untuk diverifikasi dosen",
  ACHIEVEMENT_UPDATED: "Penghargaan diperbarui",
  ACHIEVEMENT_VERIFIED: "Dosen memverifikasi penghargaan",
  ACHIEVEMENT_REVISION_REQUESTED: "Dosen meminta revisi penghargaan",
  ACHIEVEMENT_REJECTED: "Dosen menolak penghargaan",
  ACHIEVEMENT_REMOVED: "Penghargaan dihapus oleh pengaju",
  PUBLISHED_REVISION_SUBMITTED: "Perubahan proyek terbit diajukan",
  PUBLISHED_REVISION_APPLIED: "Dosen menerapkan perubahan proyek",
  PUBLISHED_REVISION_CHANGES_REQUESTED: "Dosen meminta revisi perubahan proyek",
  PUBLISHED_REVISION_REJECTED: "Perubahan proyek ditolak",
};

const ROLE_LABELS: Record<ProjectActivityRecord["actorRole"], string> = {
  STUDENT: "Mahasiswa",
  LECTURER: "Dosen",
  ADMIN: "Admin",
  MODERATOR: "Moderator",
};

const STATUS_LABELS: Record<
  NonNullable<ProjectActivityRecord["toStatus"]>,
  string
> = {
  DRAFT: "Draft",
  PENDING_REVIEW: "Menunggu verifikasi",
  REVISION_REQUESTED: "Perlu revisi",
  PUBLISHED: "Terbit",
  ARCHIVED: "Diarsipkan",
  UNAVAILABLE: "Tidak tersedia",
};

const FIELD_LABELS: Record<string, string> = {
  title: "Judul",
  tagline: "Tagline",
  description: "Deskripsi",
  academicTermId: "Term akademik",
  angkatan: "Angkatan",
  studyLevel: "Jenjang",
  projectType: "Jenis proyek",
  domain: "Domain",
  courseName: "Mata kuliah / konteks",
  supervisorName: "Dosen pembimbing",
  supervisors: "Dosen pembimbing",
  collaborators: "Tim kolaborator",
  repoAccess: "Akses repositori",
  repoUrl: "URL repositori",
  accessReason: "Alasan pembatasan akses",
  isRepoArchived: "Status arsip repositori",
  licenseName: "Lisensi",
  liveDemoUrl: "Live demo",
  videoDemoUrl: "Video demo",
  techStack: "Tech stack",
  lineage: "Jejak keterkaitan",
  achievements: "Penghargaan eksternal",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export default function ProjectActivityTimeline({
  activities,
}: {
  activities: ProjectActivityRecord[];
}) {
  return (
    <details className="mt-6 border-t border-white/10 pt-4">
      <summary className="cursor-pointer text-[10px] tracking-[0.13em] text-[#aaa79b] transition-colors hover:text-white">
        RIWAYAT AKTIVITAS ({activities.length})
      </summary>
      {activities.length ? (
        <ol className="mt-5 space-y-5 border-l border-white/12 pl-5">
          {activities.map((activity) => (
            <li className="relative" key={activity.id}>
              <span
                aria-hidden="true"
                className="absolute -left-[1.57rem] top-1 h-2 w-2 rounded-full bg-[#ee6436]"
              />
              <p className="text-xs font-medium normal-case text-[#e2dece]">
                {ACTIVITY_LABELS[activity.activityType]}
              </p>
              <p className="mt-1 text-[10px] normal-case text-[#8c8a7f]">
                {activity.actorName} · {ROLE_LABELS[activity.actorRole]} ·{" "}
                {formatDate(activity.createdAt)}
              </p>
              {(activity.fromStatus || activity.toStatus) && (
                <p className="mt-2 text-[10px] normal-case text-[#aaa79b]">
                  {activity.fromStatus
                    ? STATUS_LABELS[activity.fromStatus]
                    : "Mulai"}{" "}
                  →{" "}
                  {activity.toStatus
                    ? STATUS_LABELS[activity.toStatus]
                    : "—"}
                </p>
              )}
              {Array.isArray(activity.changedFields) &&
                activity.changedFields.length > 0 && (
                  <p className="mt-2 text-[10px] normal-case text-[#aaa79b]">
                    Diubah:{" "}
                      {activity.changedFields
                        .map((field) => FIELD_LABELS[field as string] ?? field)
                        .join(", ")}
                  </p>
                )}
              {activity.note && (
                <p className="mt-2 whitespace-pre-wrap border-l border-amber-300/40 pl-3 text-xs normal-case leading-5 text-amber-100/85">
                  {activity.note}
                </p>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 text-xs normal-case text-[#8c8a7f]">
          Belum ada riwayat yang tercatat untuk proyek ini. Aktivitas berikutnya
          akan muncul di sini.
        </p>
      )}
    </details>
  );
}

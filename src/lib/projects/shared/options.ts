import type { ProjectSubmissionPayload } from "@/lib/projects/client";

export const MAX_PROJECT_COLLABORATORS = 10;

export const PROJECT_TYPES = [
  { value: "COURSEWORK", label: "Proyek Mata Kuliah" },
  { value: "SKRIPSI_TA", label: "Skripsi / Tugas Akhir" },
  { value: "KP", label: "Kerja Praktik" },
  { value: "COMPETITION", label: "Kompetisi" },
  { value: "RESEARCH", label: "Riset" },
  { value: "SIDE_PROJECT", label: "Side Project" },
  { value: "OPEN_SOURCE", label: "Kontribusi Open Source" },
] satisfies Array<{
  value: ProjectSubmissionPayload["projectType"];
  label: string;
}>;

export const STUDY_LEVELS = [
  { value: "ROOKIE", label: "Rookie — Semester awal" },
  { value: "VANGUARD", label: "Vanguard — Semester menengah" },
  { value: "MASTERPIECE", label: "Masterpiece — Tingkat akhir" },
  { value: "ALUMNI", label: "Alumni" },
] satisfies Array<{
  value: ProjectSubmissionPayload["studyLevel"];
  label: string;
}>;

export const REPO_ACCESS_OPTIONS = [
  { value: "PRIVATE", label: "Private — Tidak dipublikasikan" },
  { value: "OPEN_SOURCE", label: "Open source" },
  { value: "SOURCE_AVAILABLE", label: "Source available" },
  { value: "INTERNAL_RESTRICTED", label: "Internal / restricted" },
  { value: "UNAVAILABLE", label: "Repositori tidak tersedia" },
] satisfies Array<{
  value: ProjectSubmissionPayload["repoAccess"];
  label: string;
}>;

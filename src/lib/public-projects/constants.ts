import type { ProjectType, RepoAccess, StudyLevel } from "@prisma/client";

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  SKRIPSI_TA: "Skripsi / Tugas Akhir",
  KP: "Kerja Praktik",
  COURSEWORK: "Proyek Mata Kuliah",
  COMPETITION: "Kompetisi",
  RESEARCH: "Riset",
  SIDE_PROJECT: "Side Project",
  OPEN_SOURCE: "Open Source",
};

export const STUDY_LEVEL_LABELS: Record<StudyLevel, string> = {
  ROOKIE: "Rookie",
  VANGUARD: "Vanguard",
  MASTERPIECE: "Masterpiece",
  ALUMNI: "Alumni",
};

export const REPO_ACCESS_LABELS: Record<RepoAccess, string> = {
  OPEN_SOURCE: "OPEN SOURCE",
  SOURCE_AVAILABLE: "SOURCE AVAILABLE",
  PRIVATE: "PRIVATE SOURCE",
  INTERNAL_RESTRICTED: "RESTRICTED SOURCE",
  UNAVAILABLE: "SOURCE UNAVAILABLE",
};

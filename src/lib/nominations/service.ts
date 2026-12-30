import "server-only";

import {
  NominationSource,
  Prisma,
  PublicationStatus,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import {
  deriveSystemNominations,
  type AssessmentScoreSet,
} from "@/lib/projects/shared/awards";

type PrismaExecutor = Prisma.TransactionClient | typeof prisma;

const SYSTEM_SOURCES: NominationSource[] = [
  NominationSource.USER_ASSESSMENT,
  NominationSource.USER_VOTE,
];

/**
 * Menghitung ulang nominasi sistem dari penilaian & vote pengguna.
 * Hanya nominasi bersumber sistem (USER_ASSESSMENT/USER_VOTE) yang diubah;
 * nominasi LEGACY_CURATED tidak disentuh (disembunyikan dari publik, dapat
 * dihapus manual moderator). Baris yang masih memenuhi syarat dipertahankan
 * `awardedAt`-nya agar tanggal penghargaan tidak berubah setiap ada penilaian baru.
 */
export async function recomputeSystemNominations(
  db: PrismaExecutor = prisma,
) {
  // Jalankan berurutan agar aman saat dipanggil di dalam interactive
  // transaction (tx) pada adapter MariaDB/MySQL.
  const projects = await db.project.findMany({
    where: { publicationStatus: PublicationStatus.PUBLISHED },
    select: {
      id: true,
      createdAt: true,
      reviewedAt: true,
    },
  });
  const assessments = await db.projectAssessment.findMany({
    select: {
      projectId: true,
      architectureScore: true,
      uiUxScore: true,
      impactScore: true,
      productionReadyScore: true,
      innovationScore: true,
    },
  });
  const voteBatches = await db.voteBatch.findMany({
    where: { isFlaggedBot: false, clicksValid: { gt: 0 } },
    select: { projectId: true, clicksValid: true },
  });
  const existingSystem = await db.nominations.findMany({
    where: { source: { in: SYSTEM_SOURCES } },
    select: {
      id: true,
      projectId: true,
      awardType: true,
      source: true,
    },
  });

  const publishedIds = new Set(projects.map((project) => project.id));

  const assessmentsByProject = new Map<string, AssessmentScoreSet[]>();
  for (const assessment of assessments) {
    if (!publishedIds.has(assessment.projectId)) continue;
    const list = assessmentsByProject.get(assessment.projectId) ?? [];
    list.push({
      architectureScore: assessment.architectureScore,
      uiUxScore: assessment.uiUxScore,
      impactScore: assessment.impactScore,
      productionReadyScore: assessment.productionReadyScore,
      innovationScore: assessment.innovationScore,
    });
    assessmentsByProject.set(assessment.projectId, list);
  }

  const validatedVotesByProject = new Map<string, number>();
  for (const batch of voteBatches) {
    if (!publishedIds.has(batch.projectId)) continue;
    validatedVotesByProject.set(
      batch.projectId,
      (validatedVotesByProject.get(batch.projectId) ?? 0) +
        batch.clicksValid,
    );
  }

  const derived = deriveSystemNominations({
    projects: projects.map((project) => ({
      id: project.id,
      publishedAt: project.reviewedAt ?? project.createdAt,
      createdAt: project.createdAt,
    })),
    assessmentsByProject,
    validatedVotesByProject,
  });

  const keyOf = (item: {
    projectId: string;
    awardType: string;
    source: string;
  }) => `${item.projectId}|${item.awardType}|${item.source}`;

  const existingByKey = new Map(existingSystem.map((row) => [keyOf(row), row]));
  const derivedKeys = new Set(derived.map((row) => keyOf(row)));

  const staleIds = existingSystem
    .filter((row) => !derivedKeys.has(keyOf(row)))
    .map((row) => row.id);
  if (staleIds.length > 0) {
    await db.nominations.deleteMany({ where: { id: { in: staleIds } } });
  }

  for (const nomination of derived) {
    const existing = existingByKey.get(keyOf(nomination));
    if (existing) {
      await db.nominations.update({
        where: { id: existing.id },
        data: {
          notes: nomination.notes,
          assessmentScore: nomination.assessmentScore,
          assessorCount: nomination.assessorCount,
          validatedVotes: nomination.validatedVotes,
        },
      });
    } else {
      await db.nominations.create({ data: nomination });
    }
  }

  return derived;
}

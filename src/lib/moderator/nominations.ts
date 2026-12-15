import "server-only";

import { NominationSource } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { recomputeSystemNominations } from "@/lib/nominations/service";

const nominationSelect = {
  id: true,
  projectId: true,
  awardType: true,
  source: true,
  periodLabel: true,
  notes: true,
  assessmentScore: true,
  assessorCount: true,
  validatedVotes: true,
  awardedAt: true,
  project: {
    select: {
      id: true,
      slug: true,
      title: true,
      angkatan: true,
      publicationStatus: true,
    },
  },
  curatedByUser: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
} as const;

export async function getModeratorNominations() {
  return prisma.nominations.findMany({
    orderBy: [{ awardedAt: "desc" }],
    select: nominationSelect,
  });
}

/**
 * Nominasi tidak lagi dibuat manual oleh moderator: seluruh nominasi aktif
 * dihasilkan sistem dari penilaian & vote pengguna. Endpoint ini hanya
 * memicu hitung ulang penuh (mis. setelah perubahan ambang di kode).
 */
export async function recomputeModeratorNominations() {
  return prisma.$transaction(async (tx) => {
    const derived = await recomputeSystemNominations(tx);
    return { count: derived.length };
  });
}

/**
 * Moderator hanya boleh menghapus nominasi LEGACY_CURATED (kurasi lama).
 * Nominasi sistem tidak dapat dihapus manual karena akan dihasilkan ulang
 * oleh recompute selama ambang penilaian/vote masih terpenuhi.
 */
export async function deleteModeratorNomination(nominationId: string) {
  const normalizedId = nominationId.trim();
  if (!normalizedId) {
    return { ok: false as const, reason: "not-found" as const };
  }

  const existing = await prisma.nominations.findUnique({
    where: { id: normalizedId },
    select: { id: true, source: true },
  });
  if (!existing) {
    return { ok: false as const, reason: "not-found" as const };
  }
  if (existing.source !== NominationSource.LEGACY_CURATED) {
    return { ok: false as const, reason: "system-managed" as const };
  }

  await prisma.nominations.delete({
    where: { id: normalizedId },
  });
  return { ok: true as const };
}

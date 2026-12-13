import { LineageRelationType, PublicationStatus } from "@prisma/client";

export const LINEAGE_RELATION_TYPES = [
  LineageRelationType.BUILT_UPON,
  LineageRelationType.INSPIRED_BY,
  LineageRelationType.FORKED_EXTENSION,
] as const;

export const LINEAGE_RELATION_LABELS: Record<LineageRelationType, string> = {
  BUILT_UPON: "Dibangun dari",
  INSPIRED_BY: "Terinspirasi dari",
  FORKED_EXTENSION: "Ekstensi / Fork dari",
};

export const MAX_PROJECT_LINEAGES = 20;
export const MAX_LINEAGE_NOTES_LENGTH = 400;

export type LineageDraftInput = {
  projectId: string;
  relationType: LineageRelationType;
  notes?: string | null;
};

export type NormalizedLineageDraft = {
  projectId: string;
  relationType: LineageRelationType;
  notes: string | null;
};

export function isValidLineageRelationType(
  value: unknown,
): value is LineageRelationType {
  return LINEAGE_RELATION_TYPES.some((type) => type === value);
}

export function parseLineageDraftList(
  value: unknown,
  currentProjectId: string,
  directionLabel: "proyek asal" | "karya lanjutan",
):
  | { ok: true; value?: NormalizedLineageDraft[] }
  | { ok: false; message: string } {
  if (value === undefined) return { ok: true };
  if (!Array.isArray(value)) {
    return { ok: false, message: `Daftar ${directionLabel} tidak valid.` };
  }
  if (value.length > MAX_PROJECT_LINEAGES) {
    return {
      ok: false,
      message: `Maksimal ${MAX_PROJECT_LINEAGES} relasi ${directionLabel} untuk satu proyek.`,
    };
  }

  const normalized: NormalizedLineageDraft[] = [];
  const seenProjectIds = new Set<string>();

  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return { ok: false, message: `Item relasi ${directionLabel} tidak valid.` };
    }

    const record = item as Record<string, unknown>;
    const projectId =
      typeof record.projectId === "string" ? record.projectId.trim() : "";
    if (!projectId || projectId.length > 128) {
      return { ok: false, message: `ID ${directionLabel} wajib diisi.` };
    }

    if (projectId === currentProjectId) {
      return {
        ok: false,
        message: "Proyek tidak dapat dikaitkan dengan dirinya sendiri.",
      };
    }

    if (seenProjectIds.has(projectId)) {
      return {
        ok: false,
        message: `Proyek yang sama tidak boleh diduplikasi pada daftar ${directionLabel}.`,
      };
    }

    if (!isValidLineageRelationType(record.relationType)) {
      return { ok: false, message: "Tipe relasi proyek tidak valid." };
    }

    let notes: string | null = null;
    if (record.notes !== undefined && record.notes !== null) {
      if (typeof record.notes !== "string") {
        return { ok: false, message: "Catatan relasi tidak valid." };
      }
      const trimmedNotes = record.notes.trim();
      if (trimmedNotes.length > MAX_LINEAGE_NOTES_LENGTH) {
        return {
          ok: false,
          message: `Catatan relasi maksimal ${MAX_LINEAGE_NOTES_LENGTH} karakter.`,
        };
      }
      notes = trimmedNotes || null;
    }

    seenProjectIds.add(projectId);
    normalized.push({
      projectId,
      relationType: record.relationType,
      notes,
    });
  }

  return { ok: true, value: normalized };
}

export function hasLineageCycle(
  edges: ReadonlyArray<{ sourceProjectId: string; targetProjectId: string }>,
): boolean {
  const adjacency = new Map<string, string[]>();
  const nodes = new Set<string>();

  for (const edge of edges) {
    if (edge.sourceProjectId === edge.targetProjectId) {
      return true;
    }
    nodes.add(edge.sourceProjectId);
    nodes.add(edge.targetProjectId);
    const list = adjacency.get(edge.sourceProjectId) ?? [];
    list.push(edge.targetProjectId);
    adjacency.set(edge.sourceProjectId, list);
  }

  // 0 = unvisited, 1 = visiting (on current DFS stack), 2 = visited
  const state = new Map<string, 0 | 1 | 2>();

  for (const startNode of nodes) {
    if ((state.get(startNode) ?? 0) !== 0) continue;

    const stack: Array<{ node: string; nextIndex: number }> = [
      { node: startNode, nextIndex: 0 },
    ];
    state.set(startNode, 1);

    while (stack.length > 0) {
      const top = stack[stack.length - 1];
      const neighbors = adjacency.get(top.node) ?? [];

      if (top.nextIndex >= neighbors.length) {
        state.set(top.node, 2);
        stack.pop();
        continue;
      }

      const neighbor = neighbors[top.nextIndex];
      top.nextIndex += 1;

      const neighborState = state.get(neighbor) ?? 0;
      if (neighborState === 1) {
        return true;
      }
      if (neighborState === 0) {
        state.set(neighbor, 1);
        stack.push({ node: neighbor, nextIndex: 0 });
      }
    }
  }

  return false;
}

export type LineageGraphValidationInput = {
  projectId: string;
  currentProjectStatus: PublicationStatus;
  requestedIncoming?: NormalizedLineageDraft[];
  requestedOutgoing?: NormalizedLineageDraft[];
  referencedProjects: ReadonlyArray<{
    id: string;
    publicationStatus: PublicationStatus;
  }>;
  existingEdges: ReadonlyArray<{
    sourceProjectId: string;
    targetProjectId: string;
  }>;
};

/**
 * Enforces publication status and acyclic directed graph constraints before
 * persisting moderator lineage updates inside a transaction.
 */
export function validateLineageGraphUpdate({
  projectId,
  currentProjectStatus,
  requestedIncoming,
  requestedOutgoing,
  referencedProjects,
  existingEdges,
}: LineageGraphValidationInput): { ok: true } | { ok: false; message: string } {
  const hasAnyRequested =
    (requestedIncoming?.length ?? 0) > 0 ||
    (requestedOutgoing?.length ?? 0) > 0;

  if (hasAnyRequested && currentProjectStatus !== PublicationStatus.PUBLISHED) {
    return {
      ok: false,
      message:
        "Relasi keterkaitan hanya dapat dibuat untuk proyek yang sudah PUBLISHED.",
    };
  }

  const referencedIds = [
    ...new Set([
      ...(requestedIncoming ?? []).map((item) => item.projectId),
      ...(requestedOutgoing ?? []).map((item) => item.projectId),
    ]),
  ];

  if (referencedIds.length > 0) {
    const referencedById = new Map(
      referencedProjects.map((project) => [project.id, project]),
    );
    if (referencedIds.some((id) => !referencedById.has(id))) {
      return { ok: false, message: "Sebagian proyek terkait tidak ditemukan." };
    }

    if (
      referencedIds.some(
        (id) =>
          referencedById.get(id)?.publicationStatus !==
          PublicationStatus.PUBLISHED,
      )
    ) {
      return {
        ok: false,
        message:
          "Relasi keterkaitan hanya dapat dibuat antara proyek yang sudah PUBLISHED.",
      };
    }
  }

  const retainedEdges = existingEdges.filter((edge) => {
    if (requestedIncoming !== undefined && edge.targetProjectId === projectId) {
      return false;
    }
    if (requestedOutgoing !== undefined && edge.sourceProjectId === projectId) {
      return false;
    }
    return true;
  });

  const proposedEdges = [
    ...retainedEdges,
    ...(requestedIncoming ?? []).map((item) => ({
      sourceProjectId: item.projectId,
      targetProjectId: projectId,
    })),
    ...(requestedOutgoing ?? []).map((item) => ({
      sourceProjectId: projectId,
      targetProjectId: item.projectId,
    })),
  ];

  if (hasLineageCycle(proposedEdges)) {
    return {
      ok: false,
      message: "Relasi ini membentuk siklus keterkaitan proyek.",
    };
  }

  return { ok: true };
}

import "server-only";

import type { Prisma } from "@prisma/client";
import type { ProjectSupervisorOption } from "@/lib/projects/client";

type SupervisorResolution =
  | {
      ok: true;
      data: { supervisors: Array<{ id: string; name: string }> };
    }
  | { ok: false; message: string };

export async function resolveSupervisorFields(
  tx: Prisma.TransactionClient,
  input: { supervisorIds?: string[] },
  options?: { allowInactiveIds?: string[] },
): Promise<SupervisorResolution> {
  const supervisorIds = (input.supervisorIds ?? []).filter(Boolean);
  const uniqueIds = [...new Set(supervisorIds)];

  if (uniqueIds.length === 0) {
    return { ok: true, data: { supervisors: [] } };
  }

  const supervisors = await tx.supervisor.findMany({
    where: { id: { in: uniqueIds } },
    select: { id: true, name: true, isActive: true },
  });

  const foundIds = new Set(supervisors.map((supervisor) => supervisor.id));
  const missingIds = uniqueIds.filter((id) => !foundIds.has(id));
  if (missingIds.length > 0) {
    return {
      ok: false,
      message:
        "Beberapa dosen pembimbing yang dipilih tidak tersedia. Pilih dari daftar yang tersedia.",
    };
  }

  const allowInactiveIds = new Set(options?.allowInactiveIds ?? []);
  const inactiveIds = supervisors
    .filter(
      (supervisor) => !supervisor.isActive && !allowInactiveIds.has(supervisor.id),
    )
    .map((supervisor) => supervisor.id);

  if (inactiveIds.length > 0) {
    return {
      ok: false,
      message:
        "Beberapa dosen pembimbing yang dipilih sudah tidak aktif. Pilih dosen lain dari daftar.",
    };
  }

  return {
    ok: true,
    data: {
      supervisors: supervisors.map((supervisor) => ({
        id: supervisor.id,
        name: supervisor.name,
      })),
    },
  };
}

export function supervisorOptionSelect() {
  return {
    id: true,
    name: true,
    nidn: true,
    email: true,
    isActive: true,
  } satisfies Prisma.SupervisorSelect;
}

export type SupervisorOptionRow = Pick<
  ProjectSupervisorOption,
  "id" | "name" | "nidn" | "email" | "isActive"
>;

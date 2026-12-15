import "server-only";

import type { Prisma } from "@prisma/client";
import type { ProjectSupervisorOption } from "@/lib/projects/client";

type SupervisorResolution =
  | {
      ok: true;
      data: { supervisorId: string | null; supervisorName: string | null };
    }
  | { ok: false; message: string };

export async function resolveSupervisorFields(
  tx: Prisma.TransactionClient,
  input: { supervisorId?: string; supervisorName?: string },
  options?: { allowInactiveId?: string | null },
): Promise<SupervisorResolution> {
  if (input.supervisorId !== undefined) {
    const supervisor = await tx.supervisor.findUnique({
      where: { id: input.supervisorId },
      select: { id: true, name: true, isActive: true },
    });
    if (!supervisor) {
      return {
        ok: false,
        message:
          "Dosen pembimbing yang dipilih tidak tersedia. Pilih dari daftar yang tersedia.",
      };
    }
    if (!supervisor.isActive && supervisor.id !== options?.allowInactiveId) {
      return {
        ok: false,
        message:
          "Dosen pembimbing yang dipilih sudah tidak aktif. Pilih dosen lain dari daftar.",
      };
    }
    return {
      ok: true,
      data: { supervisorId: supervisor.id, supervisorName: supervisor.name },
    };
  }

  if (input.supervisorName !== undefined) {
    return {
      ok: true,
      data: { supervisorId: null, supervisorName: input.supervisorName },
    };
  }

  return {
    ok: true,
    data: { supervisorId: null, supervisorName: null },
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

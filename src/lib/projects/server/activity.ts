import "server-only";

import type {
  Prisma,
  ProjectActivityType,
  PublicationStatus,
} from "@prisma/client";
import type { AdminActor } from "@/lib/auth/server";

export type ProjectActivityActor = Pick<AdminActor, "id" | "name" | "role">;

export const projectActivityListSelection = {
  orderBy: { createdAt: "desc" },
  select: {
    id: true,
    actorName: true,
    actorRole: true,
    activityType: true,
    fromStatus: true,
    toStatus: true,
    note: true,
    changedFields: true,
    createdAt: true,
  },
} satisfies Prisma.ProjectActivityFindManyArgs;

export async function recordProjectActivity(
  tx: Prisma.TransactionClient,
  input: {
    projectId: string;
    actor: ProjectActivityActor;
    activityType: ProjectActivityType;
    fromStatus?: PublicationStatus;
    toStatus?: PublicationStatus;
    note?: string | null;
    changedFields?: Prisma.JsonValue;
  },
) {
  return tx.projectActivity.create({
    data: {
      projectId: input.projectId,
      actorUserId: input.actor.id,
      actorName: input.actor.name,
      actorRole: input.actor.role,
      activityType: input.activityType,
      fromStatus: input.fromStatus ?? null,
      toStatus: input.toStatus ?? null,
      note: input.note ?? null,
      changedFields: input.changedFields ?? [],
    },
  });
}

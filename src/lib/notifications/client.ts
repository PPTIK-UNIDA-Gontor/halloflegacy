import type { ProjectActivityType } from "@prisma/client";
import { parseApiResponse } from "@/lib/api-response";

export type StudentNotification = {
  id: string;
  readAt: string | null;
  createdAt: string;
  projectActivity: {
    activityType: ProjectActivityType;
    note: string | null;
    createdAt: string;
    project: {
      id: string;
      title: string;
    };
  };
};

export type StudentNotificationsResponse = {
  notifications: StudentNotification[];
  unreadCount: number;
};

export async function getStudentNotifications(): Promise<StudentNotificationsResponse> {
  const response = await fetch("/api/notifications", { cache: "no-store" });
  return parseApiResponse<StudentNotificationsResponse>(
    response,
    "Gagal memuat notifikasi.",
  );
}

export async function markStudentNotificationRead(
  notificationId: string,
): Promise<void> {
  const response = await fetch(
    `/api/notifications/${encodeURIComponent(notificationId)}`,
    { method: "PATCH" },
  );
  await parseApiResponse<{ notificationId: string; read: boolean }>(
    response,
    "Gagal memperbarui notifikasi.",
  );
}

import "server-only";

import { prisma } from "@/lib/database/prisma";

export async function getStudentNotifications(userId: string) {
  const [notifications, unreadCount] = await Promise.all([
    prisma.projectNotification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        readAt: true,
        createdAt: true,
        projectActivity: {
          select: {
            activityType: true,
            note: true,
            createdAt: true,
            project: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    }),
    prisma.projectNotification.count({
      where: { userId, readAt: null },
    }),
  ]);

  return { notifications, unreadCount };
}

export async function markStudentNotificationRead(
  userId: string,
  notificationId: string,
) {
  const updated = await prisma.projectNotification.updateMany({
    where: {
      id: notificationId,
      userId,
      readAt: null,
    },
    data: { readAt: new Date() },
  });
  if (updated.count > 0) return true;

  const existing = await prisma.projectNotification.findFirst({
    where: { id: notificationId, userId },
    select: { id: true },
  });
  return existing !== null;
}

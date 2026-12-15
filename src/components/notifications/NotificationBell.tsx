"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, LoaderCircle, RefreshCw } from "lucide-react";
import {
  getStudentNotifications,
  markStudentNotificationRead,
  type StudentNotification,
  type StudentNotificationsResponse,
} from "@/lib/notifications/client";

const ACTIVITY_LABELS: Record<
  StudentNotification["projectActivity"]["activityType"],
  string
> = {
  SUBMITTED: "Pengajuan proyek dibuat",
  REVISION_REQUESTED: "Dosen meminta revisi",
  RESUBMITTED: "Revisi dikirim ulang",
  PUBLISHED: "Proyek diterbitkan",
  ARCHIVED: "Proyek diarsipkan",
  MARKED_UNAVAILABLE: "Proyek ditandai tidak tersedia",
  METADATA_UPDATED: "Metadata proyek diperbarui",
  ACHIEVEMENT_SUBMITTED: "Penghargaan diajukan",
  ACHIEVEMENT_UPDATED: "Penghargaan diperbarui",
  ACHIEVEMENT_VERIFIED: "Penghargaan terverifikasi dosen",
  ACHIEVEMENT_REVISION_REQUESTED: "Dosen meminta revisi penghargaan",
  ACHIEVEMENT_REJECTED: "Penghargaan ditolak dosen",
  ACHIEVEMENT_REMOVED: "Penghargaan dihapus",
  PUBLISHED_REVISION_SUBMITTED: "Perubahan proyek diajukan",
  PUBLISHED_REVISION_APPLIED: "Perubahan proyek diterapkan dosen",
  PUBLISHED_REVISION_CHANGES_REQUESTED: "Dosen meminta revisi perubahan proyek",
  PUBLISHED_REVISION_REJECTED: "Perubahan proyek ditolak dosen",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

function formatUnreadCount(count: number) {
  return count > 99 ? "99+" : String(count);
}

export default function NotificationBell({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [data, setData] = useState<StudentNotificationsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getStudentNotifications()
      .then((response) => {
        if (!cancelled) {
          setData(response);
          setErrorMessage(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "Gagal memuat notifikasi.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function refreshNotifications() {
    setRefreshing(true);
    setErrorMessage(null);
    try {
      setData(await getStudentNotifications());
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memuat notifikasi.",
      );
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }

  async function openNotification(notification: StudentNotification) {
    if (!notification.readAt) {
      setMarkingId(notification.id);
      setErrorMessage(null);
      try {
        await markStudentNotificationRead(notification.id);
        setData((current) =>
          current
            ? {
                ...current,
                unreadCount: Math.max(0, current.unreadCount - 1),
                notifications: current.notifications.map((item) =>
                  item.id === notification.id
                    ? { ...item, readAt: new Date().toISOString() }
                    : item,
                ),
              }
            : current,
        );
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal memperbarui notifikasi.",
        );
        return;
      } finally {
        setMarkingId(null);
      }
    }

    setIsOpen(false);
    onNavigate?.();
    router.push(`/proyek-saya#project-${notification.projectActivity.project.id}`);
  }

  const unreadCount = data?.unreadCount ?? 0;

  return (
    <div className="relative">
      <button
        aria-controls="student-notifications"
        aria-expanded={isOpen}
        aria-label={
          unreadCount
            ? `Notifikasi, ${unreadCount} belum dibaca`
            : "Notifikasi"
        }
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-neutral-300 transition-colors hover:border-emerald-300/50 hover:text-emerald-100"
        onClick={() => {
          const opening = !isOpen;
          setIsOpen(opening);
          if (opening) void refreshNotifications();
        }}
        type="button"
      >
        <Bell aria-hidden="true" className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-[#ee6436] px-1 text-[9px] font-bold text-white">
            {formatUnreadCount(unreadCount)}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          aria-label="Notifikasi proyek"
          className="absolute right-0 top-full z-[70] mt-3 w-80 max-w-[calc(100vw-2rem)] overflow-hidden border border-white/15 bg-[#111] shadow-2xl"
          id="student-notifications"
        >
          <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div>
              <h2 className="text-[10px] font-semibold tracking-[0.14em] text-[#f2eeda]">
                NOTIFIKASI
              </h2>
              <p className="mt-1 text-[10px] text-[#8c8a7f]">
                {unreadCount} belum dibaca
              </p>
            </div>
            <button
              aria-label="Muat ulang notifikasi"
              className="inline-flex h-8 w-8 items-center justify-center text-[#aaa79b] hover:text-white disabled:opacity-50"
              disabled={refreshing}
              onClick={() => void refreshNotifications()}
              type="button"
            >
              <RefreshCw
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
            </button>
          </header>

          {errorMessage && (
            <p
              className="border-b border-red-400/20 bg-red-400/8 px-4 py-3 text-xs normal-case text-red-200"
              role="alert"
            >
              {errorMessage}
            </p>
          )}

          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex min-h-24 items-center justify-center text-xs text-[#aaa79b]">
                <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                MEMUAT...
              </div>
            ) : data?.notifications.length ? (
              <ul className="divide-y divide-white/8">
                {data.notifications.map((notification) => (
                  <li key={notification.id}>
                    <button
                      className={`w-full px-4 py-3 text-left transition-colors hover:bg-white/5 disabled:opacity-60 ${
                        notification.readAt ? "" : "bg-emerald-300/5"
                      }`}
                      disabled={markingId === notification.id}
                      onClick={() => void openNotification(notification)}
                      type="button"
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="text-xs font-medium normal-case text-[#e2dece]">
                          {ACTIVITY_LABELS[
                            notification.projectActivity.activityType
                          ]}
                        </span>
                        {!notification.readAt && (
                          <span
                            aria-label="Belum dibaca"
                            className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-300"
                          />
                        )}
                      </span>
                      <span className="mt-1 block truncate text-xs normal-case text-[#aaa79b]">
                        {notification.projectActivity.project.title}
                      </span>
                      {notification.projectActivity.note && (
                        <span className="mt-1 block line-clamp-2 text-[10px] normal-case text-[#8c8a7f]">
                          {notification.projectActivity.note}
                        </span>
                      )}
                      <span className="mt-2 block text-[9px] normal-case text-[#77756d]">
                        {formatDate(notification.createdAt)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : data ? (
              <p className="px-4 py-8 text-center text-xs normal-case text-[#8c8a7f]">
                Belum ada notifikasi proyek.
              </p>
            ) : null}
          </div>
        </section>
      )}
    </div>
  );
}

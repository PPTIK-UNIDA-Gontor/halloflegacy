"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { UserRole } from "@prisma/client";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  Users,
} from "lucide-react";
import type { AdminUserDto } from "@/lib/admin/users/validation";
import UserFormModal from "./UserFormModal";

type AdminUserConsoleProps = {
  currentUserId: string;
  currentUserName: string;
};

type RoleFilter = "ALL" | UserRole;

type UsersApiResponse = {
  users: AdminUserDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  stats: {
    totalUsers: number;
    roleCounts: Record<UserRole, number>;
  };
  message?: string;
};

const ROLE_FILTERS: Array<{ key: RoleFilter; label: string }> = [
  { key: "ALL", label: "SEMUA" },
  { key: UserRole.STUDENT, label: "STUDENT" },
  { key: UserRole.LECTURER, label: "LECTURER" },
  { key: UserRole.MODERATOR, label: "MODERATOR" },
  { key: UserRole.ADMIN, label: "ADMIN" },
];

const ROLE_BADGE_CLASS: Record<UserRole, string> = {
  ADMIN: "border-[#ee6436]/50 bg-[#ee6436]/15 text-[#ff8b64]",
  MODERATOR: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  LECTURER: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  STUDENT: "border-[#f2eeda]/20 bg-[#f2eeda]/8 text-[#f2eeda]",
};

export default function AdminUserConsole({
  currentUserId,
  currentUserName,
}: AdminUserConsoleProps) {
  const [zoneTime, setZoneTime] = useState("WIB __ --:--");
  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [stats, setStats] = useState<{
    totalUsers: number;
    roleCounts: Record<UserRole, number>;
  }>({
    totalUsers: 0,
    roleCounts: {
      ADMIN: 0,
      MODERATOR: 0,
      LECTURER: 0,
      STUDENT: 0,
    },
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalFiltered, setTotalFiltered] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");

  const [loading, setLoading] = useState(true);
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);
  const [deletingUser, setDeletingUser] = useState<AdminUserDto | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingUser, setEditingUser] = useState<AdminUserDto | null>(null);

  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  useEffect(() => {
    const updateTime = () => {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(new Date());
      const hour = Number(parts.find((part) => part.type === "hour")?.value);
      const minute =
        parts.find((part) => part.type === "minute")?.value ?? "00";
      setZoneTime(`WIB __ ${String(hour).padStart(2, "0")}:${minute}`);
    };

    updateTime();
    const interval = window.setInterval(updateTime, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadUsersFromServer = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "12",
      role: roleFilter,
    });
    if (debouncedQuery) {
      params.set("q", debouncedQuery);
    }

    const response = await fetch(`/api/admin/users?${params.toString()}`, {
      cache: "no-store",
    });
    const data = (await response.json()) as UsersApiResponse;
    return { ok: response.ok, data };
  }, [page, roleFilter, debouncedQuery]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setBannerError(null);

    try {
      const { ok, data } = await loadUsersFromServer();
      if (!ok) {
        setBannerError(data.message ?? "Gagal memuat daftar pengguna.");
        return;
      }

      setUsers(data.users);
      setTotalPages(data.pagination.totalPages);
      setTotalFiltered(data.pagination.total);
      setStats(data.stats);
    } catch {
      setBannerError("Gagal terhubung ke server untuk memuat pengguna.");
    } finally {
      setLoading(false);
    }
  }, [loadUsersFromServer]);

  useEffect(() => {
    let cancelled = false;

    void loadUsersFromServer()
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) {
          setBannerError(data.message ?? "Gagal memuat daftar pengguna.");
          return;
        }
        setBannerError(null);
        setUsers(data.users);
        setTotalPages(data.pagination.totalPages);
        setTotalFiltered(data.pagination.total);
        setStats(data.stats);
      })
      .catch(() => {
        if (!cancelled) {
          setBannerError("Gagal terhubung ke server untuk memuat pengguna.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [loadUsersFromServer]);

  async function handleQuickRoleChange(user: AdminUserDto, newRole: UserRole) {
    if (user.role === newRole) return;
    setBannerError(null);
    setBannerSuccess(null);
    setUpdatingRoleId(user.id);

    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      const data = (await response.json()) as {
        message?: string;
        user?: AdminUserDto;
      };

      if (!response.ok) {
        setBannerError(data.message ?? "Gagal mengubah role pengguna.");
        return;
      }

      setBannerSuccess(
        `Role ${user.name} berhasil diubah menjadi ${newRole}.`,
      );
      await fetchUsers();
    } catch {
      setBannerError("Terjadi kendala saat memperbarui role.");
    } finally {
      setUpdatingRoleId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingUser) return;
    setDeletingBusy(true);
    setBannerError(null);
    setBannerSuccess(null);

    try {
      const response = await fetch(`/api/admin/users/${deletingUser.id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        setBannerError(data.message ?? "Gagal menghapus akun pengguna.");
        return;
      }

      setBannerSuccess(`Akun ${deletingUser.email} berhasil dihapus.`);
      setDeletingUser(null);
      await fetchUsers();
    } catch {
      setBannerError("Terjadi kendala saat menghapus pengguna.");
    } finally {
      setDeletingBusy(false);
    }
  }

  const statCards = [
    ["Total Akun", String(stats.totalUsers)],
    ["Mahasiswa & Alumni", String(stats.roleCounts.STUDENT)],
    ["Dosen Pembimbing", String(stats.roleCounts.LECTURER)],
    [
      "Admin & Moderator",
      String(stats.roleCounts.ADMIN + stats.roleCounts.MODERATOR),
    ],
  ] as const;

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#141414] text-[12px] uppercase text-[#f2eeda] font-[Geist_Mono,monospace] [&_a]:text-inherit [&_a]:no-underline">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.055)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
      />

      {/* Chamfered Hero Header */}
      <section className="mx-auto w-full max-w-[2000px] p-4 pt-24 sm:pt-28 max-[600px]:p-3 max-[600px]:pt-22">
        <div className="relative overflow-hidden bg-[#262626] [clip-path:polygon(4rem_0,calc(100%_-_4rem)_0,100%_4rem,100%_calc(100%_-_4rem),calc(100%_-_4rem)_100%,4rem_100%,0_calc(100%_-_4rem),0_4rem)] max-[1000px]:[clip-path:none] max-[600px]:rounded-lg">
          <Image
            alt="Latar arsitektur panel admin Hall of Legacy"
            className="absolute animate-[home-hero-arrive_1.8s_cubic-bezier(0.2,0.7,0.2,1)_both] object-cover opacity-20 motion-reduce:animate-none"
            fill
            priority
            sizes="100vw"
            src="/hero.jpg"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-1 animate-[home-scan_30s_linear_infinite] [background:repeating-linear-gradient(to_bottom,rgba(242,238,218,0.07)_0,rgba(242,238,218,0.07)_1px,transparent_1px,transparent_9px)] max-[1000px]:hidden motion-reduce:animate-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-1 bg-[linear-gradient(125deg,rgba(14,14,14,0.92)_0%,rgba(20,20,20,0.84)_55%,rgba(14,14,14,0.94)_100%)]"
          />

          <div className="relative z-2 flex flex-col gap-8 px-[clamp(1.25rem,5vw,5rem)] py-[clamp(2.25rem,4vw,4rem)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded border border-[#f2eeda]/20 bg-[#f2eeda]/6 px-4 py-[0.6rem] backdrop-blur-md">
                  {zoneTime}
                </span>
                <span className="rounded border border-[#f2eeda]/15 bg-[#141414]/70 px-4 py-[0.6rem] text-[#8c8a7f]">
                  ADMIN CONSOLE // USER REGISTRY
                </span>
              </div>
              <span className="inline-flex items-center gap-2 rounded border border-[#ee6436]/40 bg-[#ee6436]/12 px-4 py-[0.6rem] text-[#ff8b64]">
                <Shield className="h-3.5 w-3.5" />
                ADMIN AKTIF: {currentUserName}
              </span>
            </div>

            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="space-y-4">
                <h1 className="animate-[home-rise-in_900ms_150ms_both] text-[clamp(3.2rem,6.8vw,6.2rem)] font-medium uppercase leading-[0.9] tracking-[-0.02em] font-[SCHABO,sans-serif] motion-reduce:animate-none">
                  Manajemen User
                </h1>
                <p className="max-w-2xl text-[clamp(0.98rem,1.1vw,1.2rem)] leading-[1.3] normal-case text-[#d8d4c2] font-[Host_Grotesk,sans-serif]">
                  Buat akun dosen pembimbing, moderator, mahasiswa,
                  maupun admin tambahan. Kelola peran akses, metadata akademik,
                  dan reset kata sandi dari satu ruang kendali.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/admin/academic-terms"
                  className="inline-flex min-h-13 items-center gap-2 border border-[#f2eeda]/20 bg-[#141414]/80 px-5 text-[11px] font-semibold tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ee6436]"
                >
                  <CalendarDays aria-hidden="true" className="h-4 w-4" />
                  TERM AKADEMIK
                </Link>
                <Link
                  href="/admin/supervisors"
                  className="inline-flex min-h-13 items-center gap-2 border border-[#f2eeda]/20 bg-[#141414]/80 px-5 text-[11px] font-semibold tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ee6436]"
                >
                  <GraduationCap aria-hidden="true" className="h-4 w-4" />
                  SUPERVISOR
                </Link>
                <Link
                  href="/admin/angkas"
                  className="inline-flex min-h-13 items-center gap-2 border border-[#f2eeda]/20 bg-[#141414]/80 px-5 text-[11px] font-semibold tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ee6436]"
                >
                  <Users aria-hidden="true" className="h-4 w-4" />
                  ANGKATAN
                </Link>
                <button
                  type="button"
                  onClick={() => void fetchUsers()}
                  disabled={loading}
                  className="inline-flex min-h-13 cursor-pointer items-center gap-2 rounded-lg border border-[#f2eeda]/20 bg-[#141414]/80 px-5 text-[11px] font-semibold tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#f2eeda] disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                  />
                  MUAT ULANG
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModalMode("create");
                    setEditingUser(null);
                    setModalOpen(true);
                  }}
                  className="relative inline-flex min-h-13 cursor-pointer items-center gap-2.5 border border-[#262626] bg-[#1a1a1a] px-7 text-[11px] font-semibold tracking-[0.14em] text-[#f2eeda] transition-colors hover:border-[#8c8a7f] hover:bg-[#242424]"
                >
                  
                  <Plus className="h-4 w-4 text-[#ee6436]" />
                  TAMBAH AKUN BARU
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stat Cards & Directory */}
      <section className="mx-auto w-full max-w-[2000px] px-4 pb-20 pt-6 max-[600px]:px-3">
        <div className="mb-8 grid grid-cols-4 gap-6 max-[1000px]:grid-cols-2 max-[600px]:grid-cols-1 max-[600px]:gap-3">
          {statCards.map(([label, value]) => (
            <div
              key={label}
              className="flex min-h-34 flex-col justify-between rounded-lg border border-[#f2eeda]/15 bg-[#262626] p-6 max-[600px]:min-h-28"
            >
              <p className="relative pl-4 text-[#8c8a7f] before:absolute before:left-0 before:top-1/2 before:h-[0.45rem] before:w-[0.45rem] before:-translate-y-1/2 before:rounded-full before:bg-[#ee6436] before:content-['']">
                {label}
              </p>
              <h2 className="text-[clamp(2.8rem,4.5vw,4.5rem)] font-medium uppercase pt-4 leading-[0.88] font-[SCHABO,sans-serif]">
                {value}
              </h2>
            </div>
          ))}
        </div>

        {/* Feedback Banners */}
        {bannerError && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs normal-case text-red-300 font-[Host_Grotesk,sans-serif]"
          >
            {bannerError}
          </div>
        )}
        {bannerSuccess && (
          <div
            role="status"
            className="mb-6 flex items-center gap-2.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs normal-case text-emerald-300 font-[Host_Grotesk,sans-serif]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{bannerSuccess}</span>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-[#f2eeda]/15 bg-[#1b1b1b] p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c8a7f]" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama, email, NIM/NIDN, atau GitHub..."
              aria-label="Cari pengguna"
              className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#141414] py-2.5 pl-10 pr-4 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] focus:border-[#ee6436] focus:outline-none"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter role pengguna"
          >
            {ROLE_FILTERS.map((item) => {
              const active = roleFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setRoleFilter(item.key);
                    setPage(1);
                  }}
                  className={`cursor-pointer rounded-lg border px-3.5 py-2 text-[11px] font-semibold tracking-widest transition-colors ${
                    active
                      ? "border-[#f2eeda] bg-[#f2eeda] text-[#141414]"
                      : "border-[#f2eeda]/15 bg-[#141414] text-[#8c8a7f] hover:border-[#f2eeda]/40 hover:text-[#f2eeda]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* User Table */}
        <div className="overflow-hidden rounded-xl border border-[#f2eeda]/15 bg-[#181818]">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-20 text-[#8c8a7f]">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#f2eeda]/20 border-t-[#ee6436]" />
              <p className="tracking-[0.14em]">MEMUAT DIREKTORI PENGGUNA...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <p className="text-2xl uppercase font-[SCHABO,sans-serif] text-[#f2eeda]">
                Belum Ada Pengguna Ditemukan
              </p>
              <p className="mt-2 normal-case text-sm text-[#8c8a7f] font-[Host_Grotesk,sans-serif]">
                Ubah kata kunci pencarian atau filter role, atau tambahkan akun
                baru.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-220 border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#f2eeda]/12 bg-[#141414] text-[10px] tracking-[0.14em] text-[#8c8a7f]">
                    <th className="px-5 py-4 font-semibold">IDENTITAS</th>
                    <th className="px-5 py-4 font-semibold">
                      NIM / NIDN & ANGKATAN
                    </th>
                    <th className="px-5 py-4 font-semibold">ROLE AKSES</th>
                    <th className="px-5 py-4 font-semibold">VERIFIKASI</th>
                    <th className="px-5 py-4 text-right font-semibold">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2eeda]/10">
                  {users.map((user) => {
                    const isSelf = user.id === currentUserId;
                    const isUpdating = updatingRoleId === user.id;

                    return (
                      <tr
                        key={user.id}
                        className="transition-colors hover:bg-[#222222]/60"
                      >
                        <td className="px-5 py-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="normal-case text-sm font-semibold text-[#f2eeda] font-[Host_Grotesk,sans-serif]">
                                {user.name}
                              </span>
                              {isSelf && (
                                <span className="rounded border border-[#ee6436]/40 bg-[#ee6436]/15 px-2 py-0.5 text-[9px] tracking-[0.12em] text-[#ff8b64]">
                                  ANDA
                                </span>
                              )}
                            </div>
                            <p className="normal-case text-xs text-[#8c8a7f]">
                              {user.email}
                            </p>
                            {user.githubUsername && (
                              <p className="normal-case text-[11px] text-[#8c8a7f]/80">
                                @{user.githubUsername}
                              </p>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-xs">
                          <div className="space-y-1">
                            <p className="text-[#f2eeda]">
                              {user.nimOrNidn ?? "—"}
                            </p>
                            <p className="text-[11px] text-[#8c8a7f]">
                              {user.angkatan
                                ? `Angkatan ${user.angkatan}${
                                    user.graduationYear
                                      ? ` · Lulus ${user.graduationYear}`
                                      : ""
                                  }`
                                : "Non-Angkatan"}
                            </p>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`inline-flex rounded border px-2.5 py-1 text-[10px] font-semibold tracking-widest ${ROLE_BADGE_CLASS[user.role]}`}
                            >
                              {user.role}
                            </span>
                            <select
                              aria-label={`Ubah role untuk ${user.name}`}
                              value={user.role}
                              disabled={isSelf || isUpdating}
                              onChange={(e) =>
                                void handleQuickRoleChange(
                                  user,
                                  e.target.value as UserRole,
                                )
                              }
                              className="cursor-pointer rounded border border-[#f2eeda]/15 bg-[#141414] px-2.5 py-1.5 text-[11px] text-[#f2eeda] focus:border-[#ee6436] focus:outline-none disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              <option value={UserRole.STUDENT}>STUDENT</option>
                              <option value={UserRole.LECTURER}>
                                LECTURER
                              </option>
                              <option value={UserRole.MODERATOR}>
                                MODERATOR
                              </option>
                              <option value={UserRole.ADMIN}>ADMIN</option>
                            </select>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[10px] tracking-widest ${
                              user.emailVerified
                                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                                : "border-neutral-600/50 bg-neutral-800 text-neutral-400"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                user.emailVerified
                                  ? "bg-emerald-400"
                                  : "bg-neutral-500"
                              }`}
                            />
                            {user.emailVerified ? "TERVERIFIKASI" : "BELUM"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setModalMode("edit");
                                setEditingUser(user);
                                setModalOpen(true);
                              }}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#f2eeda]/15 bg-[#141414] px-3 py-1.5 text-[11px] text-[#f2eeda] transition-colors hover:border-[#f2eeda] hover:bg-[#f2eeda] hover:text-[#141414]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              EDIT
                            </button>
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => setDeletingUser(user)}
                              aria-label={`Hapus ${user.name}`}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-[11px] text-red-400 transition-colors hover:bg-red-500 hover:text-black disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              HAPUS
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-[#f2eeda]/12 bg-[#141414] px-5 py-4 text-[11px] text-[#8c8a7f] sm:flex-row">
            <p>
              MENAMPILKAN {users.length} DARI {totalFiltered} PENGGUNA (HALAMAN{" "}
              {page} / {totalPages})
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#f2eeda]/15 px-3 py-1.5 text-[#f2eeda] transition-colors hover:border-[#f2eeda] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                SEBELUMNYA
              </button>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#f2eeda]/15 px-3 py-1.5 text-[#f2eeda] transition-colors hover:border-[#f2eeda] disabled:cursor-not-allowed disabled:opacity-40"
              >
                BERIKUTNYA
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <UserFormModal
          key={`${modalMode}-${editingUser?.id ?? "new"}`}
          mode={modalMode}
          user={editingUser}
          currentUserId={currentUserId}
          onClose={() => setModalOpen(false)}
          onSaved={(message) => {
            setBannerSuccess(message);
            void fetchUsers();
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-user-title"
          onClick={(event) => {
            if (event.target === event.currentTarget && !deletingBusy) {
              setDeletingUser(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-xl border border-red-500/35 bg-[#141414] p-6 text-[#f2eeda] shadow-2xl">
            <p className="relative pl-4 text-[11px] tracking-[0.14em] text-red-400 before:absolute before:left-0 before:top-1/2 before:h-[0.45rem] before:w-[0.45rem] before:-translate-y-1/2 before:rounded-full before:bg-red-500 before:content-['']">
              KONFIRMASI HAPUS
            </p>
            <h2
              id="delete-user-title"
              className="mt-2 text-3xl font-medium uppercase leading-none font-[SCHABO,sans-serif]"
            >
              Hapus Akun Ini?
            </h2>
            <p className="mt-3 normal-case text-sm leading-relaxed text-[#d8d4c2] font-[Host_Grotesk,sans-serif]">
              Akun{" "}
              <span className="font-semibold text-[#f2eeda]">
                {deletingUser.name}
              </span>{" "}
              ({deletingUser.email}) beserta sesi aktifnya akan dihapus permanen
              dari database.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => setDeletingUser(null)}
                className="cursor-pointer rounded-lg border border-[#f2eeda]/20 px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-[#8c8a7f] hover:border-[#f2eeda] hover:text-[#f2eeda]"
              >
                BATAL
              </button>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => void handleConfirmDelete()}
                className="cursor-pointer rounded-lg border border-red-500 bg-red-500 px-5 py-2.5 text-[11px] font-bold tracking-[0.12em] text-black transition-colors hover:bg-red-400 disabled:opacity-50"
              >
                {deletingBusy ? "MENGHAPUS..." : "YA, HAPUS PERMANEN"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

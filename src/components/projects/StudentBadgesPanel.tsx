"use client";

import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Ban,
  Check,
  Copy,
  LoaderCircle,
  Lock,
  Plus,
  RefreshCw,
} from "lucide-react";
import type { BadgeAuditAction, BadgeMode, BadgeTheme, BadgeType } from "@prisma/client";
import { CompactCardsSkeleton } from "@/components/skeletons";
import {
  createStudentBadge,
  getStudentBadges,
  updateStudentBadge,
  type EligibleBadgeProject,
  type StudentBadgeItem,
} from "@/lib/badges/client";
import {
  BADGE_MODES,
  BADGE_MODE_LABELS,
  BADGE_THEMES,
  BADGE_THEME_LABELS,
  BADGE_TYPES,
  BADGE_TYPE_LABELS,
} from "@/lib/badges/git-badge";

const fieldClassName =
  "mt-1.5 w-full rounded-md border border-[#f2eeda]/15 bg-[#111111] px-3.5 py-2.5 text-sm normal-case text-[#f2eeda] outline-none transition-colors focus:border-[#ee6436]";

const AUDIT_LABELS: Record<BadgeAuditAction, string> = {
  CREATED: "Dibuat",
  REGENERATED: "Token diperbarui",
  SNAPSHOT_LOCKED: "Snapshot dikunci",
  REVOKED: "Dicabut",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export function StudentBadgesPanel() {
  const [badges, setBadges] = useState<StudentBadgeItem[]>([]);
  const [eligibleProjects, setEligibleProjects] = useState<
    EligibleBadgeProject[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyBadgeId, setBusyBadgeId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [projectId, setProjectId] = useState("");
  const [badgeType, setBadgeType] = useState<BadgeType>("MEMBERSHIP");
  const [mode, setMode] = useState<BadgeMode>("DYNAMIC");
  const [theme, setTheme] = useState<BadgeTheme>("DARK_GOLD");

  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );

  const loadBadges = useCallback(async () => {
    try {
      const result = await getStudentBadges();
      setBadges(result.badges);
      setEligibleProjects(result.eligibleProjects);
      setProjectId((current) =>
        current || result.eligibleProjects[0]?.id || "",
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memuat GitBadge.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void getStudentBadges()
      .then((result) => {
        if (!cancelled) {
          setBadges(result.badges);
          setEligibleProjects(result.eligibleProjects);
          setProjectId((current) =>
            current || result.eligibleProjects[0]?.id || "",
          );
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "Gagal memuat GitBadge.",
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

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!projectId) return;

    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await createStudentBadge({ projectId, badgeType, mode, theme });
      setSuccessMessage("GitBadge berhasil dibuat dan siap disematkan.");
      await loadBadges();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal membuat GitBadge.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleBadgeAction(
    badgeId: string,
    action: "REGENERATE_TOKEN" | "LOCK_SNAPSHOT" | "REVOKE",
  ) {
    setBusyBadgeId(badgeId);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await updateStudentBadge(badgeId, action);
      setSuccessMessage(
        action === "REVOKE"
          ? "GitBadge berhasil dicabut."
          : action === "REGENERATE_TOKEN"
            ? "Token publik GitBadge berhasil diperbarui."
            : "Data badge berhasil dikunci ke mode Snapshot.",
      );
      await loadBadges();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memperbarui GitBadge.",
      );
    } finally {
      setBusyBadgeId(null);
    }
  }

  async function handleCopyMarkdown(badge: StudentBadgeItem) {
    const svgUrl = `${origin}/api/badges/${encodeURIComponent(badge.publicToken)}`;
    const projectUrl = `${origin}/hall-of-legacy/${encodeURIComponent(badge.project.slug)}`;
    const markdown = `[![Hall of Legacy](${svgUrl})](${projectUrl})`;

    try {
      await navigator.clipboard.writeText(markdown);
      setCopiedId(badge.id);
      setTimeout(() => {
        setCopiedId((current) => (current === badge.id ? null : current));
      }, 2000);
    } catch {
      setErrorMessage("Gagal menyalin cuplikan Markdown ke clipboard.");
    }
  }

  return (
    <section
      aria-label="GitBadge untuk README GitHub"
      className="mt-12 border border-[#f2eeda]/12 bg-[#1a1a1a] p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#ee6436]">
            <BadgeCheck aria-hidden="true" className="h-3.5 w-3.5" />
            GITHUB & CV EMBED // GITBADGE
          </div>
          <h2 className="mt-2 font-[SCHABO,sans-serif] text-3xl uppercase sm:text-4xl">
            Lencana GitBadge
          </h2>
          <p className="mt-2 max-w-2xl text-xs normal-case leading-5 text-[#8c8a7f]">
            Buat token lencana SVG terverifikasi untuk karya yang sudah{" "}
            <span className="text-[#f2eeda]">PUBLISHED</span>, lalu sematkan ke
            README GitHub atau portofolio Anda.
          </p>
        </div>
        <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
          {badges.length} LENCANA
        </span>
      </div>

      {eligibleProjects.length > 0 ? (
        <form
          className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4"
          onSubmit={handleCreate}
        >
          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            PROYEK TERBIT *
            <select
              className={fieldClassName}
              disabled={submitting || loading}
              onChange={(event) => setProjectId(event.target.value)}
              required
              value={projectId}
            >
              {eligibleProjects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title} ({project.angkatan})
                </option>
              ))}
            </select>
          </label>

          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            JENIS LENCANA *
            <select
              className={fieldClassName}
              disabled={submitting || loading}
              onChange={(event) =>
                setBadgeType(event.target.value as BadgeType)
              }
              value={badgeType}
            >
              {BADGE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {BADGE_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
          </label>

          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            MODE DATA *
            <select
              className={fieldClassName}
              disabled={submitting || loading}
              onChange={(event) => setMode(event.target.value as BadgeMode)}
              value={mode}
            >
              {BADGE_MODES.map((item) => (
                <option key={item} value={item}>
                  {BADGE_MODE_LABELS[item]}
                </option>
              ))}
            </select>
          </label>

          <label className="text-[10px] tracking-widest text-[#c8c4b5]">
            TEMA VISUAL *
            <select
              className={fieldClassName}
              disabled={submitting || loading}
              onChange={(event) => setTheme(event.target.value as BadgeTheme)}
              value={theme}
            >
              {BADGE_THEMES.map((item) => (
                <option key={item} value={item}>
                  {BADGE_THEME_LABELS[item]}
                </option>
              ))}
            </select>
          </label>

          <div className="flex justify-end md:col-span-2 lg:col-span-4">
            <button
              className="inline-flex min-h-10 items-center gap-2 bg-[#ee6436] px-5 text-[10px] font-semibold tracking-[0.14em] text-[#141414] hover:bg-[#ff7f54] disabled:opacity-50"
              disabled={submitting || loading || !projectId}
              type="submit"
            >
              {submitting ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="h-3.5 w-3.5 animate-spin"
                />
              ) : (
                <Plus aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              BUAT GITBADGE
            </button>
          </div>
        </form>
      ) : !loading ? (
        <p className="mt-5 border border-white/10 bg-[#141414] p-4 text-xs normal-case text-[#8c8a7f]">
          Anda belum memiliki proyek berstatus{" "}
          <span className="text-[#f2eeda]">PUBLISHED</span>. Lencana GitBadge
          hanya dapat dibuat setelah proyek diverifikasi dan diterbitkan dosen.
        </p>
      ) : null}

      {(errorMessage || successMessage) && (
        <div className="mt-5">
          {errorMessage && (
            <p
              className="border border-red-400/30 bg-red-400/8 p-3 text-xs normal-case text-red-200"
              role="alert"
            >
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p
              className="border border-emerald-400/30 bg-emerald-400/10 p-3 text-xs normal-case text-emerald-200"
              role="status"
            >
              {successMessage}
            </p>
          )}
        </div>
      )}

      <div className="mt-6 border-t border-white/10 pt-6">
        {loading ? (
          <CompactCardsSkeleton
            count={2}
            columns={2}
            label="Memuat daftar GitBadge..."
          />
        ) : badges.length === 0 ? (
          <p className="text-xs normal-case text-[#77756d]">
            Belum ada lencana GitBadge yang dibuat.
          </p>
        ) : (
          <ul className="grid gap-4 lg:grid-cols-2">
            {badges.map((badge) => {
              const svgPath = `/api/badges/${encodeURIComponent(badge.publicToken)}`;
              const markdownSnippet = `[![Hall of Legacy](${origin}${svgPath})](${origin}/hall-of-legacy/${encodeURIComponent(badge.project.slug)})`;
              const isRevoked = badge.status === "REVOKED";
              const isBusy = busyBadgeId === badge.id;

              return (
                <li
                  className="flex flex-col justify-between gap-4 border border-white/12 bg-[#141414] p-5"
                  key={badge.id}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-[9px] tracking-[0.12em]">
                        <span
                          className={`border px-2.5 py-0.5 ${
                            isRevoked
                              ? "border-red-400/35 bg-red-400/10 text-red-200"
                              : "border-emerald-400/35 bg-emerald-400/10 text-emerald-200"
                          }`}
                        >
                          {badge.status}
                        </span>
                        <span className="border border-white/15 px-2.5 py-0.5 text-[#c8c4b5]">
                          {badge.mode}
                        </span>
                        <span className="border border-white/15 px-2.5 py-0.5 text-[#c8c4b5]">
                          {BADGE_THEME_LABELS[badge.theme]}
                        </span>
                      </div>
                      <span className="text-[10px] normal-case text-[#77756d]">
                        {formatDate(badge.createdAt)}
                      </span>
                    </div>

                    <h3 className="mt-3 text-sm font-semibold normal-case text-[#f2eeda]">
                      {BADGE_TYPE_LABELS[badge.badgeType]}
                    </h3>
                    <Link
                      className="mt-0.5 inline-block text-xs normal-case text-[#e2a66f] hover:underline"
                      href={`/hall-of-legacy/${encodeURIComponent(badge.project.slug)}`}
                    >
                      {badge.project.title}
                    </Link>

                    <div className="mt-4 flex items-center justify-between gap-3 border border-white/10 bg-[#1a1a1a] p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt={`${BADGE_TYPE_LABELS[badge.badgeType]} — ${badge.project.title}`}
                        className="h-7 w-auto"
                        src={svgPath}
                      />
                    </div>

                    {!isRevoked && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[9px] tracking-[0.12em] text-[#8c8a7f]">
                            MARKDOWN README
                          </span>
                          <button
                            className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-amber-300 hover:text-amber-200"
                            onClick={() => void handleCopyMarkdown(badge)}
                            type="button"
                          >
                            {copiedId === badge.id ? (
                              <>
                                <Check aria-hidden="true" className="h-3 w-3" />
                                TERSALIN
                              </>
                            ) : (
                              <>
                                <Copy aria-hidden="true" className="h-3 w-3" />
                                SALIN
                              </>
                            )}
                          </button>
                        </div>
                        <code className="mt-1.5 block overflow-x-auto border border-white/10 bg-[#0d0d0d] px-3 py-2 text-[11px] normal-case text-[#c8c4b5]">
                          {markdownSnippet}
                        </code>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 border-t border-white/10 pt-3">
                    {!isRevoked && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          className="inline-flex items-center gap-1.5 border border-white/15 bg-[#1b1b1b] px-3 py-1.5 text-[10px] tracking-[0.1em] text-[#ddd8c2] hover:border-white/35 disabled:opacity-50"
                          disabled={isBusy}
                          onClick={() =>
                            void handleBadgeAction(badge.id, "REGENERATE_TOKEN")
                          }
                          type="button"
                        >
                          <RefreshCw aria-hidden="true" className="h-3 w-3" />
                          REGENERASI TOKEN
                        </button>

                        {badge.mode === "DYNAMIC" && (
                          <button
                            className="inline-flex items-center gap-1.5 border border-amber-300/35 bg-amber-300/10 px-3 py-1.5 text-[10px] tracking-[0.1em] text-amber-200 hover:bg-amber-300/20 disabled:opacity-50"
                            disabled={isBusy}
                            onClick={() =>
                              void handleBadgeAction(badge.id, "LOCK_SNAPSHOT")
                            }
                            type="button"
                          >
                            <Lock aria-hidden="true" className="h-3 w-3" />
                            KUNCI SNAPSHOT
                          </button>
                        )}

                        <button
                          className="inline-flex items-center gap-1.5 border border-red-400/35 bg-red-400/10 px-3 py-1.5 text-[10px] tracking-[0.1em] text-red-200 hover:bg-red-400/20 disabled:opacity-50"
                          disabled={isBusy}
                          onClick={() =>
                            void handleBadgeAction(badge.id, "REVOKE")
                          }
                          type="button"
                        >
                          <Ban aria-hidden="true" className="h-3 w-3" />
                          CABUT
                        </button>
                      </div>
                    )}

                    {badge.auditLogs.length > 0 && (
                      <p className="text-[10px] normal-case text-[#77756d]">
                        Riwayat:{" "}
                        {badge.auditLogs
                          .slice(0, 3)
                          .map(
                            (log) =>
                              `${AUDIT_LABELS[log.action]} (${formatDate(log.createdAt)})`,
                          )
                          .join(" · ")}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

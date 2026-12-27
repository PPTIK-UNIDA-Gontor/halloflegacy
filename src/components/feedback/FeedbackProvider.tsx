"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
  type LucideIcon,
} from "lucide-react";

export type FeedbackTone = "success" | "error" | "warning" | "info";

export type ToastOptions = {
  tone?: FeedbackTone;
  title?: string;
  message: string;
  durationMs?: number;
};

type ToastItem = {
  id: string;
  tone: FeedbackTone;
  title?: string;
  message: string;
};

export type DialogAction = {
  label: string;
  href?: string;
  onClick?: () => void | Promise<void>;
  closeOnClick?: boolean;
};

export type DialogOptions = {
  tone?: FeedbackTone;
  title: string;
  description: string;
  content?: ReactNode;
  primaryAction?: DialogAction;
  secondaryAction?: DialogAction;
  dismissible?: boolean;
  onClose?: () => void;
};

export type ConfirmOptions = {
  tone?: Exclude<FeedbackTone, "success">;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

type ActiveDialog = DialogOptions & {
  id: string;
  resolveConfirm?: (confirmed: boolean) => void;
};

type ToastApi = {
  success: (message: string, title?: string, durationMs?: number) => string;
  error: (message: string, title?: string, durationMs?: number) => string;
  warning: (message: string, title?: string, durationMs?: number) => string;
  info: (message: string, title?: string, durationMs?: number) => string;
  show: (options: ToastOptions) => string;
  dismiss: (id?: string) => void;
};

type FeedbackContextValue = {
  toast: ToastApi;
  showDialog: (options: DialogOptions) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  closeDialog: () => void;
};

const TONE_META: Record<
  FeedbackTone,
  {
    Icon: LucideIcon;
    defaultTitle: string;
    iconClass: string;
    toastBorderClass: string;
    badgeClass: string;
    primaryButtonClass: string;
  }
> = {
  success: {
    Icon: CheckCircle2,
    defaultTitle: "Berhasil",
    iconClass: "text-emerald-300",
    toastBorderClass: "border-emerald-400/35 border-l-emerald-400",
    badgeClass: "border-emerald-400/35 bg-emerald-400/12 text-emerald-200",
    primaryButtonClass: "bg-emerald-400 text-[#141414] hover:bg-emerald-300",
  },
  error: {
    Icon: XCircle,
    defaultTitle: "Terjadi Kesalahan",
    iconClass: "text-red-300",
    toastBorderClass: "border-red-400/35 border-l-red-400",
    badgeClass: "border-red-400/35 bg-red-400/12 text-red-200",
    primaryButtonClass: "bg-red-400 text-[#141414] hover:bg-red-300",
  },
  warning: {
    Icon: AlertTriangle,
    defaultTitle: "Perhatian",
    iconClass: "text-amber-300",
    toastBorderClass: "border-amber-300/35 border-l-amber-300",
    badgeClass: "border-amber-300/35 bg-amber-300/12 text-amber-200",
    primaryButtonClass: "bg-amber-300 text-[#141414] hover:bg-amber-200",
  },
  info: {
    Icon: Info,
    defaultTitle: "Informasi",
    iconClass: "text-[#ff936d]",
    toastBorderClass: "border-[#ee6436]/40 border-l-[#ee6436]",
    badgeClass: "border-[#ee6436]/40 bg-[#ee6436]/12 text-[#ff936d]",
    primaryButtonClass: "bg-[#ee6436] text-[#141414] hover:bg-[#ff8055]",
  },
};

const MAX_VISIBLE_TOASTS = 4;

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [dialog, setDialog] = useState<ActiveDialog | null>(null);
  const timersRef = useRef<Map<string, number>>(new Map());
  const counterRef = useRef(0);
  const dialogRef = useRef<ActiveDialog | null>(null);

  useEffect(() => {
    dialogRef.current = dialog;
  }, [dialog]);

  const clearToastTimer = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const dismissToast = useCallback(
    (id?: string) => {
      if (!id) {
        timersRef.current.forEach((timer) => window.clearTimeout(timer));
        timersRef.current.clear();
        setToasts([]);
        return;
      }
      clearToastTimer(id);
      setToasts((current) => current.filter((item) => item.id !== id));
    },
    [clearToastTimer],
  );

  const pushToast = useCallback(
    (options: ToastOptions) => {
      counterRef.current += 1;
      const id = `toast-${counterRef.current}`;
      const tone = options.tone ?? "info";
      const durationMs =
        options.durationMs ?? (tone === "error" ? 6000 : 4200);

      setToasts((current) => {
        const next = [
          ...current,
          { id, tone, title: options.title, message: options.message },
        ];
        if (next.length > MAX_VISIBLE_TOASTS) {
          const removed = next.shift();
          if (removed) clearToastTimer(removed.id);
        }
        return next;
      });

      if (durationMs > 0) {
        const timer = window.setTimeout(() => dismissToast(id), durationMs);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    [clearToastTimer, dismissToast],
  );

  const toast = useMemo<ToastApi>(
    () => ({
      success: (message, title, durationMs) =>
        pushToast({ tone: "success", message, title, durationMs }),
      error: (message, title, durationMs) =>
        pushToast({ tone: "error", message, title, durationMs }),
      warning: (message, title, durationMs) =>
        pushToast({ tone: "warning", message, title, durationMs }),
      info: (message, title, durationMs) =>
        pushToast({ tone: "info", message, title, durationMs }),
      show: pushToast,
      dismiss: dismissToast,
    }),
    [dismissToast, pushToast],
  );

  const closeDialog = useCallback(() => {
    const active = dialogRef.current;
    dialogRef.current = null;
    setDialog(null);
    if (active?.resolveConfirm) {
      active.resolveConfirm(false);
    }
    active?.onClose?.();
  }, []);

  const showDialog = useCallback((options: DialogOptions) => {
    const previous = dialogRef.current;
    if (previous?.resolveConfirm) {
      previous.resolveConfirm(false);
    }
    counterRef.current += 1;
    const next: ActiveDialog = {
      ...options,
      id: `dialog-${counterRef.current}`,
    };
    dialogRef.current = next;
    setDialog(next);
  }, []);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      const previous = dialogRef.current;
      if (previous?.resolveConfirm) {
        previous.resolveConfirm(false);
      }

      counterRef.current += 1;
      let settled = false;
      const settle = (value: boolean) => {
        if (settled) return;
        settled = true;
        resolve(value);
      };

      const next: ActiveDialog = {
        id: `dialog-${counterRef.current}`,
        tone: options.tone ?? "warning",
        title: options.title,
        description: options.description,
        dismissible: true,
        resolveConfirm: settle,
        secondaryAction: {
          label: options.cancelLabel ?? "BATAL",
          onClick: () => settle(false),
        },
        primaryAction: {
          label: options.confirmLabel ?? "YA, LANJUTKAN",
          onClick: () => settle(true),
        },
      };
      dialogRef.current = next;
      setDialog(next);
    });
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  useEffect(() => {
    if (!dialog) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && dialog.dismissible !== false) {
        closeDialog();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeDialog, dialog]);

  function handleActionClick(action: DialogAction) {
    const active = dialogRef.current;
    const shouldClose = action.closeOnClick !== false;
    if (shouldClose) {
      dialogRef.current = null;
      setDialog(null);
    }
    void action.onClick?.();
    if (shouldClose && active?.onClose) {
      active.onClose();
    }
  }

  const contextValue = useMemo<FeedbackContextValue>(
    () => ({ toast, showDialog, confirm, closeDialog }),
    [closeDialog, confirm, showDialog, toast],
  );

  const dialogTone = dialog ? TONE_META[dialog.tone ?? "info"] : null;
  const DialogIcon = dialogTone?.Icon;

  return (
    <FeedbackContext.Provider value={contextValue}>
      {children}

      {/* Modal Dialog */}
      <AnimatePresence>
        {dialog && dialogTone && DialogIcon && (
          <motion.div
            animate={{ opacity: 1 }}
            aria-labelledby="feedback-dialog-title"
            aria-modal="true"
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            key="feedback-dialog-backdrop"
            onClick={(event) => {
              if (
                event.target === event.currentTarget &&
                dialog.dismissible !== false
              ) {
                closeDialog();
              }
            }}
            role="dialog"
            transition={{ duration: 0.18 }}
          >
            <motion.div
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="relative max-h-[90svh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#f2eeda]/18 bg-[#161616] p-6 text-[#f2eeda] shadow-2xl sm:p-7"
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {dialog.dismissible !== false && (
                <button
                  aria-label="Tutup dialog"
                  className="absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-white/12 text-[#8c8a7f] transition-colors hover:border-white/30 hover:text-white"
                  onClick={closeDialog}
                  type="button"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              )}

              <div className="flex items-start gap-3.5 pr-8">
                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${dialogTone.badgeClass}`}
                >
                  <DialogIcon aria-hidden="true" className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[9px] tracking-[0.16em] text-[#8c8a7f] font-[Geist_Mono,monospace]">
                    {dialogTone.defaultTitle.toUpperCase()}
                  </p>
                  <h2
                    className="mt-1 break-words font-[SCHABO,sans-serif] text-3xl uppercase leading-[0.95] text-[#f2eeda]"
                    id="feedback-dialog-title"
                  >
                    {dialog.title}
                  </h2>
                </div>
              </div>

              <p className="mt-4 break-words text-sm normal-case leading-6 text-[#c8c4b5] font-[Host_Grotesk,sans-serif]">
                {dialog.description}
              </p>

              {dialog.content && <div className="mt-4">{dialog.content}</div>}

              {(dialog.secondaryAction || dialog.primaryAction) && (
                <div className="mt-6 flex flex-wrap justify-end gap-2.5 border-t border-white/10 pt-5">
                  {dialog.secondaryAction &&
                    (dialog.secondaryAction.href ? (
                      <Link
                        className="inline-flex min-h-10 items-center justify-center rounded-md border border-white/18 px-4 text-[10px] font-semibold tracking-[0.12em] text-[#d8d4c2] transition-colors hover:border-white/40 hover:text-white font-[Geist_Mono,monospace]"
                        href={dialog.secondaryAction.href}
                        onClick={() =>
                          dialog.secondaryAction &&
                          handleActionClick(dialog.secondaryAction)
                        }
                      >
                        {dialog.secondaryAction.label}
                      </Link>
                    ) : (
                      <button
                        className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md border border-white/18 px-4 text-[10px] font-semibold tracking-[0.12em] text-[#d8d4c2] transition-colors hover:border-white/40 hover:text-white font-[Geist_Mono,monospace]"
                        onClick={() =>
                          dialog.secondaryAction &&
                          handleActionClick(dialog.secondaryAction)
                        }
                        type="button"
                      >
                        {dialog.secondaryAction.label}
                      </button>
                    ))}

                  {dialog.primaryAction &&
                    (dialog.primaryAction.href ? (
                      <Link
                        className={`inline-flex min-h-10 items-center justify-center rounded-md px-4 text-[10px] font-semibold tracking-[0.12em] transition-colors font-[Geist_Mono,monospace] ${dialogTone.primaryButtonClass}`}
                        href={dialog.primaryAction.href}
                        onClick={() =>
                          dialog.primaryAction &&
                          handleActionClick(dialog.primaryAction)
                        }
                      >
                        {dialog.primaryAction.label}
                      </Link>
                    ) : (
                      <button
                        className={`inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md px-4 text-[10px] font-semibold tracking-[0.12em] transition-colors font-[Geist_Mono,monospace] ${dialogTone.primaryButtonClass}`}
                        onClick={() =>
                          dialog.primaryAction &&
                          handleActionClick(dialog.primaryAction)
                        }
                        type="button"
                      >
                        {dialog.primaryAction.label}
                      </button>
                    ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toasts */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[130] flex flex-col items-stretch gap-2.5 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-full sm:max-w-sm"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => {
            const meta = TONE_META[item.tone];
            const Icon = meta.Icon;
            return (
              <motion.div
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`pointer-events-auto flex items-start gap-3 rounded-lg border border-l-[3px] bg-[#171717]/95 p-4 text-[#f2eeda] shadow-2xl backdrop-blur-md ${meta.toastBorderClass}`}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                key={item.id}
                role={item.tone === "error" ? "alert" : "status"}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <Icon
                  aria-hidden="true"
                  className={`mt-0.5 h-4 w-4 shrink-0 ${meta.iconClass}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f2eeda] font-[Geist_Mono,monospace]">
                    {item.title ?? meta.defaultTitle}
                  </p>
                  <p className="mt-1 break-words text-xs normal-case leading-5 text-[#c8c4b5] font-[Host_Grotesk,sans-serif]">
                    {item.message}
                  </p>
                </div>
                <button
                  aria-label="Tutup notifikasi"
                  className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-[#8c8a7f] transition-colors hover:text-white"
                  onClick={() => dismissToast(item.id)}
                  type="button"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </FeedbackContext.Provider>
  );
}

export function useFeedback(): FeedbackContextValue {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error("useFeedback harus digunakan di dalam FeedbackProvider.");
  }
  return context;
}

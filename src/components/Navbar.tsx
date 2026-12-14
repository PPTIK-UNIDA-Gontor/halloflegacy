"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ClipboardList,
  LogIn,
  LogOut,
  Menu,
  Minus,
  Plus,
  Shield,
  Ticket,
  User,
  X,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth/client";
import NotificationBell from "@/components/notifications/NotificationBell";

const menuGroups = [
  {
    label: "JELAJAHI",
    links: [{ label: "Pilar IT", href: "/pilar-it" }],
  },
  {
    label: "KARYA",
    links: [
      { label: "Hall of Legacy", href: "/hall-of-legacy" },
      { label: "Leaderboard", href: "/leaderboard" },
    ],
  },
  {
    label: "TEKNOLOGI",
    links: [
      { label: "Arsitektur & Terminal", href: "/arsitektur-terminal" },
      { label: "Tech Stack", href: "/tech-stack" },
    ],
  },
  {
    label: "TENTANG",
    links: [
      { label: "Dewan Arsitek", href: "/dewan-arsitek" },
      { label: "Kolaborasi", href: "/kolaborasi" },
    ],
  },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const lastScrollY = useRef(0);
  const role = session?.user?.role;
  const canInitiateProject = isPending || !session?.user || role === "STUDENT";

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setActiveGroup(null);
      }
    };

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollY.current;

      setAtTop(currentScrollY <= 24);

      if (currentScrollY <= 24 || mobileMenuOpen || activeGroup !== null) {
        setHidden(false);
      } else if (delta > 6) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };

    lastScrollY.current = window.scrollY;
    setAtTop(window.scrollY <= 24);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [mobileMenuOpen, activeGroup]);

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setActiveGroup(null);
  };

  const toggleGroup = (label: string) => {
    setActiveGroup((current) => (current === label ? null : label));
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      closeMenus();
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const isFloatingBlur = !atTop && !hidden;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-t-[3px] border-[#351a1a] text-white transition-all duration-300 ease-out ${
        hidden ? "pointer-events-none -translate-y-full" : "translate-y-0"
      } ${isFloatingBlur ? "bg-[#080808]/80 backdrop-blur-md" : "bg-black/0"}`}
    >
      <div className="mx-auto max-w-360 px-5 sm:px-8 xl:px-10">
        <div
          className={`flex items-center justify-between gap-5 transition-[padding,height] duration-300 ${
            isFloatingBlur ? "h-16 py-2 lg:h-18" : "h-19 pt-10 lg:h-23.5"
          }`}
        >
          <Link
            href="/"
            onClick={closeMenus}
            aria-label="Hall of Legacy — Beranda"
            className="flex shrink-0 flex-col justify-center font-serif text-[15px] font-black uppercase leading-[0.86] tracking-[-0.06em] text-white sm:text-[17px]"
          >
            <span className="block">Hall of</span>
            <span className="block">
              Legacy<span className="text-red-500">.</span>
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden h-full items-center gap-1 lg:flex"
          >
            {menuGroups.map((group) => {
              const isOpen = activeGroup === group.label;
              const menuId = `desktop-menu-${group.label.toLowerCase()}`;

              return (
                <div
                  className="relative flex h-full items-center"
                  key={group.label}
                  onMouseEnter={() => setActiveGroup(group.label)}
                  onMouseLeave={() =>
                    setActiveGroup((current) =>
                      current === group.label ? null : current,
                    )
                  }
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={menuId}
                    onClick={() => setActiveGroup(group.label)}
                    className="flex h-full items-center gap-1.5 px-5 text-[13px] font-semibold tracking-wide text-white transition-colors hover:text-red-500 focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-red-500"
                  >
                    {group.label}
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        id={menuId}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="absolute left-0 top-full min-w-56 border border-white/10 bg-[#080808] py-2 shadow-2xl"
                      >
                        {group.links.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={closeMenus}
                            className="flex items-center justify-between px-5 py-3 text-sm text-neutral-300 transition-colors hover:bg-white/6 hover:text-red-500"
                          >
                            {link.label}
                            <ArrowUpRight
                              aria-hidden="true"
                              className="h-3.5 w-3.5"
                            />
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-3 sm:gap-4">
            {canInitiateProject && (
              <>
                <Link
                  href="/inisiatif-proyek"
                  onClick={closeMenus}
                  aria-label="Inisiasi proyek"
                  className="inline-flex h-10 w-8 items-center justify-center text-red-500 transition-colors hover:text-white focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-red-500 lg:hidden"
                >
                  <Ticket aria-hidden="true" className="h-5.5 w-5.5" />
                </Link>
                <Link
                  href="/inisiatif-proyek"
                  onClick={closeMenus}
                  className="hidden h-10 items-center gap-2 rounded-lg border border-red-500 px-4 text-xs font-bold tracking-wide text-red-500 transition-colors hover:bg-red-500 hover:text-black focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-red-500 lg:inline-flex"
                >
                  INISIASI PROYEK
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </>
            )}
            {!isPending &&
              (session?.user ? (
                <div className="hidden h-10 items-center gap-2 lg:flex">
                  {session.user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={closeMenus}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#ee6436]/50 bg-[#ee6436]/15 px-3.5 text-xs font-semibold tracking-wide text-[#ff8b64] backdrop-blur-md transition-colors hover:bg-[#ee6436] hover:text-black"
                    >
                      <Shield aria-hidden="true" className="h-3.5 w-3.5" />
                      ADMIN
                    </Link>
                  )}
                  {session.user.role === "STUDENT" && (
                    <>
                      <NotificationBell onNavigate={closeMenus} />
                      <Link
                        href="/proyek-saya"
                        onClick={closeMenus}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-3.5 text-xs font-semibold tracking-wide text-emerald-200 transition-colors hover:bg-emerald-400/20"
                      >
                        PROYEK SAYA
                      </Link>
                    </>
                  )}
                  {session.user.role === "LECTURER" && (
                    <Link
                      href="/dosen"
                      onClick={closeMenus}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-400/10 px-3.5 text-xs font-semibold tracking-wide text-sky-200 transition-colors hover:bg-sky-400/20"
                    >
                      <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
                      PANEL DOSEN
                    </Link>
                  )}
                  {session.user.role === "MODERATOR" && (
                    <Link
                      href="/moderator"
                      onClick={closeMenus}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3.5 text-xs font-semibold tracking-wide text-amber-200 transition-colors hover:bg-amber-400/20"
                    >
                      <ClipboardList
                        aria-hidden="true"
                        className="h-3.5 w-3.5"
                      />
                      PANEL MODERATOR
                    </Link>
                  )}
                  <Link
                    href="/login"
                    onClick={closeMenus}
                    className="inline-flex h-10 max-w-44 items-center gap-2 rounded-lg border border-[#f2eeda]/20 bg-[#f2eeda]/6 px-3.5 text-xs font-semibold tracking-wide text-[#f2eeda] backdrop-blur-md transition-colors hover:border-[#f2eeda]/50"
                  >
                    <User
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-[#ee6436]"
                    />
                    <span className="truncate">{session.user.name}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    aria-label="Keluar dari sesi"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/15 text-neutral-300 transition-colors hover:border-red-500 hover:text-red-500 disabled:opacity-50"
                  >
                    <LogOut aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className="hidden h-10 items-center gap-2 rounded-lg border border-[#f2eeda]/20 bg-[#f2eeda]/6 px-4 text-xs font-semibold tracking-wide text-[#f2eeda] backdrop-blur-md transition-colors hover:border-[#f2eeda] hover:bg-[#f2eeda] hover:text-[#141414] lg:inline-flex"
                >
                  <LogIn aria-hidden="true" className="h-3.5 w-3.5" />
                  MASUK
                </Link>
              ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((open) => !open);
                setActiveGroup(null);
              }}
              aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className="inline-flex h-10 w-8 items-center justify-center text-white transition-colors hover:text-red-500 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-red-500 lg:hidden"
            >
              {mobileMenuOpen ? (
                <X aria-hidden="true" className="h-6 w-6" />
              ) : (
                <Menu aria-hidden="true" className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-79px)] min-h-[calc(100dvh-79px)] overflow-y-auto border-t border-white/10 bg-black px-5 pb-7 sm:px-8 lg:hidden"
          >
            <nav
              aria-label="Navigasi mobile"
              className="divide-y divide-white/10"
            >
              {menuGroups.map((group) => {
                const isOpen = activeGroup === group.label;
                const menuId = `mobile-menu-${group.label.toLowerCase()}`;

                return (
                  <div key={group.label}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={menuId}
                      onClick={() => toggleGroup(group.label)}
                      className="flex min-h-17.5 w-full items-center justify-between py-4 text-left text-[18px] font-semibold tracking-tight text-white transition-colors hover:text-red-500 focus-visible:outline focus-visible:outline-red-500"
                    >
                      {group.label}
                      {isOpen ? (
                        <Minus aria-hidden="true" className="h-5 w-5" />
                      ) : (
                        <Plus aria-hidden="true" className="h-5 w-5" />
                      )}
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={menuId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-col pb-4">
                            {group.links.map((link) => (
                              <Link
                                key={link.href}
                                href={link.href}
                                onClick={closeMenus}
                                className="py-2.5 pl-3 text-sm text-neutral-400 transition-colors hover:text-red-500"
                              >
                                {link.label}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            <div className="flex flex-wrap items-center gap-3 border-b border-white/10 py-5">
              {canInitiateProject && (
                <Link
                  href="/inisiatif-proyek"
                  onClick={closeMenus}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-500 px-4 py-2.5 text-sm font-bold text-red-500 transition-colors hover:bg-red-500 hover:text-black"
                >
                  INISIASI PROYEK
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              )}
              {!isPending &&
                (session?.user ? (
                  <>
                    {session.user.role === "STUDENT" && (
                      <>
                        <NotificationBell onNavigate={closeMenus} />
                        <Link
                          href="/proyek-saya"
                          onClick={closeMenus}
                          className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2.5 text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-400/20"
                        >
                          PROYEK SAYA
                        </Link>
                      </>
                    )}
                    {session.user.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={closeMenus}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#ee6436]/50 bg-[#ee6436]/15 px-4 py-2.5 text-sm font-semibold text-[#ff8b64] transition-colors hover:bg-[#ee6436] hover:text-black"
                      >
                        <Shield aria-hidden="true" className="h-4 w-4" />
                        ADMIN PANEL
                      </Link>
                    )}
                    {session.user.role === "LECTURER" && (
                      <Link
                        href="/dosen"
                        onClick={closeMenus}
                        className="inline-flex items-center gap-2 rounded-lg border border-sky-400/40 bg-sky-400/10 px-4 py-2.5 text-sm font-semibold text-sky-200 transition-colors hover:bg-sky-400/20"
                      >
                        <BookOpen aria-hidden="true" className="h-4 w-4" />
                        PANEL DOSEN
                      </Link>
                    )}
                    {session.user.role === "MODERATOR" && (
                      <Link
                        href="/moderator"
                        onClick={closeMenus}
                        className="inline-flex items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-2.5 text-sm font-semibold text-amber-200 transition-colors hover:bg-amber-400/20"
                      >
                        <ClipboardList aria-hidden="true" className="h-4 w-4" />
                        PANEL MODERATOR
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-red-500 hover:text-red-500 disabled:opacity-50"
                    >
                      <LogOut aria-hidden="true" className="h-4 w-4" />
                      {signingOut
                        ? "KELUAR..."
                        : `KELUAR (${session.user.name})`}
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={closeMenus}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#f2eeda]/25 px-4 py-2.5 text-sm font-semibold text-[#f2eeda] transition-colors hover:bg-[#f2eeda] hover:text-[#141414]"
                    >
                      <LogIn aria-hidden="true" className="h-4 w-4" />
                      MASUK
                    </Link>
                    <Link
                      href="/register"
                      onClick={closeMenus}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-neutral-300 transition-colors hover:text-white"
                    >
                      DAFTAR
                    </Link>
                  </>
                ))}
            </div>
            <div className="flex flex-col gap-3 pt-5 text-xs font-semibold tracking-wide text-neutral-400">
              <Link
                href="/dewan-arsitek"
                onClick={closeMenus}
                className="hover:text-white"
              >
                DEWAN ARSITEK
              </Link>
              <Link
                href="/inisiatif-proyek"
                onClick={closeMenus}
                className="hover:text-white"
              >
                KOLABORASI
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

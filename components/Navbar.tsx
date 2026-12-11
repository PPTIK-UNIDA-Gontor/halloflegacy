'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronDown,
  Menu,
  Minus,
  Plus,
  Search,
  Ticket,
  X,
} from 'lucide-react';

const menuGroups = [
  {
    label: 'JELAJAHI',
    links: [
      { label: 'Beranda', href: '/' },
      { label: 'Pilar IT', href: '/pilar-it' },
    ],
  },
  {
    label: 'KARYA',
    links: [{ label: 'Hall of Legacy', href: '/hall-of-legacy' }],
  },
  {
    label: 'TEKNOLOGI',
    links: [
      { label: 'Arsitektur & Terminal', href: '/arsitektur-terminal' },
      { label: 'Tech Stack', href: '/tech-stack' },
    ],
  },
  {
    label: 'TENTANG',
    links: [
      { label: 'Dewan Arsitek', href: '/dewan-arsitek' },
      { label: 'Kolaborasi', href: '/kolaborasi' },
    ],
  },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setActiveGroup(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setActiveGroup(null);
  };

  const toggleGroup = (label: string) => {
    setActiveGroup((current) => (current === label ? null : label));
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-t-[3px] border-[#351a1a] bg-black/0 text-white ">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 xl:px-10">
        <div className="flex h-19 items-center justify-between gap-5 lg:h-23.5 pt-10">
          <Link
            href="/"
            onClick={closeMenus}
            aria-label="Hall of Legacy — Beranda"
            className="shrink-0 font-serif text-[15px] font-black uppercase leading-[0.86] tracking-[-0.06em] text-white sm:text-[17px]"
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
                    className="flex items-center gap-1.5 px-5 py-4 text-[13px] font-semibold tracking-wide text-white transition-colors hover:text-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500"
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
                        className="absolute left-0 top-[calc(100%-5px)] min-w-56 border border-white/10 bg-[#080808] py-2 shadow-2xl"
                      >
                        {group.links.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={closeMenus}
                            className="flex items-center justify-between px-5 py-3 text-sm text-neutral-300 transition-colors hover:bg-white/[0.06] hover:text-red-500"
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

          <div className="ml-auto flex shrink-0  items-center gap-4 sm:gap-5">
            <Link
              href="/hall-of-legacy"
              aria-label="Jelajahi karya"
              className="inline-flex h-10 w-8 items-center justify-center text-white transition-colors hover:text-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
            >
              <Search
                aria-hidden="true"
                className="h-[21px] w-[21px] stroke-[2.4]"
              />
            </Link>
            <Link
              href="/kolaborasi"
              onClick={closeMenus}
              aria-label="Inisiasi proyek"
              className="inline-flex h-10 w-8 items-center justify-center text-red-500 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 lg:hidden"
            >
              <Ticket aria-hidden="true" className="h-[22px] w-[22px]" />
            </Link>
            <Link
              href="/kolaborasi"
              onClick={closeMenus}
              className="hidden items-center gap-2 rounded-lg border border-red-500 px-4 py-2.5 text-sm font-bold text-red-500 transition-colors hover:bg-red-500 hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 lg:inline-flex"
            >
              INISIASI PROYEK
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((open) => !open);
                setActiveGroup(null);
              }}
              aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className="inline-flex h-10 w-8 items-center justify-center text-white transition-colors hover:text-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 lg:hidden"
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
            className="absolute inset-x-0 top-full min-h-[calc(100dvh-79px)] max-h-[calc(100dvh-79px)] overflow-y-auto border-t border-white/10 bg-black px-5 pb-7 sm:px-8 lg:hidden"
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
                      className="flex min-h-[70px] w-full items-center justify-between py-4 text-left text-[18px] font-semibold tracking-tight text-white transition-colors hover:text-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500"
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

            <div className="border-b border-white/10 py-5">
              <Link
                href="/kolaborasi"
                onClick={closeMenus}
                className="inline-flex items-center gap-2 rounded-lg border border-red-500 px-4 py-2.5 text-sm font-bold text-red-500 transition-colors hover:bg-red-500 hover:text-black"
              >
                INISIASI PROYEK
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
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
                href="/kolaborasi"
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

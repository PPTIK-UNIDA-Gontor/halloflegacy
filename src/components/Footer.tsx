import {
  ArrowUpRight,
  Cpu,
  FolderKanban,
  Mail,
  Radio,
  Shield,
} from 'lucide-react';
import Link from 'next/link';

const quickLinks = [
  { label: 'PILAR IT', href: '/pilar-it', icon: Shield },
  { label: 'HALL OF LEGACY', href: '/hall-of-legacy', icon: FolderKanban },
  { label: 'TERMINAL LIVE', href: '/arsitektur-terminal', icon: Radio },
  { label: 'TECH STACK', href: '/tech-stack', icon: Cpu },
  { label: 'INISIASI PROYEK', href: '/kolaborasi', icon: Mail },
];

const footerColumns = [
  {
    title: 'TENTANG',
    links: [
      { label: 'Beranda', href: '/' },
      { label: 'Pilar IT', href: '/pilar-it' },
      { label: 'Dewan Arsitek', href: '/dewan-arsitek' },
    ],
  },
  {
    title: 'JELAJAHI KARYA',
    links: [
      { label: 'Hall of Legacy', href: '/hall-of-legacy' },
      { label: 'Proyek Unggulan', href: '/hall-of-legacy' },
      { label: 'Arsitektur & Terminal', href: '/arsitektur-terminal' },
    ],
  },
  {
    title: 'TEKNOLOGI',
    links: [
      { label: 'Tech Stack', href: '/tech-stack' },
      { label: 'Pilar Teknologi', href: '/pilar-it' },
      { label: 'Telemetri Langsung', href: '/arsitektur-terminal' },
    ],
  },
  {
    title: 'KOMUNITAS & KOLABORASI',
    links: [
      { label: 'Dewan Arsitek', href: '/dewan-arsitek' },
      { label: 'Inisiasi Proyek', href: '/kolaborasi' },
      { label: 'Hubungi Kami', href: '/kolaborasi' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-black text-neutral-300">
      <div className="h-px w-full bg-linear-to-r from-blue-600/70 via-red-500/80 to-blue-600/70" />

      <div className="mx-auto max-w-360 px-4 sm:px-6 xl:px-8">
        <nav
          aria-label="Jalur cepat"
          className="grid grid-cols-1 gap-3 py-8 sm:grid-cols-2 sm:py-10 xl:grid-cols-5"
        >
          {quickLinks.map(({ label, href, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              className="group flex min-h-17 items-center overflow-hidden rounded-xl border border-white/15 bg-black transition-colors hover:border-red-500/60 hover:bg-white/3 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-red-500"
            >
              <span className="flex h-17 w-17 shrink-0 items-center justify-center bg-red-500 text-black transition-colors group-hover:bg-red-400">
                <Icon aria-hidden="true" className="h-6 w-6" />
              </span>
              <span className="flex flex-1 items-center justify-between gap-2 px-4 text-sm font-semibold text-white">
                {label}
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-neutral-500 transition-colors group-hover:text-red-400"
                />
              </span>
            </Link>
          ))}
        </nav>

        <div className="border-t border-white/15 py-10 sm:py-11">
          <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-4">
              <Link
                href="/"
                aria-label="Hall of Legacy — Beranda"
                className="inline-flex flex-col font-serif text-lg font-black uppercase leading-[0.86] tracking-[-0.06em] text-white"
              >
                <span>Hall of</span>
                <span>Legacy<span className="text-red-500">.</span></span>
              </Link>
              <p className="max-w-xs text-sm leading-6 text-neutral-400">
                Ruang apresiasi karya dan perjalanan inovasi Program Studi Teknik Informatika.
              </p>
            </div>

            {footerColumns.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.12em] text-neutral-400">
                  {column.title}
                </h2>
                <ul className="space-y-3">
                  {column.links.map((link) => (
                    <li key={`${column.title}-${link.label}`}>
                      <Link
                        href={link.href}
                        className="text-sm transition-colors hover:text-red-400 focus-visible:text-red-400 focus-visible:outline-none"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/15 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-neutral-400">
            © 2026 Hall of Legacy · Program Studi Teknik Informatika
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-semibold text-white transition-colors hover:text-red-400 focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-red-500"
          >
            Kembali ke atas
            <ArrowUpRight aria-hidden="true" className="h-4 w-4 -rotate-45" />
          </Link>
        </div>
      </div>
    </footer>
  );
}

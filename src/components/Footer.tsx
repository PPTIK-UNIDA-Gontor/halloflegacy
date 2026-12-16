import {
  ArrowUp,
  Cpu,
  Handshake,
  Landmark,
  PenLine,
  Shield,
  Terminal,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";

const footerLinks = [
  { label: "Hall of Legacy", href: "/hall-of-legacy", icon: Landmark },
  { label: "Pilar IT", href: "/pilar-it", icon: Shield },
  { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
  { label: "Tech Stack", href: "/tech-stack", icon: Cpu },
  { label: "Arsitektur & Terminal", href: "/arsitektur-terminal", icon: Terminal },
  { label: "Dewan Arsitek", href: "/dewan-arsitek", icon: Users },
  { label: "Kolaborasi", href: "/kolaborasi", icon: Handshake },
  { label: "Ajukan Karya", href: "/inisiatif-proyek", icon: PenLine },
];

export default function Footer() {
  return (
    <div className="bg-[#141414]">
      <footer className="relative isolate overflow-hidden rounded-t-4xl border-t-2 border-[#ee6436] bg-[#191919] text-[#f2eeda]">
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-8 sm:pt-14">
          {/* Header: wordmark kiri, deskripsi kanan sejajar bawah */}
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <Link
              href="/"
              aria-label="Hall of Legacy — Beranda"
              className="inline-block justify-self-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ee6436] lg:col-span-7"
            >
              <span className="block font-[SCHABO,sans-serif] text-5xl uppercase leading-[0.82] tracking-tight text-[#f2eeda] sm:text-6xl">
                Hall of
              </span>
              <span className="block font-[SCHABO,sans-serif] text-5xl uppercase leading-[0.82] tracking-tight text-[#ee6436] sm:text-6xl">
                Legacy.
              </span>
            </Link>

            <p className="max-w-md text-sm normal-case leading-7 text-[#b3aa9c] lg:col-span-5 lg:justify-self-end">
              Ruang apresiasi karya dan perjalanan inovasi Program Studi
              Teknik Informatika — arsip hidup yang terus tumbuh bersama
              setiap angkatan.
            </p>
          </div>

          {/* Indeks tautan datar: satu garis atas, sejajar kiri */}
          <nav aria-label="Peta situs" className="mt-12 border-t border-white/10 pt-7">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-4 lg:grid-cols-4">
              {footerLinks.map(({ label, href, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ee6436]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-white/15 text-[#ff936d] transition-colors group-hover:border-[#ee6436]/60 group-hover:bg-[#ee6436]/10">
                      <Icon aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <span className="text-sm normal-case text-[#c8c4b5] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#f2eeda]">
                      {label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Garis pemisah dengan belah ketupat tengah */}
          <div aria-hidden="true" className="relative mt-12 flex items-center">
            <span className="h-px flex-1 bg-white/10" />
            <span className="mx-4 block h-2 w-2 rotate-45 bg-[#ee6436]" />
            <span className="h-px flex-1 bg-white/10" />
          </div>
        </div>

        {/* Banner oranye */}
        <div
          aria-hidden="true"
          className="relative overflow-hidden bg-[#ee6436] py-3 text-[#141414]"
        >
          <p className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 px-4 text-center font-[SCHABO,sans-serif] text-lg uppercase leading-none sm:text-2xl">
            <span>Hall of Legacy</span>
            <span aria-hidden="true" className="text-xs">
              ◆
            </span>
            <span>Arsip Hidup</span>
            <span aria-hidden="true" className="text-xs">
              ◆
            </span>
            <span>Teknik Informatika</span>
            <span aria-hidden="true" className="hidden text-xs sm:inline">
              ◆
            </span>
            <span className="hidden sm:inline">Terbit Terus</span>
          </p>
        </div>

        {/* Bar bawah */}
        <div className="relative mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-[10px] uppercase tracking-[0.14em] text-[#8c8578] sm:px-8 md:flex-row md:items-center md:justify-between">
          <p>© 2026 Hall of Legacy · Program Studi Teknik Informatika</p>
          <p className="hidden lg:block">Arsip hidup — bukan sekadar galeri</p>
          <a
            href="#top"
            className="group inline-flex w-fit items-center gap-2.5 font-bold text-[#f2eeda] transition-colors hover:text-[#ff936d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ee6436]"
          >
            Kembali ke atas
            <span className="border border-white/20 p-1.5 transition-colors group-hover:border-[#ee6436] group-hover:bg-[#ee6436] group-hover:text-[#141414]">
              <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
            </span>
          </a>
        </div>

        {/* Watermark tipis di dasar footer */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-[38%] select-none text-center font-[SCHABO,sans-serif] text-[17vw] uppercase leading-[0.75] tracking-tight text-white/3"
        >
          Legacy
        </span>
      </footer>
    </div>
  );
}

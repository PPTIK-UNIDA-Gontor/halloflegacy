import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  GitFork,
  Handshake,
  Sparkles,
  Users,
} from "lucide-react";
import { getCollaborationShowcaseData } from "@/lib/public-projects/ecosystem.server";
import { REPO_ACCESS_LABELS } from "@/lib/public-projects/constants";

export const metadata: Metadata = {
  title: "Kolaborasi",
  description:
    "Pelajari cara melanjutkan karya lintas angkatan, berkolaborasi dalam tim, dan mengeksplorasi proyek terbuka Hall of Legacy.",
};

const COLLABORATION_PATHS = [
  {
    code: "JALUR 01 // TIM MAHASISWA",
    title: "Inisiasi & Undangan Kolaborator",
    description:
      "Ajukan proyek baru bersama rekan tim dari program studi dengan memilih kolaborator terdaftar atau mengirim tautan undangan kolaborasi.",
    href: "/inisiatif-proyek",
    cta: "MULAI INISIASI PROYEK",
  },
  {
    code: "JALUR 02 // EXTEND LEGACY",
    title: "Lanjutkan Karya Lintas Angkatan",
    description:
      "Pelajari repositori Open Source atau Source Available, bangun ekstensi generasi berikutnya, lalu catat relasinya di Jejak Keterkaitan Proyek.",
    href: "/hall-of-legacy",
    cta: "TELUSURI KARYA TERBUKA",
  },
  {
    code: "JALUR 03 // APRESIASI & EMBED",
    title: "Apresiasi Komunitas & GitBadge",
    description:
      "Dukung karya favorit lewat vote tervalidasi untuk Leaderboard resmi serta sematkan lencana GitBadge terverifikasi ke README repositori Anda.",
    href: "/leaderboard",
    cta: "BUKA LEADERBOARD",
  },
];

async function CollaborationContent() {
  const data = await getCollaborationShowcaseData();

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-24 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            className="inline-flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#aaa79b] transition-colors hover:text-[#ee6436]"
            href="/"
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            KEMBALI KE BERANDA
          </Link>
          <span className="inline-flex items-center gap-2 border border-[#ee6436]/35 bg-[#ee6436]/10 px-3 py-1 text-[9px] tracking-[0.14em] text-[#ff9a77]">
            <Handshake aria-hidden="true" className="h-3.5 w-3.5" />
            OPEN COLLABORATION // LINEAGE
          </span>
        </div>

        <header className="border-b border-[#f2eeda]/15 pb-10">
          <p className="text-[10px] tracking-[0.16em] text-[#ee6436]">
            EKOSISTEM KOLABORASI & PEWARISAN KARYA
          </p>
          <h1 className="mt-4 font-[SCHABO,sans-serif] text-[clamp(3.2rem,7.5vw,6.2rem)] uppercase leading-[0.88] tracking-tight">
            Kolaborasi
          </h1>
          <p className="mt-4 max-w-3xl text-sm normal-case leading-6 text-[#aaa79b]">
            Hall of Legacy tidak hanya menyimpan proyek akhir semester—platform
            ini menghubungkan{" "}
            <span className="text-[#f2eeda]">
              {data.totalOpenSourceCount} repositori terbuka
            </span>{" "}
            dari{" "}
            <span className="text-[#f2eeda]">
              {data.totalPublishedCount} karya terbit
            </span>{" "}
            dan{" "}
            <span className="text-[#f2eeda]">
              {data.totalLineageCount} jejak keterkaitan
            </span>{" "}
            untuk dikembangkan bersama antar-angkatan maupun mitra riset.
          </p>
        </header>

        {/* 3 Collaboration Paths */}
        <section
          aria-label="Jalur kolaborasi"
          className="mt-8 grid gap-4 md:grid-cols-3"
        >
          {COLLABORATION_PATHS.map((path) => (
            <article
              className="flex flex-col justify-between border border-[#f2eeda]/12 bg-[#191919] p-6"
              key={path.code}
            >
              <div>
                <p className="text-[10px] tracking-[0.14em] text-[#e2a66f]">
                  {path.code}
                </p>
                <h2 className="mt-2 font-[SCHABO,sans-serif] text-2xl uppercase text-[#f2eeda]">
                  {path.title}
                </h2>
                <p className="mt-3 text-xs normal-case leading-6 text-[#aaa79b]">
                  {path.description}
                </p>
              </div>
              <Link
                className="mt-6 inline-flex items-center gap-2 border border-white/15 bg-[#141414] px-4 py-2.5 text-[10px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
                href={path.href}
              >
                <span>{path.cta}</span>
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </section>

        {/* Open / Forkable Published Projects */}
        <section aria-label="Karya terbuka untuk dilanjutkan" className="mt-12">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#ee6436]">
              <GitFork aria-hidden="true" className="h-3.5 w-3.5" />
              KARYA TERBUKA UNTUK DIPELAJARI & DILANJUTKAN
            </div>
            <Link
              className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-[#c8c4b5] hover:text-[#ff9a77]"
              href="/hall-of-legacy"
            >
              LIHAT SEMUA KATALOG
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>

          {data.openProjects.length === 0 ? (
            <div className="border border-dashed border-white/15 bg-[#191919] p-10 text-center">
              <Sparkles
                aria-hidden="true"
                className="mx-auto h-5 w-5 text-[#ee6436]"
              />
              <p className="mt-3 text-xs tracking-[0.14em] text-[#d8d4c2]">
                BELUM ADA PROYEK REPOSITORI TERBUKA TERBIT
              </p>
              <p className="mt-2 text-sm normal-case text-[#8c8a7f]">
                Proyek Open Source atau Source Available yang berstatus
                PUBLISHED akan otomatis tampil di sini.
              </p>
            </div>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.openProjects.map((project) => (
                <li key={project.id}>
                  <Link
                    className="group flex h-full flex-col justify-between border border-[#f2eeda]/12 bg-[#191919] p-5 transition-colors hover:border-[#ee6436]"
                    href={`/hall-of-legacy/${encodeURIComponent(project.slug)}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[9px] tracking-[0.12em]">
                        <span className="border border-emerald-400/35 bg-emerald-400/10 px-2 py-0.5 text-emerald-200">
                          {REPO_ACCESS_LABELS[project.repoAccess].toUpperCase()}
                        </span>
                        <span className="text-[#8c8a7f]">
                          ANGKATAN {project.angkatan}
                        </span>
                      </div>
                      <h3 className="mt-3 font-[SCHABO,sans-serif] text-2xl uppercase leading-tight text-[#f2eeda] group-hover:text-[#ff9a77]">
                        {project.title}
                      </h3>
                      {project.tagline && (
                        <p className="mt-2 text-xs normal-case leading-5 text-[#aaa79b] line-clamp-2">
                          {project.tagline}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[10px] normal-case text-[#8c8a7f]">
                      <span>
                        {project.domain ?? project.academicTermLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#e2a66f]">
                        <Users aria-hidden="true" className="h-3 w-3" />
                        {project.continuationCount} lanjutan
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

export default function KolaborasiPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#141414] px-5 pt-36 text-xs tracking-[0.14em] text-[#aaa79b]">
          MEMUAT HALAMAN KOLABORASI...
        </main>
      }
    >
      <CollaborationContent />
    </Suspense>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { getDewanArsitekData } from "@/lib/public-projects/ecosystem.server";

export const metadata: Metadata = {
  title: "Dewan Arsitek",
  description:
    "Kenali struktur kurasi, dosen pembimbing, dan para kreator mahasiswa di balik perjalanan karya Hall of Legacy.",
};

const GOVERNANCE_ROLES = [
  {
    code: "DOSEN // VERIFIKATOR",
    title: "Verifikasi Akademik & Privasi Kode",
    detail:
      "Menilai kelayakan publikasi, menetapkan batas akses repositori (Open Source hingga Internal Restricted), dan memberi catatan revisi akademik.",
  },
  {
    code: "MODERATOR & ADMIN // KURATOR",
    title: "Kurasi Metadata, Jejak Proyek & Penghargaan",
    detail:
      "Menjaga konsistensi taksonomi teknologi, memvalidasi keterkaitan karya lintas angkatan, serta menetapkan penghargaan kurasi resmi.",
  },
  {
    code: "MAHASISWA // KREATOR",
    title: "Inisiator & Pewaris Ekosistem",
    detail:
      "Merancang solusi nyata dari mata kuliah, riset, hingga tugas akhir yang terdokumentasi rapi agar dapat dipelajari dan dilanjutkan generasi berikutnya.",
  },
];

async function DewanArsitekContent() {
  const data = await getDewanArsitekData();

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
          <span className="inline-flex items-center gap-2 border border-white/15 bg-[#191919] px-3 py-1 text-[9px] tracking-[0.14em] text-[#ddd8c2]">
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-[#ee6436]" />
            TATA KELOLA & KREATOR ARSIP
          </span>
        </div>

        <header className="border-b border-[#f2eeda]/15 pb-10">
          <p className="text-[10px] tracking-[0.16em] text-[#ee6436]">
            DEWAN KURASI & PENGGERAK KARYA
          </p>
          <h1 className="mt-4 font-[SCHABO,sans-serif] text-[clamp(3.2rem,7.5vw,6.2rem)] uppercase leading-[0.88] tracking-tight">
            Dewan Arsitek
          </h1>
          <p className="mt-4 max-w-3xl text-sm normal-case leading-6 text-[#aaa79b]">
            Setiap karya yang tampil di Hall of Legacy melewati proses verifikasi
            berlapis antara dosen pembimbing/verifikator, moderator kurasi, dan
            mahasiswa kreator. Saat ini tercatat{" "}
            <span className="text-[#f2eeda]">
              {data.publishedProjectsCount} karya terbit
            </span>{" "}
            yang dikontribusikan oleh{" "}
            <span className="text-[#f2eeda]">
              {data.creators.length} kreator terverifikasi
            </span>
            .
          </p>
        </header>

        {/* Governance Pillars */}
        <section
          aria-label="Peran tata kelola"
          className="mt-8 grid gap-4 md:grid-cols-3"
        >
          {GOVERNANCE_ROLES.map((item) => (
            <article
              className="border border-[#f2eeda]/12 bg-[#191919] p-6"
              key={item.code}
            >
              <p className="text-[10px] tracking-[0.14em] text-[#e2a66f]">
                {item.code}
              </p>
              <h2 className="mt-2 font-[SCHABO,sans-serif] text-2xl uppercase text-[#f2eeda]">
                {item.title}
              </h2>
              <p className="mt-3 text-xs normal-case leading-6 text-[#aaa79b]">
                {item.detail}
              </p>
            </article>
          ))}
        </section>

        {/* Student Creators Directory */}
        <section aria-label="Direktori kreator terbit" className="mt-12">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#ee6436]">
              <Users aria-hidden="true" className="h-3.5 w-3.5" />
              KREATOR KARYA TERBIT
            </div>
            <span className="text-[10px] tracking-[0.12em] text-[#8c8a7f]">
              {data.creators.length} PROFIL PUBLIK
            </span>
          </div>

          {data.creators.length === 0 ? (
            <div className="border border-dashed border-white/15 bg-[#191919] p-8 text-center text-sm normal-case text-[#8c8a7f]">
              Profil kreator publik akan muncul otomatis setelah mahasiswa
              memiliki minimal satu karya berstatus PUBLISHED.
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.creators.map((creator) => (
                <li key={creator.id}>
                  <Link
                    className="group flex h-full flex-col justify-between border border-[#f2eeda]/12 bg-[#191919] p-5 transition-colors hover:border-[#ee6436]"
                    href={`/kreator/${encodeURIComponent(creator.id)}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.12em] text-[#8c8a7f]">
                        <span>
                          {creator.angkatan
                            ? `ANGKATAN ${creator.angkatan}`
                            : "KREATOR"}
                        </span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 transition-colors group-hover:text-[#ff9a77]"
                        />
                      </div>
                      <h3 className="mt-2.5 text-base font-semibold normal-case text-[#f2eeda] group-hover:text-[#ff9a77]">
                        {creator.name}
                      </h3>
                      <p className="mt-1 text-xs normal-case text-[#aaa79b]">
                        {creator.publishedCount} karya terbit · Terbaru:{" "}
                        {creator.latestProjectTitle}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Supervisors Attribution (plain text only, no fake profile links) */}
        {data.supervisors.length > 0 && (
          <section
            aria-label="Atribusi dosen pembimbing"
            className="mt-12 border border-[#f2eeda]/12 bg-[#191919] p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-amber-300">
              <UserCheck aria-hidden="true" className="h-3.5 w-3.5" />
              DOSEN PEMBIMBING DALAM ARSIP TERBIT
            </div>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.supervisors.map((supervisor) => (
                <li
                  className="flex items-center justify-between gap-3 border border-white/10 bg-[#141414] px-4 py-3 text-xs normal-case"
                  key={supervisor.name}
                >
                  <span className="truncate font-medium text-[#f2eeda]">
                    {supervisor.name}
                  </span>
                  <span className="shrink-0 text-[10px] text-[#8c8a7f]">
                    {supervisor.publishedCount} karya
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}

export default function DewanArsitekPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#141414] px-5 pt-36 text-xs tracking-[0.14em] text-[#aaa79b]">
          MEMUAT DIREKTORI DEWAN ARSITEK...
        </main>
      }
    >
      <DewanArsitekContent />
    </Suspense>
  );
}

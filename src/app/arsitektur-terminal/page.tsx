import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Award,
  BadgeCheck,
  GitBranch,
  Layers,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { getArchitectureTelemetryData } from "@/lib/public-projects/ecosystem.server";

export const metadata: Metadata = {
  title: "Arsitektur & Terminal",
  description:
    "Jelajahi gambaran arsitektur sistem, alur kurasi, dan telemetri langsung ekosistem Hall of Legacy.",
};

const PIPELINE_STAGES = [
  {
    code: "01 // INISIASI",
    title: "Pengajuan Mahasiswa",
    detail:
      "Mahasiswa menyusun metadata karya, memilih tech stack terkurasi atau custom, mengundang kolaborator, dan menautkan repositori beserta klasifikasi aksesnya.",
  },
  {
    code: "02 // VERIFIKASI",
    title: "Validasi Dosen & Hak Akses",
    detail:
      "Dosen meninjau keaslian karya, mengaudit status repositori (Open Source, Source Available, Private, Internal Restricted), dan menetapkan status PUBLISHED atau revisi.",
  },
  {
    code: "03 // KURASI",
    title: "Metadata, Jejak Proyek & Penghargaan",
    detail:
      "Moderator dan admin merawat akurasi metadata, menghubungkan Jejak Keterkaitan Proyek asiklik antar karya terbit, serta menetapkan nominasi kurasi.",
  },
  {
    code: "04 // TELEMETRI",
    title: "VoteBatch, Snapshot & GitBadge",
    detail:
      "Apresiasi publik divalidasi anti-bot di VoteBatch sebelum memperbarui RankingSnapshot global/periode serta lencana SVG dinamis di endpoint GitBadge.",
  },
];

async function ArchitectureTelemetryContent() {
  const telemetry = await getArchitectureTelemetryData();

  const metrics = [
    {
      label: "KARYA TERBIT",
      value: telemetry.publishedProjectsCount,
      note: `${telemetry.publicRepoProjectsCount} publik · ${telemetry.restrictedRepoProjectsCount} akses terbatas`,
      Icon: Layers,
    },
    {
      label: "VOTE TERVALIDASI",
      value: telemetry.validatedVoteSum,
      note: `${telemetry.flaggedBotBatchCount} batch bot/tidak valid difilter`,
      Icon: Activity,
    },
    {
      label: "JEJAK KETERKAITAN",
      value: telemetry.publishedLineageCount,
      note: "Relasi asiklik antar karya PUBLISHED",
      Icon: GitBranch,
    },
    {
      label: "PENGHARGAAN & GITBADGE",
      value: telemetry.curatedAwardsCount + telemetry.activePublishedBadgesCount,
      note: `${telemetry.curatedAwardsCount} nominasi · ${telemetry.activePublishedBadgesCount} badge aktif`,
      Icon: Award,
    },
  ];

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
          <span className="inline-flex items-center gap-2 border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[9px] tracking-[0.14em] text-emerald-200">
            <Terminal aria-hidden="true" className="h-3.5 w-3.5" />
            SYSTEM ARCHITECTURE // TELEMETRY
          </span>
        </div>

        <header className="border-b border-[#f2eeda]/15 pb-10">
          <p className="text-[10px] tracking-[0.16em] text-[#ee6436]">
            BLUEPRINT & LIVE OBSERVATORY
          </p>
          <h1 className="mt-4 font-[SCHABO,sans-serif] text-[clamp(3.2rem,7.5vw,6.2rem)] uppercase leading-[0.88] tracking-tight">
            Arsitektur & Terminal
          </h1>
          <p className="mt-4 max-w-3xl text-sm normal-case leading-6 text-[#aaa79b]">
            Gambaran menyeluruh mengenai bagaimana Hall of Legacy menjaga
            integritas arsip akademik: mulai dari kontrol akses berbasis peran,
            privasi repositori, graf keterkaitan asiklik, hingga pencatatan vote
            anti-bot dan penyajian GitBadge SVG.
          </p>
        </header>

        {/* Live Telemetry Grid */}
        <section
          aria-label="Telemetri ekosistem publik"
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {metrics.map(({ label, value, note, Icon }) => (
            <div
              className="border border-[#f2eeda]/12 bg-[#191919] p-5"
              key={label}
            >
              <div className="flex items-center justify-between gap-2 text-[9px] tracking-[0.14em] text-[#ee6436]">
                <span>{label}</span>
                <Icon aria-hidden="true" className="h-3.5 w-3.5" />
              </div>
              <p className="mt-3 font-[SCHABO,sans-serif] text-5xl leading-none text-[#f2eeda]">
                {value}
              </p>
              <p className="mt-2.5 text-xs normal-case text-[#8c8a7f]">
                {note}
              </p>
            </div>
          ))}
        </section>

        {/* 4-Stage Pipeline */}
        <section aria-label="Alur arsitektur kurasi" className="mt-12">
          <div className="mb-5 flex items-center justify-between gap-4 border-b border-white/10 pb-3">
            <h2 className="font-[SCHABO,sans-serif] text-3xl uppercase">
              Alur Verifikasi & Kurasi
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-[#8c8a7f]">
              <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-emerald-300" />
              TRANSACTIONAL & ROLE-GUARDED
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {PIPELINE_STAGES.map((stage) => (
              <article
                className="border border-[#f2eeda]/12 bg-[#191919] p-6"
                key={stage.code}
              >
                <p className="text-[10px] tracking-[0.14em] text-[#e2a66f]">
                  {stage.code}
                </p>
                <h3 className="mt-2 font-[SCHABO,sans-serif] text-2xl uppercase text-[#f2eeda]">
                  {stage.title}
                </h3>
                <p className="mt-3 text-sm normal-case leading-6 text-[#aaa79b]">
                  {stage.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Public Terminal / Endpoints Directory */}
        <section
          aria-label="Direktori terminal publik"
          className="mt-12 border border-[#f2eeda]/12 bg-[#191919] p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-amber-300">
            <BadgeCheck aria-hidden="true" className="h-3.5 w-3.5" />
            PINTU EKSPLORASI PUBLIK
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { href: "/hall-of-legacy", label: "Katalog Karya" },
              { href: "/tech-stack", label: "Tech Stack Atlas" },
              { href: "/leaderboard", label: "Leaderboard Karya" },
              { href: "/pilar-it", label: "Pilar Teknologi IT" },
            ].map((item) => (
              <Link
                className="group flex items-center justify-between border border-white/12 bg-[#141414] px-4 py-3 text-xs tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
                href={item.href}
                key={item.href}
              >
                <span>{item.label.toUpperCase()}</span>
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function ArsitekturTerminalPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#141414] px-5 pt-36 text-xs tracking-[0.14em] text-[#aaa79b]">
          MEMUAT TELEMETRI ARSITEKTUR...
        </main>
      }
    >
      <ArchitectureTelemetryContent />
    </Suspense>
  );
}

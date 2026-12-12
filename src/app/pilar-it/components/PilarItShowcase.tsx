"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Cpu,
  Database,
  FolderKanban,
  Heart,
  Lock,
  Radio,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  PROJECT_TYPE_LABELS,
  REPO_ACCESS_LABELS,
  STUDY_LEVEL_LABELS,
} from "@/lib/public-projects/constants";
import type {
  ItPillarId,
  PilarItOverviewData,
} from "@/lib/public-projects/pilar-it";

const PLATFORM_PILLARS = [
  {
    code: "01",
    label: "Ruang Koleksi",
    title: "Vault",
    description:
      "Repositori hidup karya mahasiswa lintas angkatan dari tugas kuliah, kompetisi, kerja praktik, riset, hingga skripsi.",
    href: "/hall-of-legacy",
    cta: "JELAJAHI VAULT",
    Icon: FolderKanban,
  },
  {
    code: "02",
    label: "Peta Teknologi",
    title: "Radar",
    description:
      "Pemetaan bahasa pemrograman, framework, database, dan infrastruktur yang berkembang dari satu angkatan ke angkatan berikutnya.",
    href: "/tech-stack",
    cta: "BUKA TECH STACK",
    Icon: Radio,
  },
  {
    code: "03",
    label: "Apresiasi Karya",
    title: "Vote",
    description:
      "Kurasi terverifikasi oleh dosen pembimbing serta ruang apresiasi komunitas untuk merayakan dampak dan kualitas rekayasa.",
    href: "/hall-of-legacy",
    cta: "LIHAT KARYA TERBIT",
    Icon: Heart,
  },
  {
    code: "04",
    label: "Jejak Generasi",
    title: "Legacy",
    description:
      "Dokumentasi perjalanan inovasi prodi agar arsitektur, pembelajaran, dan referensi teknis dapat diteruskan ke generasi baru.",
    href: "/inisiatif-proyek",
    cta: "AJUKAN KARYA",
    Icon: Sparkles,
  },
] as const;

const REPO_GOVERNANCE_RULES = [
  {
    access: "OPEN_SOURCE" as const,
    policy: "Publik Penuh",
    detail:
      "URL repositori, lisensi open source, demo langsung, dan video demo ditampilkan terbuka bagi komunitas.",
  },
  {
    access: "SOURCE_AVAILABLE" as const,
    policy: "Terbuka Terbatas",
    detail:
      "Tautan sumber dan demo dipublikasikan sebagai bahan belajar dengan ketentuan penggunaan ulang dari pembuat.",
  },
  {
    access: "PRIVATE" as const,
    policy: "Metadata Terkurasi",
    detail:
      "Tautan repositori, demo, dan diagram teknis disembunyikan otomatis. Hanya deskripsi dan tech stack yang tampil.",
  },
  {
    access: "INTERNAL_RESTRICTED" as const,
    policy: "Akses Terbatas Kampus / Mitra",
    detail:
      "Melindungi sistem produksi internal atau mitra industri agar kredensial dan arsitektur sensitif tetap aman.",
  },
] as const;

export default function PilarItShowcase({
  data,
}: {
  data: PilarItOverviewData;
}) {
  const [activePillarId, setActivePillarId] =
    useState<ItPillarId>("cloud-security");

  const activePillar =
    data.pillars.find((pillar) => pillar.id === activePillarId) ??
    data.pillars[0];

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#141414] px-4 pb-20 pt-28 text-[#f2eeda] sm:px-8 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header className="border-b border-[#f2eeda]/15 pb-10 sm:pb-14">
          <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(16rem,0.7fr)] lg:items-start">
            <div>
              <p className="mb-4 text-[10px] tracking-[0.16em] text-[#ee6436]">
                FONDASI ARSITEKTUR // TEKNIK INFORMATIKA
              </p>
              <h1 className="font-[SCHABO,sans-serif] text-[clamp(4rem,11vw,9rem)] uppercase leading-[0.78] tracking-tight">
                Pilar
                <br />
                <span className="text-[#ee6436]">IT.</span>
              </h1>
            </div>
            <div className="flex w-full max-w-md flex-col gap-6 lg:justify-self-end">
              <div className="flex flex-wrap justify-end gap-3">
                <Link
                  className="inline-flex min-h-10 items-center gap-2 border border-white/15 px-4 text-[9px] tracking-[0.12em] text-[#d8d4c2] transition-colors hover:border-[#f2eeda] hover:text-white"
                  href="/tech-stack"
                >
                  PETA TECH STACK
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
                <Link
                  className="inline-flex min-h-10 items-center gap-2 border border-[#ee6436]/50 px-4 text-[9px] tracking-[0.12em] text-[#ff936d] transition-colors hover:bg-[#ee6436] hover:text-[#141414]"
                  href="/hall-of-legacy"
                >
                  ARSIP KARYA
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              </div>
              <p className="text-sm normal-case leading-7 text-[#b8b5a8]">
                Dua pilar rekayasa utama yang menopang ekosistem Hall of Legacy:
                infrastruktur cloud &amp; keamanan siber serta kecerdasan buatan
                &amp; komputasi berkinerja tinggi.
              </p>
            </div>
          </div>
        </header>

        {/* Live Telemetry Strip */}
        <section
          aria-label="Telemetri karya terbit"
          className="grid border-b border-[#f2eeda]/15 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="border-b border-[#f2eeda]/12 py-5 sm:border-r sm:pr-6 lg:border-b-0">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              PROYEK TERBIT
            </p>
            <p className="mt-2 font-[SCHABO,sans-serif] text-4xl">
              {String(data.stats.publishedProjects).padStart(2, "0")}
            </p>
          </div>
          <div className="border-b border-[#f2eeda]/12 py-5 sm:px-6 lg:border-r lg:border-b-0">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              ANGKATAN TERWAKILI
            </p>
            <p className="mt-2 font-[SCHABO,sans-serif] text-4xl">
              {String(data.stats.cohorts).padStart(2, "0")}
            </p>
          </div>
          <div className="border-b border-[#f2eeda]/12 py-5 sm:border-r sm:border-b-0 sm:pr-6 lg:px-6">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              TEKNOLOGI AKTIF
            </p>
            <p className="mt-2 font-[SCHABO,sans-serif] text-4xl text-[#ee6436]">
              {String(data.stats.usedTechnologies).padStart(2, "0")}
            </p>
          </div>
          <div className="py-5 sm:pl-6">
            <p className="text-[9px] tracking-[0.14em] text-[#8c8a7f]">
              JENIS KARYA
            </p>
            <p className="mt-2 font-[SCHABO,sans-serif] text-4xl">
              {String(data.stats.projectTypes).padStart(2, "0")}
            </p>
          </div>
        </section>

        {/* Interactive Core IT Pillars */}
        <section aria-label="Dua pilar utama teknologi" className="py-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
                01 // DUA PILAR REKAYASA UTAMA
              </p>
              <h2 className="mt-2 font-[SCHABO,sans-serif] text-4xl uppercase leading-none sm:text-5xl">
                Fokus Teknologi Inti
              </h2>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Pilih pilar teknologi"
            >
              {data.pillars.map((pillar) => {
                const isSelected = pillar.id === activePillar.id;
                const Icon = pillar.id === "cloud-security" ? ShieldCheck : Cpu;
                return (
                  <button
                    aria-selected={isSelected}
                    className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2.5 text-[10px] tracking-[0.12em] transition-colors ${
                      isSelected
                        ? "border-[#ee6436] bg-[#ee6436] text-[#141414] font-semibold"
                        : "border-white/15 bg-[#191919] text-[#d8d4c2] hover:border-[#f2eeda]/45 hover:text-white"
                    }`}
                    key={pillar.id}
                    onClick={() => setActivePillarId(pillar.id)}
                    role="tab"
                    type="button"
                  >
                    <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                    {pillar.code} ·{" "}
                    {pillar.id === "cloud-security"
                      ? "CLOUD & KEAMANAN"
                      : "AI & KOMPUTASI"}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="border border-[#f2eeda]/15 bg-[#191919] p-6 sm:p-9"
            role="tabpanel"
          >
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.9fr)] lg:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-[10px] tracking-[0.14em]">
                  <span className="border border-[#ee6436]/40 bg-[#ee6436]/12 px-3 py-1 text-[#ff9a77]">
                    {activePillar.code}
                  </span>
                  <span className="text-[#8c8a7f]">
                    {activePillar.subtitle.toUpperCase()}
                  </span>
                </div>

                <h3 className="mt-5 font-[SCHABO,sans-serif] text-4xl uppercase leading-[0.92] text-[#f2eeda] sm:text-6xl">
                  {activePillar.title}
                </h3>

                <p className="mt-4 max-w-2xl text-sm normal-case leading-7 text-[#c8c4b5]">
                  {activePillar.summary}
                </p>

                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  {activePillar.principles.map((principle) => (
                    <div
                      className="border border-white/10 bg-[#141414] p-5"
                      key={principle.title}
                    >
                      <p className="relative pl-4 text-xs font-semibold normal-case text-[#f2eeda] before:absolute before:left-0 before:top-1/2 before:h-[0.4rem] before:w-[0.4rem] before:-translate-y-1/2 before:rounded-full before:bg-[#ee6436] before:content-['']">
                        {principle.title}
                      </p>
                      <p className="mt-2.5 text-xs normal-case leading-6 text-[#8c8a7f]">
                        {principle.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column inside Pillar Panel: Tech + Related Published Projects */}
              <div className="space-y-6">
                <div className="border border-white/10 bg-[#141414] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
                      TEKNOLOGI PENDUKUNG
                    </p>
                    <Link
                      className="text-[9px] tracking-[0.12em] text-[#8c8a7f] hover:text-white"
                      href="/tech-stack"
                    >
                      SEMUA STACK →
                    </Link>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {activePillar.technologies.map((tech) => (
                      <Link
                        className="inline-flex items-center gap-2 border border-[#f2eeda]/15 bg-[#1b1b1b] px-3 py-1.5 text-xs normal-case text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
                        href={`/tech-stack?tech=${encodeURIComponent(tech.slug)}`}
                        key={tech.slug}
                      >
                        <span>{tech.name}</span>
                        {tech.projectCount > 0 && (
                          <span className="text-[10px] text-[#ee6436]">
                            {tech.projectCount}
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="border border-white/10 bg-[#141414] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
                      KARYA TERBIT TERKAIT
                    </p>
                    <span className="text-[9px] tracking-[0.12em] text-[#8c8a7f]">
                      {activePillar.relatedProjects.length} KARYA
                    </span>
                  </div>

                  {activePillar.relatedProjects.length > 0 ? (
                    <ul className="mt-4 space-y-3">
                      {activePillar.relatedProjects.map((project) => (
                        <li
                          className="border border-white/10 bg-[#181818] p-3.5 transition-colors hover:border-[#ee6436]/50"
                          key={project.id}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[9px] tracking-[0.1em] text-[#8c8a7f]">
                                {PROJECT_TYPE_LABELS[
                                  project.projectType
                                ].toUpperCase()}{" "}
                                · {STUDY_LEVEL_LABELS[project.studyLevel].toUpperCase()}{" "}
                                · {project.angkatan}
                              </p>
                              <p className="mt-1 truncate text-sm font-medium normal-case text-[#f2eeda]">
                                {project.title}
                              </p>
                            </div>
                            <Link
                              className="inline-flex shrink-0 items-center gap-1 border border-[#f2eeda]/20 px-2.5 py-1 text-[9px] tracking-[0.1em] text-[#f2eeda] hover:border-[#ee6436] hover:bg-[#ee6436] hover:text-[#141414]"
                              href={`/hall-of-legacy/${encodeURIComponent(project.slug)}`}
                            >
                              DETAIL
                              <ArrowUpRight
                                aria-hidden="true"
                                className="h-3 w-3"
                              />
                            </Link>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="mt-4 border border-dashed border-white/12 p-4 text-xs normal-case leading-6 text-[#8c8a7f]">
                      Belum ada karya terbit yang cocok pada pilar ini.
                      <Link
                        className="mt-3 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[#ff9a77] hover:text-white"
                        href="/inisiatif-proyek"
                      >
                        Ajukan karya pertama
                        <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Platform Pillars */}
        <section
          aria-label="Empat ruang utama Hall of Legacy"
          className="border-t border-[#f2eeda]/15 py-12"
        >
          <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
            02 // EMPAT RUANG EKOSISTEM
          </p>
          <h2 className="mt-2 font-[SCHABO,sans-serif] text-4xl uppercase leading-none sm:text-5xl">
            Vault · Radar · Vote · Legacy
          </h2>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PLATFORM_PILLARS.map(({ code, label, title, description, href, cta, Icon }) => (
              <div
                className="flex flex-col justify-between rounded-lg border border-[#f2eeda]/15 bg-[#262626] p-6"
                key={title}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="relative pl-4 text-[10px] tracking-[0.12em] text-[#c8c4b5] before:absolute before:left-0 before:top-1/2 before:h-[0.45rem] before:w-[0.45rem] before:-translate-y-1/2 before:rounded-full before:bg-[#ee6436] before:content-['']">
                      {code} · {label}
                    </p>
                    <Icon aria-hidden="true" className="h-4 w-4 text-[#ee6436]" />
                  </div>
                  <h3 className="mt-4 font-[SCHABO,sans-serif] text-5xl uppercase leading-[0.88]">
                    {title}
                  </h3>
                  <p className="mt-4 text-xs normal-case leading-6 text-[#c8c4b5]">
                    {description}
                  </p>
                </div>
                <Link
                  className="mt-6 inline-flex w-fit items-center gap-1.5 border border-[#f2eeda]/20 bg-[#141414] px-3.5 py-2 text-[9px] tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:bg-[#ee6436] hover:text-[#141414]"
                  href={href}
                >
                  {cta}
                  <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Repository Access & Security Governance */}
        <section
          aria-label="Standar privasi dan tata kelola repositori"
          className="border-t border-[#f2eeda]/15 pt-12"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#ee6436]">
                <Lock aria-hidden="true" className="h-3.5 w-3.5" />
                03 // TATA KELOLA AKSES & PRIVASI KODE
              </p>
              <h2 className="mt-2 font-[SCHABO,sans-serif] text-4xl uppercase leading-none sm:text-5xl">
                Standar Keamanan Publikasi
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 border border-white/15 bg-[#191919] px-3.5 py-2 text-[10px] tracking-[0.12em] text-[#8c8a7f]">
              <Database aria-hidden="true" className="h-3.5 w-3.5 text-[#ee6436]" />
              VERIFIKASI BERLAPIS DOSEN &amp; MODERATOR
            </span>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {REPO_GOVERNANCE_RULES.map((rule) => (
              <div
                className="border border-white/12 bg-[#181818] p-5"
                key={rule.access}
              >
                <span className="inline-block border border-white/15 bg-[#141414] px-2.5 py-1 text-[9px] tracking-[0.12em] text-[#f2eeda]">
                  {REPO_ACCESS_LABELS[rule.access]}
                </span>
                <p className="mt-4 text-sm font-semibold normal-case text-[#ff9a77]">
                  {rule.policy}
                </p>
                <p className="mt-2 text-xs normal-case leading-6 text-[#8c8a7f]">
                  {rule.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

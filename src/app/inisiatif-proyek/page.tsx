import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { getServerSessionFromHeaders } from "@/lib/auth/server";
import { prisma } from "@/lib/database/prisma";
import ProjectSubmissionForm from "./components/ProjectSubmissionForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Inisiasi Proyek",
  description:
    "Ajukan karya dan proyek mahasiswa untuk dikurasi di Hall of Legacy.",
};

async function ProjectInitiationContent() {
  const session = await getServerSessionFromHeaders();
  if (!session?.user?.id) {
    redirect("/login?redirect=/inisiatif-proyek");
  }

  const creator = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, angkatan: true },
  });
  if (!creator) {
    redirect("/login?redirect=/inisiatif-proyek");
  }

  if (creator.role !== UserRole.STUDENT) {
    return (
      <main className="relative isolate grid min-h-screen place-items-center overflow-hidden bg-[#141414] px-5 py-24 text-[#f2eeda] sm:px-8">
        <div className="w-full max-w-3xl border border-[#ee6436]/30 bg-[#1a1a1a] p-8 sm:p-12">
          <p className="text-xs tracking-[0.18em] text-[#ee6436]">
            AKSES TERBATAS // STUDENT PORTAL
          </p>
          <h1 className="mt-4 font-[SCHABO,sans-serif] text-5xl uppercase sm:text-7xl">
            Khusus Mahasiswa
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-[#b8b5a8]">
            Pengajuan proyek hanya tersedia untuk akun mahasiswa. Hubungi
            administrator jika role akun Anda perlu diperbarui.
          </p>
          <Link
            className="mt-8 inline-flex border border-[#f2eeda]/20 px-5 py-3 text-xs tracking-[0.12em] transition-colors hover:border-[#ee6436] hover:text-[#ee6436]"
            href="/"
          >
            KEMBALI KE BERANDA
          </Link>
        </div>
      </main>
    );
  }

  if (creator.angkatan === null) {
    redirect("/lengkapi-profil?redirect=/inisiatif-proyek");
  }

  return <ProjectSubmissionForm creatorAngkatan={creator.angkatan} />;
}

export default function ProjectInitiationPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#141414] px-5 pt-36 text-xs tracking-[0.14em] text-[#aaa79b]">
          MEMVERIFIKASI AKSES...
        </main>
      }
    >
      <ProjectInitiationContent />
    </Suspense>
  );
}

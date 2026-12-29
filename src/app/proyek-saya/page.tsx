import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { getServerSessionFromHeaders } from "@/lib/auth/server";
import { prisma } from "@/lib/database/prisma";
import StudentProjectsConsole from "./StudentProjectsConsole";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Proyek Saya",
  description: "Pantau status pengajuan dan revisi proyek Anda.",
};

async function MyProjectsContent() {
  const session = await getServerSessionFromHeaders();
  if (!session?.user?.id) {
    redirect("/login?redirect=/proyek-saya");
  }

  const student = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });
  if (!student) {
    redirect("/login?redirect=/proyek-saya");
  }

  if (student.role !== UserRole.STUDENT) {
    return (
      <main className="min-h-screen bg-[#141414] px-5 pb-20 pt-32 text-[#f2eeda] sm:px-8">
        <div className="mx-auto max-w-3xl border border-[#ee6436]/30 bg-[#1a1a1a] p-8 sm:p-12">
          <p className="text-xs tracking-[0.18em] text-[#ee6436]">
            AKSES TERBATAS // STUDENT PORTAL
          </p>
          <h1 className="mt-4 font-[SCHABO,sans-serif] text-5xl uppercase sm:text-7xl">
            Khusus Mahasiswa
          </h1>
          <p className="mt-5 text-sm leading-7 text-[#b8b5a8]">
            Pelacakan pengajuan hanya tersedia untuk akun mahasiswa.
          </p>
          <Link
            className="mt-8 inline-flex border border-[#f2eeda]/20 px-5 py-3 text-xs tracking-[0.12em] hover:border-[#ee6436] hover:text-[#ee6436]"
            href="/"
          >
            KEMBALI KE BERANDA
          </Link>
        </div>
      </main>
    );
  }

  return <StudentProjectsConsole />;
}

export default function MyProjectsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#141414] px-5 pt-36 text-xs tracking-[0.14em] text-[#aaa79b]">
          MEMVERIFIKASI AKSES...
        </main>
      }
    >
      <MyProjectsContent />
    </Suspense>
  );
}

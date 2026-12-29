import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import {
  getAuthoritativeUser,
  getServerSessionFromHeaders,
} from "@/lib/auth/server";
import AcademicTermConsole from "./components/AcademicTermConsole";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Term Akademik",
  description: "Kelola term akademik untuk pengajuan proyek Hall of Legacy.",
};

async function AcademicTermsContent() {
  const session = await getServerSessionFromHeaders();
  if (!session?.user?.id) {
    redirect("/login?redirect=/admin/academic-terms");
  }

  const actor = await getAuthoritativeUser(session.user.id);
  if (!actor) {
    redirect("/login?redirect=/admin/academic-terms");
  }

  if (actor.role !== UserRole.ADMIN) {
    return (
      <main className="min-h-screen bg-[#141414] px-5 pb-20 pt-32 text-[#f2eeda] sm:px-8">
        <div className="mx-auto max-w-2xl border border-red-400/30 bg-[#1a1a1a] p-8">
          <p className="text-xs tracking-[0.16em] text-red-400">
            403 // AKSES TERBATAS
          </p>
          <h1 className="mt-4 font-[SCHABO,sans-serif] text-5xl uppercase">
            Khusus Administrator
          </h1>
          <p className="mt-4 text-sm normal-case leading-6 text-[#b8b5a8]">
            Hanya administrator yang dapat mengelola term akademik.
          </p>
          <Link
            className="mt-7 inline-flex border border-[#f2eeda]/20 px-5 py-3 text-xs tracking-[0.12em] hover:border-[#ee6436] hover:text-[#ee6436]"
            href="/"
          >
            KEMBALI KE BERANDA
          </Link>
        </div>
      </main>
    );
  }

  return <AcademicTermConsole />;
}

export default function AcademicTermsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#141414] px-5 pt-36 text-xs tracking-[0.14em] text-[#aaa79b]">
          MEMVERIFIKASI AKSES ADMIN...
        </main>
      }
    >
      <AcademicTermsContent />
    </Suspense>
  );
}

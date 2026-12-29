import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import "./admin.css";
import {
  getAuthoritativeUser,
  getServerSessionFromHeaders,
} from "@/lib/auth/server";
import AdminUserConsole from "./components/AdminUserConsole";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Admin & Manajemen User",
  description:
    "Panel administrasi dan manajemen akun pengguna Hall of Legacy Program Studi Teknik Informatika.",
};

function AdminLoadingShell() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#141414] px-4 text-[12px] uppercase text-[#f2eeda] font-[Geist_Mono,monospace]">
      <div className="flex flex-col items-center gap-3 text-[#8c8a7f]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#f2eeda]/20 border-t-[#ee6436]" />
        <p className="tracking-[0.14em]">MEMVERIFIKASI OTORISASI ADMIN...</p>
      </div>
    </main>
  );
}

async function AdminGate() {
  const session = await getServerSessionFromHeaders();
  if (!session?.user?.id) {
    redirect("/login?redirect=/admin");
  }

  const actor = await getAuthoritativeUser(session.user.id);
  if (!actor) {
    redirect("/login?redirect=/admin");
  }

  if (actor.role !== UserRole.ADMIN) {
    return (
      <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#141414] px-4 pt-24 pb-16 text-[12px] uppercase text-[#f2eeda] font-[Geist_Mono,monospace]">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.055)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
        />
        <div className="w-full max-w-lg rounded-xl border border-red-500/35 bg-[#181818] p-8 text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-red-500/40 bg-red-500/10 text-red-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <p className="text-[11px] tracking-[0.14em] text-red-400">
            403 // AKSES TERBATAS
          </p>
          <h1 className="mt-2 text-4xl font-medium uppercase leading-none font-[SCHABO,sans-serif]">
            Khusus Administrator
          </h1>
          <p className="mt-4 normal-case text-sm leading-relaxed text-[#8c8a7f] font-[Host_Grotesk,sans-serif]">
            Akun Anda ({actor.email}) memiliki role{" "}
            <span className="font-semibold text-[#f2eeda]">{actor.role}</span>{" "}
            dan tidak memiliki izin mengakses panel manajemen user.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-[#f2eeda]/20 bg-[#262626] px-5 py-3 text-[11px] font-semibold tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#f2eeda] hover:bg-[#f2eeda] hover:text-[#141414]"
            >
              <ArrowLeft className="h-4 w-4" />
              KEMBALI KE BERANDA
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <AdminUserConsole currentUserId={actor.id} currentUserName={actor.name} />
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoadingShell />}>
      <AdminGate />
    </Suspense>
  );
}

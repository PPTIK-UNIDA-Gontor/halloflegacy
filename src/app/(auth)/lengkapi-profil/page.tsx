import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import "../auth.css";
import { getServerSessionFromHeaders } from "@/lib/auth/server";
import { resolveSafeRedirectTarget } from "@/lib/auth/onboarding";
import { prisma } from "@/lib/database/prisma";
import OnboardingWizard from "../components/OnboardingWizard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Lengkapi Profil",
  description:
    "Lengkapi informasi tahun masuk dan profil opsional akun Hall of Legacy Anda.",
};

async function OnboardingContent({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; invite?: string }>;
}) {
  const params = await searchParams;
  const session = await getServerSessionFromHeaders();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const [user, angkatas] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        angkatan: true,
        nimOrNidn: true,
        githubUsername: true,
      },
    }),
    prisma.angkatan.findMany({
      orderBy: { id: "desc" },
      select: { id: true },
    }),
  ]);

  if (!user) {
    redirect("/login");
  }

  return (
    <OnboardingWizard
      angkatanOptions={angkatas.map((row) => row.id)}
      initialAngkatan={user.angkatan}
      initialGithubUsername={user.githubUsername}
      initialNimOrNidn={user.nimOrNidn}
      inviteToken={params.invite ?? null}
      redirectParam={resolveSafeRedirectTarget(params.redirect ?? null)}
      userName={user.name}
    />
  );
}

export default function CompleteProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; invite?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#141414]" aria-hidden="true" />
      }
    >
      <OnboardingContent searchParams={searchParams} />
    </Suspense>
  );
}

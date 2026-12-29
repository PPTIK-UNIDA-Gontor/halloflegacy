import { Suspense } from "react";
import type { Metadata } from "next";
import { LeaderboardView } from "@/components/ranking/LeaderboardView";
import { getPublicLeaderboard } from "@/lib/ranking/service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Leaderboard Karya",
  description:
    "Peringkat karya terbit Hall of Legacy berdasarkan vote tervalidasi untuk scope global dan periode.",
};

async function LeaderboardContent({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string; period?: string }>;
}) {
  const params = await searchParams;
  const data = await getPublicLeaderboard({
    scopeType: params.scope,
    periodId: params.period,
  });

  return <LeaderboardView data={data} />;
}

export default function LeaderboardPage(props: PageProps<"/leaderboard">) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#141414] px-5 pt-36 text-xs tracking-[0.14em] text-[#aaa79b]">
          MEMUAT LEADERBOARD KARYA...
        </main>
      }
    >
      <LeaderboardContent searchParams={props.searchParams} />
    </Suspense>
  );
}

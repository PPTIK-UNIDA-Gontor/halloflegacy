import { Suspense } from "react";
import type { Metadata } from "next";
import { LeaderboardView } from "@/components/ranking/LeaderboardView";
import { LeaderboardSkeleton } from "@/components/skeletons";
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
    <Suspense fallback={<LeaderboardSkeleton />}>
      <LeaderboardContent searchParams={props.searchParams} />
    </Suspense>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { PilarItSkeleton } from "@/components/skeletons";
import { getPilarItOverview } from "@/lib/public-projects/pilar-it/server";
import PilarItShowcase from "./components/PilarItShowcase";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Pilar IT",
  description:
    "Kenali dua pilar teknologi Hall of Legacy: infrastruktur cloud dan keamanan siber, serta AI dan komputasi berkinerja tinggi.",
};

async function PilarItContent() {
  const data = await getPilarItOverview();
  return <PilarItShowcase data={data} />;
}

export default function PilarItPage() {
  return (
    <Suspense fallback={<PilarItSkeleton />}>
      <PilarItContent />
    </Suspense>
  );
}

import { Suspense } from "react";
import "./home.css";
import ContactSection from "./components/ContactSection";
import Introduction from "./components/Introduction";
import ProjectShowcase from "./components/ProjectShowcase";
import ObservatoryHero from "./components/ObservatoryHero";
import RevealObserver from "./components/RevealObserver";
import Preloader from "@/components/Preloader";
import { getPublicSystemNominations } from "@/lib/public-projects/service";

export const dynamic = "force-dynamic";

async function AwardNominationsShowcase() {
  const nominations = await getPublicSystemNominations();
  return <ProjectShowcase nominations={nominations} />;
}

export default function HomePage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#141414] text-[12px] uppercase text-[#f2eeda] font-[Geist_Mono,monospace] [&_a]:text-inherit [&_a]:no-underline">
      <Preloader />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.055)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
      />
      <RevealObserver />
      <ObservatoryHero />
      <Introduction />
      <Suspense fallback={<ProjectShowcase loading />}>
        <AwardNominationsShowcase />
      </Suspense>
      <ContactSection />
    </main>
  );
}

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function CreatorNotFound() {
  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#141414] px-4 py-28 text-[#f2eeda] sm:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.045)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div className="w-full max-w-xl border border-[#f2eeda]/15 bg-[#191919] p-8 sm:p-10">
        <p className="text-[10px] tracking-[0.16em] text-[#ee6436]">
          404 // PROFIL KREATOR
        </p>
        <h1 className="mt-4 font-[SCHABO,sans-serif] text-5xl uppercase leading-[0.9] sm:text-6xl">
          Kreator Tidak Ditemukan
        </h1>
        <p className="mt-4 text-sm normal-case leading-6 text-[#b8b5a8]">
          Profil kreator yang Anda cari tidak tersedia atau belum memiliki karya
          terbit di Hall of Legacy.
        </p>
        <Link
          className="mt-7 inline-flex min-h-11 items-center gap-2 border border-[#ee6436]/50 px-5 text-[10px] tracking-[0.12em] text-[#ff9a77] transition-colors hover:bg-[#ee6436] hover:text-[#141414]"
          href="/hall-of-legacy"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          KEMBALI KE HALL OF LEGACY
        </Link>
      </div>
    </main>
  );
}

import Link from "next/link";
import { ArrowUpRight, Award } from "lucide-react";
import { ALL_AWARD_META } from "@/lib/projects/shared/awards";
import type { PublicHomeAwardHighlight } from "@/lib/public-projects/project/types";

export default function ProjectShowcase({
  nominations = [],
  loading = false,
}: {
  nominations?: PublicHomeAwardHighlight[];
  loading?: boolean;
}) {
  return (
    <>
      <section className="grid place-items-center px-6 pt-12 pb-6 text-center max-[600px]:pt-8 max-[600px]:pb-4">
        <h2
          className="translate-y-7 text-[clamp(3rem,9vw,8rem)] font-medium uppercase leading-[0.95] tracking-[-0.03em] font-[SCHABO,sans-serif] opacity-0 transition-[transform,opacity] duration-700 [&.is-visible]:translate-y-0 [&.is-visible]:opacity-100"
          data-reveal
        >
          Award
          <br />
          Nominations
        </h2>
      </section>

      <section
        aria-label="Penghargaan dan nominasi kurasi Hall of Legacy"
        className="mx-auto w-[calc(100%-3rem)] max-w-7xl pt-4 pb-24 max-[600px]:w-[calc(100%-2rem)] max-[600px]:pt-2 max-[600px]:pb-16"
      >
        {loading ? (
          <div className="border border-[#f2eeda]/15 bg-[#191919] p-10 text-center text-xs tracking-[0.14em] text-[#aaa79b]">
            MEMUAT PENGHARGAAN TERKURASI...
          </div>
        ) : nominations.length === 0 ? (
          <div className="border border-dashed border-[#f2eeda]/20 bg-[#191919] p-10 text-center">
            <p className="text-[10px] tracking-[0.16em] text-amber-300">
              BELUM ADA PENGHARGAAN KURASI
            </p>
            <p className="mt-3 text-sm normal-case text-[#aaa79b]">
              Penghargaan terkurasi untuk karya mahasiswa terbaik akan tampil di
              sini setelah ditetapkan oleh moderator atau admin.
            </p>
            <Link
              className="mt-6 inline-flex items-center gap-2 border border-[#f2eeda]/25 px-5 py-2.5 text-[10px] tracking-[0.14em] text-[#f2eeda] transition-colors hover:border-[#ee6436] hover:text-[#ff9a77]"
              href="/hall-of-legacy"
            >
              JELAJAHI HALL OF LEGACY
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-6 max-[960px]:grid-cols-2 max-[600px]:grid-cols-1 max-[600px]:gap-4">
            {nominations.map((item, index) => {
              const meta = ALL_AWARD_META[item.awardType];
              return (
                <Link
                  className="group flex flex-col justify-between gap-6 rounded-lg bg-[#f2eeda] p-8 text-[#141414] transition-transform duration-300 hover:-translate-y-2 max-[600px]:gap-4 max-[600px]:p-6"
                  href={`/hall-of-legacy/${encodeURIComponent(item.project.slug)}`}
                  key={item.id}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[11px] tracking-[0.14em] text-[#5c594e]">
                        {String(index + 1).padStart(2, "0")} /{" "}
                        {String(nominations.length).padStart(2, "0")}
                      </p>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 text-[#5c594e] transition-colors group-hover:text-[#9e3f1f]"
                      />
                    </div>

                    <div className="mt-5 inline-flex items-center gap-1.5 border border-[#141414]/20 bg-[#141414]/6 px-2.5 py-1 text-[10px] tracking-[0.12em] text-[#9e3f1f]">
                      <Award aria-hidden="true" className="h-3 w-3" />
                      {meta.label}
                    </div>

                    <h3 className="mt-4 font-[SCHABO,sans-serif] text-[clamp(1.65rem,2.6vw,2.4rem)] font-medium uppercase leading-[0.98] text-[#141414] group-hover:text-[#9e3f1f]">
                      {item.project.title}
                    </h3>

                    <p className="mt-2 text-[10px] tracking-[0.12em] text-[#5c594e]">
                      ANGKATAN {item.project.angkatan} ·{" "}
                      {item.project.academicTermLabel}
                    </p>
                  </div>

                  <div className="border-t border-[#141414]/15 pt-4">
                    <p className="text-xs normal-case leading-5 text-[#38362f]">
                      {item.notes ?? meta.description}
                    </p>
                    {item.periodLabel && (
                      <p className="mt-3 text-[10px] tracking-[0.12em] text-[#5c594e]">
                        [ PERIODE: {item.periodLabel} ]
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

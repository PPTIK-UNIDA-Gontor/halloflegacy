"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

export default function CtaSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;

      // 1. Logo Animation (Scale dari 0 ke 1)
      gsap.fromTo(
        ".cta-logo",
        { scale: 0 },
        {
          scale: 1,
          duration: 0.5,
          ease: "power1.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 25%",
            toggleActions: "play reverse play reverse",
          },
        },
      );

      // 2. Copy Text Line Reveal Animation
      const copyText = sectionRef.current.querySelector(".bodyCopy");
      if (copyText) {
        const split = new SplitText(copyText, {
          type: "lines",
          linesClass: "line",
        });

        split.lines.forEach((line) => {
          const mask = document.createElement("div");
          mask.className =
            "line-mask relative overflow-hidden flex justify-center w-full";
          line.parentNode?.insertBefore(mask, line);
          mask.appendChild(line);
        });

        gsap.fromTo(
          split.lines,
          { yPercent: 100 },
          {
            yPercent: 0,
            duration: 0.5,
            ease: "power1.out",
            stagger: 0.1,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 25%",
              toggleActions: "play reverse play reverse",
            },
          },
        );
      }

      // 3. Button Fade In Animation
      const btn = sectionRef.current.querySelector(".cta-btn-link");
      if (btn) {
        gsap.fromTo(
          btn,
          { y: 25, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            ease: "power1.out",
            delay: 0.3,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 25%",
              toggleActions: "play reverse play reverse",
            },
          },
        );
      }

      // 4. Cards Scatter/Exploding Animation (Mengikuti logika CSS & JS asli)
      const rows = gsap.utils.toArray<HTMLElement>(".cta-row");
      const leftXValues = [-800, -900, -400];
      const rightXValues = [800, 900, 400];
      const leftRotationValues = [-30, -20, -35];
      const rightRotationValues = [30, 20, 35];
      const yValues = [100, -150, -400];

      rows.forEach((row, index) => {
        const cardLeft = row.querySelector(".cta-card-left");
        const cardRight = row.querySelector(".cta-card-right");

        if (cardLeft && cardRight) {
          gsap.to([cardLeft, cardRight], {
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top center",
              end: "150% bottom",
              scrub: true,
              onUpdate: (self) => {
                const progress = self.progress;
                // Menerapkan transformasi transformasi koordinat persis seperti fungsi asli kamu
                gsap.set(cardLeft, {
                  x: progress * leftXValues[index],
                  y: progress * yValues[index],
                  rotation: progress * leftRotationValues[index],
                });
                gsap.set(cardRight, {
                  x: progress * rightXValues[index],
                  y: progress * yValues[index],
                  rotation: progress * rightRotationValues[index],
                });
              },
            },
          });
        }
      });

      ScrollTrigger.refresh();
    }, containerRef);

    const handleLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", handleLoad);

    return () => {
      ctx.revert();
      window.removeEventListener("load", handleLoad);
    };
  }, []);

  const rowsData = [
    { left: "/hero.jpg", right: "/hero.jpg" },
    { left: "/hero.jpg", right: "/hero.jpg" },
    { left: "/hero.jpg", right: "/hero.jpg" },
  ];

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden"
    >
      {/* SVG Gooey Filter yang dipanggil oleh class `.style-goo` */}
      <svg className="absolute hidden">
        <defs>
          <filter id="goo">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="10"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <section
        ref={sectionRef}
        className="cta relative flex w-full flex-col items-center justify-center pt-24 select-none"
      >
        <div className="cta-content absolute top-[40%] left-1/2 z-20 flex w-full max-w-xl -translate-x-1/2 -translate-y-1/2 flex-col items-center px-4 text-center">
          <div className="cta-logo mb-6 h-37.5 w-37.5 overflow-hidden">
            <Image
              src="/hero.jpg"
              alt="Hall Of Legacy Logo"
              width={150}
              height={150}
              className="object-contain"
              priority
            />
          </div>

          <div className="cta-copy my-6 w-full max-w-md p-6">
            <p className="bodyCopy text-sm leading-relaxed font-light tracking-wide text-[#b8b5a8] md:text-base">
              Punya karya, riset, atau proyek teknologi yang layak dikenal?
              Ajukan untuk diverifikasi dosen dan jadikan bagian dari Hall of
              Legacy.
            </p>
          </div>

          <div className="btn mt-4">
            <Link
              href="/inisiatif-proyek"
              className="cta-btn-link group relative inline-flex min-h-14 items-center justify-center gap-3 bg-[#ee6436] px-7 text-xs font-semibold tracking-[0.14em] text-[#141414] uppercase transition-colors hover:bg-[#ff8055]"
            >
              <span className="btn-line absolute inset-y-0 left-0 w-px scale-y-0 bg-white transition-transform group-hover:scale-y-100"></span>
              AJUKAN KARYA
            </Link>
          </div>
        </div>

        {/* Grid Row Kartu yang meledak/menyebar keluar saat scroll */}
        <div className="pointer-events-none z-10 flex w-full max-w-500 flex-col gap-6 px-6">
          {rowsData.map((row, index) => (
            <div
              key={index}
              className="cta-row flex w-full justify-center gap-6"
            >
              {/* Kartu Kiri */}
              <div
                className="cta-card cta-card-left style-goo max-w-150px relative h-90 flex-1 overflow-hidden rounded-[0.75em] will-change-transform md:max-w-none"
                style={{ filter: 'url("#goo")' }}
              >
                {/* Clip Path Sci-Fi diwarisi dari CSS asli */}
                <div
                  className="cta-card-frame relative h-full w-full bg-zinc-900"
                  style={{
                    clipPath:
                      "polygon(2rem 0px, calc(100% - 2rem) 0px, 100% 2rem, 100% calc(100% - 2rem), calc(100% - 2rem) 100%, 2rem 100%, 0px calc(100% - 2rem), 0px 2rem)",
                  }}
                >
                  <div className="cta-card-img absolute inset-0 h-full w-full">
                    <Image
                      src={row.left}
                      alt={`Cta Left ${index}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="cta-card-gradient absolute inset-0 z-10 bg-linear-to-t from-black/65 to-transparent"></div>
                </div>
              </div>

              {/* Kartu Kanan */}
              <div
                className="cta-card cta-card-right style-goo max-w-150px relative h-90 flex-1 overflow-hidden rounded-[0.75em] will-change-transform md:max-w-none"
                style={{ filter: 'url("#goo")' }}
              >
                <div
                  className="cta-card-frame relative h-full w-full bg-zinc-900"
                  style={{
                    clipPath:
                      "polygon(2rem 0px, calc(100% - 2rem) 0px, 100% 2rem, 100% calc(100% - 2rem), calc(100% - 2rem) 100%, 2rem 100%, 0px calc(100% - 2rem), 0px 2rem)",
                  }}
                >
                  <div className="cta-card-img absolute inset-0 h-full w-full">
                    <Image
                      src={row.right}
                      alt={`Cta Right ${index}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="cta-card-gradient absolute inset-0 z-10 bg-linear-to-t from-black/65 to-transparent"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

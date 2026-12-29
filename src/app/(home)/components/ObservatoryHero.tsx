"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export default function ObservatoryHero() {
  const [zoneTime, setZoneTime] = useState("--:--");

  useEffect(() => {
    const updateTime = () => {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(new Date());
      const hour = Number(parts.find((part) => part.type === "hour")?.value);
      const minute =
        parts.find((part) => part.type === "minute")?.value ?? "00";
      setZoneTime(`WIB __ ${String(hour).padStart(2, "0")}:${minute}`);
    };

    updateTime();
    const interval = window.setInterval(updateTime, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <section className="h-svh min-h-150 p-4 max-[600px]:min-h-170 max-[600px]:p-3">
      <div className="relative h-full w-full overflow-hidden bg-[#262626] [clip-path:polygon(4rem_0,calc(100%_-_4rem)_0,100%_4rem,100%_calc(100%_-_4rem),calc(100%_-_4rem)_100%,4rem_100%,0_calc(100%_-_4rem),0_4rem)] max-[1000px]:[clip-path:none] max-[600px]:rounded-lg">
        <Image
          alt="Visual latar ruang pamer Hall of Legacy"
          className="absolute animate-[home-hero-arrive_1.8s_cubic-bezier(0.2,0.7,0.2,1)_both] object-cover motion-reduce:animate-none"
          fill
          priority
          sizes="100vw"
          src="/hero.webp"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-1 bg-black/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-1 animate-[home-scan_30s_linear_infinite] [background:repeating-linear-gradient(to_bottom,rgba(242,238,218,0.09)_0,rgba(242,238,218,0.09)_1px,transparent_1px,transparent_9px)] max-[1000px]:hidden motion-reduce:animate-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-1 bg-[linear-gradient(0deg,rgba(0,0,0,0.82),transparent_70%)]"
        />
        <div className="absolute inset-0 z-2 flex flex-col justify-between px-[clamp(1rem,6vw,6rem)] pt-[clamp(5rem,9vw,8rem)] pb-[clamp(3rem,6vw,6rem)] max-[1000px]:items-center max-[1000px]:px-4 max-[1000px]:pt-24 max-[1000px]:pb-16 max-[1000px]:text-center">
          <div className="self-start rounded border border-[#f2eeda]/20 bg-[#f2eeda]/6 px-4 py-[0.65rem] backdrop-blur-md max-[1000px]:self-center">
            {zoneTime}
          </div>
          <h1 className="max-w-275 animate-[home-rise-in_900ms_250ms_both] text-[clamp(4.5rem,10.5vw,10rem)] font-medium uppercase leading-[0.98] tracking-[-0.02em] font-[SCHABO,sans-serif] motion-reduce:animate-none max-[1000px]:text-[clamp(4rem,12vw,8rem)] max-[600px]:text-[clamp(3.5rem,15vw,6rem)] max-[600px]:leading-[1.04] max-[600px]:tracking-normal">
            Hall of
            <br />
            Legacy
          </h1>
          <div className="flex items-end justify-between gap-8 max-[1000px]:justify-center">
            <p className="max-w-150 text-[clamp(1.05rem,1.15vw,1.35rem)] leading-[1.15] normal-case font-[Host_Grotesk,sans-serif] max-[1000px]:max-w-170 max-[600px]:text-[1.05rem]">
              Panggung portofolio hidup Teknik Informatika untuk merayakan
              karya, teknologi, dan perjalanan para kreator lintas angkatan.
              Temukan jejak yang dibangun dari proyek perkuliahan hingga
              penelitian dan produk nyata.
            </p>
            <div className="grid gap-3 text-right max-[1000px]:hidden">
              <p>Karya / Lintas Angkatan</p>
              <p>Ruang Apresiasi Teknik Informatika</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

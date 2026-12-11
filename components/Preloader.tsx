"use client";

import { createPortal } from "react-dom";
import { useEffect, useState } from "react";

const GRID_BLOCK_SIZE = 60;
const PRELOADER_STORAGE_KEY = "homePreloaderSeen";
const ringSizes = [210, 220, 230] as const;
const ringAnimations = [
  "animate-[preloader-spin_1s_linear_infinite] motion-reduce:animate-none",
  "animate-[preloader-spin_1.5s_linear_infinite_reverse] motion-reduce:animate-none",
  "animate-[preloader-spin_2s_linear_infinite] motion-reduce:animate-none",
] as const;

export default function Preloader() {
  const [visible, setVisible] = useState(false);
  const [animationOut, setAnimationOut] = useState(false);
  const [blocksOut, setBlocksOut] = useState(false);
  const [blockCount, setBlockCount] = useState(0);

  useEffect(() => {
    if (sessionStorage.getItem(PRELOADER_STORAGE_KEY) === "true") {
      return;
    }

    const previousOverflow = document.documentElement.style.overflow;
    let hideAnimationTimer: number | undefined;
    let hideBlocksTimer: number | undefined;
    let finishTimer: number | undefined;

    const updateGridSize = () => {
      const columns = Math.ceil(window.innerWidth / GRID_BLOCK_SIZE);
      const rows = Math.ceil(window.innerHeight / GRID_BLOCK_SIZE) + 1;
      setBlockCount(columns * rows);
    };

    const frameId = window.requestAnimationFrame(() => {
      updateGridSize();
      setVisible(true);
      hideAnimationTimer = window.setTimeout(
        () => setAnimationOut(true),
        2150,
      );
      hideBlocksTimer = window.setTimeout(() => setBlocksOut(true), 2450);
      finishTimer = window.setTimeout(() => {
        sessionStorage.setItem(PRELOADER_STORAGE_KEY, "true");
        setVisible(false);
        document.documentElement.style.overflow = previousOverflow;
      }, 3000);
    });

    document.documentElement.style.overflow = "hidden";
    window.addEventListener("resize", updateGridSize);

    return () => {
      window.cancelAnimationFrame(frameId);
      if (hideAnimationTimer !== undefined) {
        window.clearTimeout(hideAnimationTimer);
      }
      if (hideBlocksTimer !== undefined) {
        window.clearTimeout(hideBlocksTimer);
      }
      if (finishTimer !== undefined) {
        window.clearTimeout(finishTimer);
      }
      window.removeEventListener("resize", updateGridSize);
      document.documentElement.style.overflow = previousOverflow;
    };
  }, []);

  if (!visible) {
    return null;
  }

  return createPortal(
    <div
      aria-label="Menyiapkan Hall of Legacy"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-9999 h-svh w-full overflow-hidden"
      role="status"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 grid auto-rows-15 content-center justify-center grid-cols-[repeat(auto-fill,60px)]"
      >
        {Array.from({ length: blockCount }, (_, index) => (
          <span
            className={`h-15 w-15 bg-[#262626] will-change-opacity motion-reduce:animate-none ${blocksOut ? "animate-[preloader-uncover_50ms_ease-in-out_forwards]" : ""}`}
            key={index}
            style={{ animationDelay: `${((index * 37) % 500) / 1000}s` }}
          />
        ))}
      </div>
      <div
        aria-hidden="true"
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${animationOut ? "opacity-0" : "opacity-100"}`}
      >
        {ringSizes.map((size, index) => (
          <span
            className={`absolute rounded-full border-2 border-y-transparent border-red-500 ${ringAnimations[index]}`}
            key={size}
            style={{ width: size, height: size }}
          />
        ))}
        {[0.2, 1.2, 2.2].map((delay) => (
          <span
            className="absolute h-37.5 w-37.5 animate-[preloader-rotate_3s_linear_infinite] rounded-full border-2 border-red-500 motion-reduce:animate-none"
            key={delay}
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
        <p className="absolute bottom-24 animate-[preloader-blink_1s_ease-in-out_100ms_infinite] text-white opacity-0 motion-reduce:animate-none">
          Memasuki Hall of Legacy
        </p>
      </div>
    </div>,
    document.body,
  );
}

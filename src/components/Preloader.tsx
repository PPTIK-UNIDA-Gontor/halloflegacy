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
  const [grid, setGrid] = useState({ columns: 0, rows: 0 });

  useEffect(() => {
    if (sessionStorage.getItem(PRELOADER_STORAGE_KEY) === "true") {
      delete document.documentElement.dataset.preloader;
      return;
    }

    document.documentElement.dataset.preloader = "pending";

    const previousOverflow = document.documentElement.style.overflow;
    let hideAnimationTimer: number | undefined;
    let hideBlocksTimer: number | undefined;
    let finishTimer: number | undefined;
    let didUncover = false;

    const updateGridSize = () => {
      const width = document.documentElement.clientWidth || window.innerWidth;
      const height = document.documentElement.clientHeight || window.innerHeight;
      const columns = Math.max(1, Math.ceil(width / GRID_BLOCK_SIZE));
      const rows = Math.max(1, Math.ceil(height / GRID_BLOCK_SIZE));
      setGrid({ columns, rows });
    };

    const frameId = window.requestAnimationFrame(() => {
      updateGridSize();
      setVisible(true);
      hideAnimationTimer = window.setTimeout(
        () => setAnimationOut(true),
        2150,
      );
      hideBlocksTimer = window.setTimeout(() => {
        didUncover = true;
        delete document.documentElement.dataset.preloader;
        setBlocksOut(true);
      }, 2450);
      finishTimer = window.setTimeout(() => {
        sessionStorage.setItem(PRELOADER_STORAGE_KEY, "true");
        delete document.documentElement.dataset.preloader;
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
      // Keep the pre-paint curtain alive during React StrictMode's synthetic
      // dev cleanup->remount on "/"; only clear it if uncovering started,
      // preloader completed, or user navigated away from "/".
      if (
        didUncover ||
        sessionStorage.getItem(PRELOADER_STORAGE_KEY) === "true"
      ) {
        delete document.documentElement.dataset.preloader;
      } else {
        window.setTimeout(() => {
          if (window.location.pathname !== "/") {
            delete document.documentElement.dataset.preloader;
          }
        }, 0);
      }
      document.documentElement.style.overflow = previousOverflow;
    };
  }, []);

  if (!visible) {
    return null;
  }

  const blockCount = grid.columns * grid.rows;

  return createPortal(
    <div
      aria-label="Menyiapkan Hall of Legacy"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-9999 overflow-hidden"
      role="status"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 grid"
        style={{
          gridTemplateColumns: `repeat(${grid.columns}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${grid.rows}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: blockCount }, (_, index) => (
          <span
            className={`h-full w-full bg-[#262626] outline-1 outline-[#262626] will-change-opacity motion-reduce:animate-none ${blocksOut ? "animate-[preloader-uncover_50ms_ease-in-out_forwards]" : ""}`}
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

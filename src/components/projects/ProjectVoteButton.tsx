"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Flame, Heart, LoaderCircle, Trophy } from "lucide-react";
import { MAX_CLICKS_PER_BATCH } from "@/lib/votes/validation";

const INTENSITY_LABELS: Record<string, string> = {
  LIKE: "Apresiasi tercatat",
  SUPER_RESPECT: "Super Respect tercatat!",
  LEGEND_STATUS: "Legend Status tercatat!",
};

type ProjectVoteButtonProps = {
  projectId: string;
  initialVotes: number;
};

/**
 * Interactive batch-throttled appreciation control for PUBLISHED projects.
 * Buffers rapid clicks into short batches and records verified VoteBatch entries.
 */
export function ProjectVoteButton({
  projectId,
  initialVotes,
}: ProjectVoteButtonProps) {
  const [verifiedVotes, setVerifiedVotes] = useState(initialVotes);
  const [pendingClicks, setPendingClicks] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");

  const pendingClicksRef = useRef(0);
  const batchStartedAtRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function flushBatch() {
    const clicksClaimed = pendingClicksRef.current;
    if (clicksClaimed <= 0) return;

    const startedAt = batchStartedAtRef.current ?? Date.now();
    const durationMs = Math.max(0, Date.now() - startedAt);

    pendingClicksRef.current = 0;
    batchStartedAtRef.current = null;
    setPendingClicks(0);
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          clicksClaimed,
          durationMs,
          website: honeypot,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        message?: string;
        totalVotes?: number;
        intensityTier?: string;
        remainingWindowClicks?: number;
      } | null;

      if (!response.ok) {
        if (typeof payload?.totalVotes === "number") {
          setVerifiedVotes(payload.totalVotes);
        }
        setErrorMessage(
          payload?.message ?? "Gagal mencatat apresiasi proyek.",
        );
        setFeedback(null);
        return;
      }

      if (typeof payload?.totalVotes === "number") {
        setVerifiedVotes(payload.totalVotes);
      }
      const tierMsg =
        (payload?.intensityTier && INTENSITY_LABELS[payload.intensityTier]) ??
        "Apresiasi tercatat";
      const remaining =
        typeof payload?.remainingWindowClicks === "number"
          ? ` (sisa kuota sesi ${payload.remainingWindowClicks})`
          : "";
      setFeedback(`${tierMsg}${remaining}`);
    } catch {
      setErrorMessage("Tidak dapat terhubung untuk mengirim apresiasi.");
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  function handleApplaudClick() {
    if (submitting) return;
    setErrorMessage(null);

    if (batchStartedAtRef.current === null) {
      batchStartedAtRef.current = Date.now();
    }

    const next = Math.min(MAX_CLICKS_PER_BATCH, pendingClicksRef.current + 1);
    pendingClicksRef.current = next;
    setPendingClicks(next);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (next >= MAX_CLICKS_PER_BATCH) {
      void flushBatch();
      return;
    }

    timerRef.current = setTimeout(() => {
      void flushBatch();
    }, 450);
  }

  return (
    <section
      aria-label="Apresiasi karya"
      className="border border-[#ee6436]/35 bg-[#191919] p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] tracking-[0.14em] text-[#ee6436]">
          APRESIASI KARYA
        </p>
        <Link
          className="inline-flex items-center gap-1 text-[9px] tracking-[0.12em] text-[#aaa79b] transition-colors hover:text-[#ff9a77]"
          href="/leaderboard"
        >
          <Trophy aria-hidden="true" className="h-3 w-3 text-amber-300" />
          LEADERBOARD
          <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
        </Link>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4">
        <div>
          <p className="font-[SCHABO,sans-serif] text-5xl leading-none text-[#f2eeda]">
            {verifiedVotes + pendingClicks}
          </p>
          <p className="mt-1.5 text-[10px] tracking-[0.12em] text-[#8c8a7f]">
            VOTE TERVALIDASI
            {pendingClicks > 0 && (
              <span className="ml-2 text-amber-300">+{pendingClicks}</span>
            )}
          </p>
        </div>

        <button
          className="inline-flex min-h-11 items-center gap-2 border border-[#ee6436] bg-[#ee6436] px-4 text-[10px] font-semibold tracking-[0.14em] text-[#141414] transition-colors hover:bg-[#ff7e54] disabled:opacity-60"
          disabled={submitting}
          onClick={handleApplaudClick}
          type="button"
        >
          {submitting ? (
            <LoaderCircle aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
          ) : pendingClicks >= 4 ? (
            <Flame aria-hidden="true" className="h-3.5 w-3.5" />
          ) : (
            <Heart aria-hidden="true" className="h-3.5 w-3.5 fill-current" />
          )}
          BERI APRESIASI
        </button>
      </div>

      {/* Honeypot trap for automated bot submissions */}
      <input
        aria-hidden="true"
        autoComplete="off"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
        name="website"
        onChange={(event) => setHoneypot(event.target.value)}
        tabIndex={-1}
        type="text"
        value={honeypot}
      />

      <p className="mt-3 text-[11px] normal-case leading-5 text-[#8c8a7f]">
        Klik bertahap hingga {MAX_CLICKS_PER_BATCH} apresiasi per batch (maks.
        30 klik tervalidasi per sesi 10 menit).
      </p>

      {/* {feedback && (
        <p className="mt-3 border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-[11px] normal-case text-emerald-200">
          {feedback}
        </p>
      )} */}
      {errorMessage && (
        <p
          className="mt-3 border border-red-400/30 bg-red-400/10 px-3 py-2 text-[11px] normal-case text-red-200"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
    </section>
  );
}

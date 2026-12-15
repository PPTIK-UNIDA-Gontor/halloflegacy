"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { ProjectAssessmentPanel } from "./ProjectAssessmentPanel";

type AssessmentModalProps = {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
};

export function AssessmentModal({
  isOpen,
  onClose,
  projectId,
}: AssessmentModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assessment-modal-title"
    >
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={contentRef}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-x-hidden overflow-y-auto rounded-xl border border-amber-300/30 bg-[#141414] shadow-2xl animate-slide-up"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <h2
            id="assessment-modal-title"
            className="text-[12px] font-semibold tracking-[0.12em] text-[#f2eeda]"
          >
            PENILAIAN PROYEK
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8c8a7f] transition-colors hover:bg-white/5 hover:text-[#f2eeda]"
            aria-label="Tutup penilaian"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 pb-6 sm:p-6">
          <ProjectAssessmentPanel projectId={projectId} />
        </div>
      </div>
    </div>
  );
}

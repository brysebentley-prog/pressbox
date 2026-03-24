"use client";

import type { SectionKey } from "@/types/prep-report";
import { SECTION_LABELS } from "@/types/prep-report";

interface ReportSectionProps {
  sectionKey: SectionKey;
  isOpen: boolean;
  onToggle: () => void;
  onCopy: () => void;
  onRegenerate: () => void;
  regenerating: boolean;
  copied: boolean;
  children: React.ReactNode;
}

export function ReportSection({
  sectionKey,
  isOpen,
  onToggle,
  onCopy,
  onRegenerate,
  regenerating,
  copied,
  children,
}: ReportSectionProps) {
  const label = SECTION_LABELS[sectionKey];

  return (
    <div className="rounded-lg border border-border bg-surface overflow-hidden print:border-0 print:bg-white">
      {/* Header */}
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(); } }}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-elevated/50 transition-colors cursor-pointer"
      >
        {/* Gold left accent */}
        <div className="w-0.5 h-5 rounded-full bg-accent shrink-0" />

        {/* Chevron */}
        <svg
          className={`w-4 h-4 text-text-muted shrink-0 transition-transform ${isOpen ? "rotate-90" : ""}`}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M6 4l4 4-4 4" />
        </svg>

        {/* Title */}
        <span className="text-sm font-semibold text-text">
          {label.number}. {label.title}
        </span>

        {/* Actions (stop propagation so they don't toggle) */}
        <div className="ml-auto flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {/* Copy */}
          <button
            onClick={onCopy}
            className="p-1.5 rounded text-text-muted hover:text-text hover:bg-elevated transition-colors"
            title="Copy section"
          >
            {copied ? (
              <svg className="w-3.5 h-3.5 text-teal" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 8l3 3 7-7" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="5" y="5" width="8" height="8" rx="1" />
                <path d="M3 11V3h8" />
              </svg>
            )}
          </button>

          {/* Regenerate */}
          <button
            onClick={onRegenerate}
            disabled={regenerating}
            className="p-1.5 rounded text-text-muted hover:text-text hover:bg-elevated transition-colors disabled:opacity-50"
            title="Regenerate section"
          >
            <svg
              className={`w-3.5 h-3.5 ${regenerating ? "animate-spin" : ""}`}
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M13.5 8a5.5 5.5 0 0 1-9.9 3.3M2.5 8a5.5 5.5 0 0 1 9.9-3.3" />
              <path d="M13.5 3v5h-5M2.5 13V8h5" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      {isOpen && (
        <div className="px-4 pb-4 border-t border-border/50">
          <div className="pt-3">{children}</div>
        </div>
      )}
    </div>
  );
}

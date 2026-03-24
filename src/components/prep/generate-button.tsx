"use client";

import type { SectionKey } from "@/types/prep-report";
import { SECTION_LABELS } from "@/types/prep-report";
import { Button } from "@/components/ui/button";

interface GenerateButtonProps {
  onGenerate: () => void;
  generating: boolean;
  progress: number;
  total: number;
  disabled: boolean;
  currentSection: SectionKey | null;
}

export function GenerateButton({
  onGenerate,
  generating,
  progress,
  total,
  disabled,
  currentSection,
}: GenerateButtonProps) {
  if (generating && currentSection) {
    const label = SECTION_LABELS[currentSection];
    const pct = Math.round((progress / total) * 100);

    return (
      <div className="space-y-2">
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text">{label.progressLabel}</span>
            <span className="text-xs text-text-muted">
              {progress + 1} of {total}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-elevated overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <Button
        variant="primary"
        size="lg"
        className="w-full text-base py-3"
        onClick={onGenerate}
        disabled={disabled || generating}
      >
        Generate Prep Report &rarr;
      </Button>
      <p className="text-xs text-text-muted text-center">
        Takes 30-60 seconds. Generates 8 sections of broadcast-ready content.
      </p>
    </div>
  );
}

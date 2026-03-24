"use client";

import { useState } from "react";
import type { StatComparisonContent } from "@/types/prep-report";

interface StatComparisonSectionProps {
  content: StatComparisonContent;
  onChange: (content: StatComparisonContent) => void;
  homeTeamName: string;
  awayTeamName: string;
}

export function StatComparisonSection({
  content,
  onChange,
  homeTeamName,
  awayTeamName,
}: StatComparisonSectionProps) {
  const [editingNarrative, setEditingNarrative] = useState(false);

  return (
    <div className="space-y-4">
      {/* Stat table */}
      <div className="rounded-lg border border-border/50 overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-3 bg-elevated/50 px-3 py-2 border-b border-border/30">
          <div className="text-xs font-medium text-accent">{homeTeamName}</div>
          <div className="text-xs font-medium text-text-muted text-center">Stat</div>
          <div className="text-xs font-medium text-accent text-right">{awayTeamName}</div>
        </div>

        {/* Rows */}
        {content.rows.map((row, i) => (
          <div
            key={i}
            className={`grid grid-cols-3 px-3 py-2 ${
              i % 2 === 0 ? "bg-elevated/20" : ""
            } ${i < content.rows.length - 1 ? "border-b border-border/20" : ""}`}
          >
            <div
              className={`text-sm font-mono ${
                row.advantage === "home" ? "text-accent font-semibold" : "text-text"
              }`}
            >
              {row.home}
            </div>
            <div className="text-xs text-text-muted text-center self-center">
              {row.label}
            </div>
            <div
              className={`text-sm font-mono text-right ${
                row.advantage === "away" ? "text-accent font-semibold" : "text-text"
              }`}
            >
              {row.away}
            </div>
          </div>
        ))}
      </div>

      {/* Narrative */}
      {editingNarrative ? (
        <textarea
          className="w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-text leading-relaxed focus:outline-none focus:ring-2 focus:ring-accent/50 resize-y"
          defaultValue={content.narrative}
          rows={3}
          autoFocus
          onBlur={(e) => {
            onChange({ ...content, narrative: e.target.value });
            setEditingNarrative(false);
          }}
        />
      ) : (
        <p
          className="text-sm text-text/90 leading-relaxed cursor-text hover:bg-elevated/30 rounded px-1 py-0.5 -mx-1 transition-colors"
          onClick={() => setEditingNarrative(true)}
        >
          {content.narrative}
        </p>
      )}
    </div>
  );
}

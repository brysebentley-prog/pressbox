"use client";

import { useState } from "react";
import type { PitchingMatchupContent } from "@/types/prep-report";
import { Badge } from "@/components/ui/badge";

interface PitchingMatchupSectionProps {
  content: PitchingMatchupContent;
  onChange: (content: PitchingMatchupContent) => void;
  homeTeamName: string;
  awayTeamName: string;
}

export function PitchingMatchupSection({
  content,
  onChange,
  homeTeamName,
  awayTeamName,
}: PitchingMatchupSectionProps) {
  const [editingNarrative, setEditingNarrative] = useState(false);

  return (
    <div className="space-y-4">
      {content.matchups.map((matchup, i) => (
        <div key={i} className="rounded-lg border border-border/50 bg-elevated/30 overflow-hidden">
          {/* Game label */}
          <div className="px-3 py-1.5 bg-elevated/50 border-b border-border/30">
            <span className="text-xs font-medium text-accent">{matchup.game}</span>
          </div>

          <div className="p-3 grid grid-cols-[1fr_auto_1fr] gap-3 items-start">
            {/* Home starter */}
            <div>
              <div className="text-xs text-text-muted mb-1">{homeTeamName}</div>
              <div className="text-sm font-semibold text-text">{matchup.home.name}</div>
              <div className="flex items-center gap-1 mt-0.5">
                <Badge variant="default">{matchup.home.handedness}</Badge>
                <span className="text-xs text-text-muted">{matchup.home.year}</span>
              </div>
              <div className="text-xs font-mono text-accent mt-1.5">
                {matchup.home.seasonLine}
              </div>
              {matchup.home.recentStarts && (
                <div className="text-xs text-text-muted mt-1">
                  Recent: {matchup.home.recentStarts}
                </div>
              )}
              {matchup.home.tendencies && (
                <div className="text-xs text-text/70 mt-1">
                  {matchup.home.tendencies}
                </div>
              )}
            </div>

            {/* VS */}
            <div className="text-text-muted text-xs font-medium self-center">vs</div>

            {/* Away starter */}
            <div>
              <div className="text-xs text-text-muted mb-1">{awayTeamName}</div>
              <div className="text-sm font-semibold text-text">{matchup.away.name}</div>
              <div className="flex items-center gap-1 mt-0.5">
                <Badge variant="default">{matchup.away.handedness}</Badge>
                <span className="text-xs text-text-muted">{matchup.away.year}</span>
              </div>
              <div className="text-xs font-mono text-accent mt-1.5">
                {matchup.away.seasonLine}
              </div>
              {matchup.away.recentStarts && (
                <div className="text-xs text-text-muted mt-1">
                  Recent: {matchup.away.recentStarts}
                </div>
              )}
              {matchup.away.tendencies && (
                <div className="text-xs text-text/70 mt-1">
                  {matchup.away.tendencies}
                </div>
              )}
            </div>
          </div>

          {/* Key matchup note */}
          {matchup.keyMatchupNote && (
            <div className="px-3 pb-3">
              <div className="text-xs text-text/80 bg-accent/5 border border-accent/20 rounded px-2 py-1.5">
                {matchup.keyMatchupNote}
              </div>
            </div>
          )}
        </div>
      ))}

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

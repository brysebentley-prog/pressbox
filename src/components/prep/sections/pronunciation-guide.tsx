"use client";

import type { PronunciationGuideContent } from "@/types/prep-report";

interface PronunciationGuideSectionProps {
  content: PronunciationGuideContent;
  onChange: (content: PronunciationGuideContent) => void;
  homeTeamName: string;
  awayTeamName: string;
}

export function PronunciationGuideSection({
  content,
  onChange,
  homeTeamName,
  awayTeamName,
}: PronunciationGuideSectionProps) {
  function handleGuideChange(
    side: "home" | "away",
    index: number,
    guide: string
  ) {
    const entries = [...content[side]];
    entries[index] = { ...entries[index], guide };
    onChange({ ...content, [side]: entries });
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      {/* Home team */}
      <div>
        <div className="text-xs font-medium text-accent uppercase tracking-wider mb-2">
          {homeTeamName}
        </div>
        {content.home.length === 0 ? (
          <div className="text-xs text-text-muted italic">
            No difficult pronunciations identified
          </div>
        ) : (
          <div className="space-y-1">
            {content.home.map((entry, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-sm text-text font-medium min-w-[120px]">
                  {entry.name}
                </span>
                <span className="text-text-muted">&mdash;</span>
                <input
                  className="flex-1 bg-transparent border-b border-border/50 text-sm text-text/80 focus:outline-none focus:border-accent py-0.5"
                  value={entry.guide}
                  onChange={(e) =>
                    handleGuideChange("home", i, e.target.value)
                  }
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Away team */}
      <div>
        <div className="text-xs font-medium text-accent uppercase tracking-wider mb-2">
          {awayTeamName}
        </div>
        {content.away.length === 0 ? (
          <div className="text-xs text-text-muted italic">
            No difficult pronunciations identified
          </div>
        ) : (
          <div className="space-y-1">
            {content.away.map((entry, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-sm text-text font-medium min-w-[120px]">
                  {entry.name}
                </span>
                <span className="text-text-muted">&mdash;</span>
                <input
                  className="flex-1 bg-transparent border-b border-border/50 text-sm text-text/80 focus:outline-none focus:border-accent py-0.5"
                  value={entry.guide}
                  onChange={(e) =>
                    handleGuideChange("away", i, e.target.value)
                  }
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

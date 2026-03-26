"use client";

import { useGameModeStore } from "@/stores/game-mode-store";
import { PanelWrapper } from "./panel-wrapper";

const categoryColors: Record<string, string> = {
  spotlight: "#D4A843",
  stat: "#4ECDC4",
  situational: "#FF6B6B",
  color: "#A78BFA",
};

export function InsightsPanel({ editMode }: { editMode?: boolean }) {
  const { tips, markTipUsed, prepReport, runners, outs } = useGameModeStore();

  // Insights are tips that are NOT player-specific (team/game-level content)
  // Plus situational tips
  const insights = tips.filter(
    (t) =>
      t.playerId === null &&
      (t.category === "situational" ||
        t.category === "stat" ||
        t.category === "spotlight")
  );

  // Generate contextual insights based on game state
  const contextualInsights: { content: string; category: string }[] = [];
  if (runners.first && runners.second && runners.third) {
    contextualInsights.push({
      content: "Bases loaded situation — check batter's stats with bases loaded.",
      category: "situational",
    });
  } else if (runners.second || runners.third) {
    contextualInsights.push({
      content: "Runner in scoring position — mention RISP stats if available.",
      category: "situational",
    });
  }
  if (outs === 2 && (runners.second || runners.third)) {
    contextualInsights.push({
      content: "Two outs with runner in scoring position — high-leverage at-bat.",
      category: "situational",
    });
  }

  const sortedInsights = [...insights].sort((a, b) => {
    if (a.used && !b.used) return 1;
    if (!a.used && b.used) return -1;
    return 0;
  });

  return (
    <PanelWrapper title="Insights" editMode={editMode}>
      <div className="space-y-0">
        {/* Contextual insights at top */}
        {contextualInsights.map((ci, i) => (
          <div
            key={`ctx-${i}`}
            className="flex items-start gap-2 px-3 py-2 bg-accent/5 border-b border-white/[0.04]"
          >
            <span className="text-accent text-[10px] shrink-0 mt-0.5">✦ NEW</span>
            <p className="text-xs text-[#CCC] leading-relaxed">{ci.content}</p>
          </div>
        ))}

        {/* Regular insights */}
        {sortedInsights.length > 0 ? (
          sortedInsights.map((tip) => (
            <div
              key={tip.id}
              className={`flex items-start gap-2 px-3 py-2 transition-opacity ${
                tip.used ? "opacity-30" : ""
              }`}
            >
              <div
                className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                style={{ backgroundColor: categoryColors[tip.category] }}
              />
              <p className="text-xs text-[#CCC] leading-relaxed flex-1">
                {tip.content}
              </p>
              <button
                onClick={() => markTipUsed(tip.id)}
                className={`shrink-0 w-5 h-5 rounded flex items-center justify-center transition-colors cursor-pointer ${
                  tip.used
                    ? "bg-accent/20 text-accent"
                    : "text-[#444] hover:text-accent hover:bg-accent/10"
                }`}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 8l4 4 6-7" />
                </svg>
              </button>
            </div>
          ))
        ) : !prepReport ? (
          <div className="px-3 py-6 text-center">
            <p className="text-xs text-[#666]">
              No prep report generated for this game.
            </p>
            <p className="text-[10px] text-[#555] mt-1">
              Generate one for richer content.
            </p>
          </div>
        ) : (
          <div className="px-3 py-6 text-center">
            <p className="text-xs text-[#666]">No insights yet.</p>
          </div>
        )}
      </div>
    </PanelWrapper>
  );
}

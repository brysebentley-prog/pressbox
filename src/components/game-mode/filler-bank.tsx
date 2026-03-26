"use client";

import { useState, useMemo } from "react";
import { useGameModeStore } from "@/stores/game-mode-store";
import { PanelWrapper } from "./panel-wrapper";

const subCategories = [
  "All",
  "Player Facts",
  "Team History",
  "Stadium",
  "Conference",
  "Coaching",
  "Records",
] as const;

type SubCategory = (typeof subCategories)[number];

export function FillerBank({ editMode }: { editMode?: boolean }) {
  const { tips, markTipUsed, prepReport } = useGameModeStore();
  const [activeFilter, setActiveFilter] = useState<SubCategory>("All");
  const [shuffleSeed, setShuffleSeed] = useState(0);

  // Get filler/color tips (general, not player-specific)
  const fillerTips = useMemo(() => {
    const filtered = tips.filter(
      (t) => t.category === "color" && t.playerId === null
    );

    // Shuffle using seed
    if (shuffleSeed > 0) {
      const shuffled = [...filtered];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(
          ((Math.sin(shuffleSeed * (i + 1)) + 1) / 2) * (i + 1)
        );
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    }

    return filtered;
  }, [tips, shuffleSeed]);

  // Sort: unused first
  const sortedTips = [...fillerTips].sort((a, b) => {
    if (a.used && !b.used) return 1;
    if (!a.used && b.used) return -1;
    return 0;
  });

  return (
    <PanelWrapper title="Filler Bank" editMode={editMode}>
      {/* Sub-category filter tabs */}
      <div className="flex gap-0 px-2 py-1.5 border-b border-white/[0.06] overflow-x-auto">
        {subCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveFilter(cat)}
            className={`px-2 py-0.5 text-[10px] rounded whitespace-nowrap transition-colors cursor-pointer ${
              activeFilter === cat
                ? "bg-accent/15 text-accent"
                : "text-[#666] hover:text-[#888]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {sortedTips.length > 0 ? (
          sortedTips.map((tip) => (
            <div
              key={tip.id}
              className={`flex items-start gap-2 px-3 py-2 transition-opacity ${
                tip.used ? "opacity-30" : ""
              }`}
            >
              <div className="w-2 h-2 rounded-full shrink-0 mt-1.5 bg-purple" />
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
            <p className="text-xs text-[#666]">No filler content available.</p>
          </div>
        )}
      </div>

      {/* Shuffle button */}
      <div className="shrink-0 px-3 py-2 border-t border-white/[0.06]">
        <button
          onClick={() => setShuffleSeed((s) => s + 1)}
          className="w-full py-1.5 text-[10px] uppercase tracking-wider text-[#666] hover:text-[#888] border border-white/[0.06] rounded transition-colors cursor-pointer"
        >
          ↻ Shuffle
        </button>
      </div>
    </PanelWrapper>
  );
}

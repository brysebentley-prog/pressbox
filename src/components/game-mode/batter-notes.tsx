"use client";

import { useGameModeStore, type DisplayTip } from "@/stores/game-mode-store";
import { PanelWrapper } from "./panel-wrapper";

const categoryColors: Record<string, string> = {
  spotlight: "#D4A843",
  stat: "#4ECDC4",
  situational: "#FF6B6B",
  color: "#A78BFA",
};

const categoryLabels: Record<string, string> = {
  spotlight: "Player Spotlight",
  stat: "Stat Narrative",
  situational: "Situational",
  color: "Color/Filler",
};

function TipItem({
  tip,
  onMarkUsed,
}: {
  tip: DisplayTip;
  onMarkUsed: (id: string) => void;
}) {
  return (
    <div
      className={`flex items-start gap-2 px-3 py-2 group transition-opacity ${
        tip.used ? "opacity-30" : ""
      }`}
    >
      <div
        className="w-2 h-2 rounded-full shrink-0 mt-1.5"
        style={{ backgroundColor: categoryColors[tip.category] }}
        title={categoryLabels[tip.category]}
      />
      <p className="text-xs text-[#CCC] leading-relaxed flex-1">
        {tip.content}
      </p>
      <button
        onClick={() => onMarkUsed(tip.id)}
        className={`shrink-0 w-5 h-5 rounded flex items-center justify-center transition-colors cursor-pointer ${
          tip.used
            ? "bg-accent/20 text-accent"
            : "text-[#444] hover:text-accent hover:bg-accent/10"
        }`}
        title={tip.used ? "Used" : "Mark as used"}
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
  );
}

export function BatterNotes({ editMode }: { editMode?: boolean }) {
  const {
    selectedPlayerId,
    players,
    tips,
    fillTimeTip,
    fillTime,
    clearFillTime,
    markTipUsed,
  } = useGameModeStore();

  const player = selectedPlayerId ? players[selectedPlayerId] : null;

  // Get tips for the selected player + general tips
  const playerTips = tips.filter(
    (t) => t.playerId === selectedPlayerId || t.playerId === null
  );

  // Sort: unused first, then used at bottom
  const sortedTips = [...playerTips].sort((a, b) => {
    if (a.used && !b.used) return 1;
    if (!a.used && b.used) return -1;
    return 0;
  });

  return (
    <PanelWrapper title="Notes" editMode={editMode}>
      <div className="flex flex-col h-full">
        {/* Player label */}
        {player && (
          <div className="px-3 py-1.5 border-b border-white/[0.06]">
            <span className="text-xs text-text-muted">
              #{player.jersey_number}{" "}
              <span className="text-[#CCC] font-medium">
                {player.first_name} {player.last_name}
              </span>{" "}
              · {player.position}
            </span>
          </div>
        )}

        {/* Fill time highlight */}
        {fillTimeTip && (
          <div className="mx-3 mt-2 p-2 border-l-2 border-accent bg-accent/5 rounded-r game-mode-fill-glow">
            <div className="flex items-start gap-2">
              <div
                className="w-2 h-2 rounded-full shrink-0 mt-1"
                style={{
                  backgroundColor: categoryColors[fillTimeTip.category],
                }}
              />
              <p className="text-xs text-[#CCC] leading-relaxed flex-1">
                {fillTimeTip.content}
              </p>
              <button
                onClick={() => {
                  markTipUsed(fillTimeTip.id);
                  clearFillTime();
                }}
                className="text-[10px] text-accent hover:text-accent-hover cursor-pointer"
              >
                Used
              </button>
            </div>
          </div>
        )}

        {/* Tips list */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {sortedTips.length > 0 ? (
            sortedTips.map((tip) => (
              <TipItem key={tip.id} tip={tip} onMarkUsed={markTipUsed} />
            ))
          ) : (
            <div className="px-3 py-6 text-center">
              <p className="text-xs text-[#666]">
                {selectedPlayerId
                  ? "No notes for this player."
                  : "Select a batter to see notes."}
              </p>
              <p className="text-[10px] text-[#555] mt-1">
                Generate a prep report for richer content.
              </p>
            </div>
          )}
        </div>

        {/* Fill Time Button - pinned at bottom */}
        <div className="shrink-0 p-3 border-t border-white/[0.06]">
          <button
            onClick={fillTime}
            className="w-full py-2.5 rounded-md text-sm font-semibold text-accent border-2 border-accent hover:bg-accent/10 transition-all cursor-pointer game-mode-fill-time-btn"
          >
            <span className="inline-flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red" />
              </span>
              FILL TIME
            </span>
          </button>
        </div>
      </div>
    </PanelWrapper>
  );
}

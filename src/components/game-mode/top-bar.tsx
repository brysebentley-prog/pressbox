"use client";

import { useGameModeStore } from "@/stores/game-mode-store";

const presets = [
  { key: "field-focus", label: "Field Focus" },
  { key: "balanced", label: "Balanced" },
  { key: "notes-heavy", label: "Notes Heavy" },
  { key: "minimal", label: "Minimal" },
  { key: "custom", label: "Custom" },
] as const;

export function TopBar() {
  const {
    gameStatus,
    homeTeam,
    awayTeam,
    game,
    layoutPreset,
    editMode,
    setLayoutPreset,
    toggleEditMode,
  } = useGameModeStore();

  const statusConfig = {
    "pre-game": { label: "PRE-GAME", bg: "bg-[#333]", textColor: "text-[#999]", dot: false },
    live: { label: "LIVE", bg: "bg-red", textColor: "text-white", dot: true },
    "post-game": { label: "POST-GAME", bg: "bg-[#333]", textColor: "text-[#999]", dot: false },
  };

  const status = statusConfig[gameStatus];

  return (
    <div className="flex items-start justify-between px-4 py-3 border-b border-white/[0.06] bg-[#111111]/80 backdrop-blur-sm shrink-0">
      {/* Left: Title + Status */}
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-white text-xl font-bold tracking-tight">
            GAME MODE
          </h1>
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide ${status.bg} ${status.textColor}`}
          >
            {status.dot && (
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
            )}
            {status.label}
          </span>
        </div>
        <p className="text-xs text-text-muted mt-0.5">
          {homeTeam && awayTeam ? (
            <>
              {awayTeam.name} vs {homeTeam.name}
              {homeTeam.stadium && (
                <span className="text-[#555]"> · {homeTeam.stadium}</span>
              )}
              {homeTeam.conference && (
                <span className="text-[#555]"> · {homeTeam.conference}</span>
              )}
            </>
          ) : (
            <span className="text-[#555]">No game loaded</span>
          )}
        </p>
      </div>

      {/* Center: Layout presets */}
      <div className="flex items-center gap-0.5 bg-[#0A0A0B] rounded-md p-0.5">
        {presets.map((preset) => (
          <button
            key={preset.key}
            onClick={() => setLayoutPreset(preset.key)}
            className={`px-2.5 py-1 text-[10px] rounded transition-colors cursor-pointer ${
              layoutPreset === preset.key
                ? "text-accent border-b-2 border-accent bg-[#111]"
                : "text-[#666] hover:text-[#888]"
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Right: Edit mode toggle */}
      <button
        onClick={toggleEditMode}
        className={`px-3 py-1.5 text-xs rounded transition-colors cursor-pointer ${
          editMode
            ? "bg-accent text-black font-semibold"
            : "bg-elevated text-text-muted hover:text-text hover:bg-border"
        }`}
      >
        {editMode ? "Lock Layout" : "Edit Layout"}
      </button>
    </div>
  );
}

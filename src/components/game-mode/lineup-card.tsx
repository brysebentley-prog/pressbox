"use client";

import { useState } from "react";
import { useGameModeStore } from "@/stores/game-mode-store";
import { PanelWrapper } from "./panel-wrapper";

export function LineupCard({ editMode }: { editMode?: boolean }) {
  const {
    homeTeam,
    awayTeam,
    homeLineup,
    awayLineup,
    players,
    stats,
    selectedPlayerId,
    selectPlayer,
    isTopInning,
    homePitcherId,
    awayPitcherId,
    todayPitching,
  } = useGameModeStore();

  const [activeTab, setActiveTab] = useState<"home" | "away">(
    isTopInning ? "away" : "home"
  );

  const lineup = activeTab === "home" ? homeLineup : awayLineup;
  const team = activeTab === "home" ? homeTeam : awayTeam;
  const pitcherId = activeTab === "home" ? homePitcherId : awayPitcherId;
  const pitcher = pitcherId ? players[pitcherId] : null;
  const pitcherStats = pitcherId
    ? stats[pitcherId]?.find((s) => s.stat_type === "pitching")
    : null;

  const fmtAvg = (n: number | null) =>
    n !== null ? n.toFixed(3).replace(/^0/, "") : "---";

  return (
    <PanelWrapper title="Lineup Card" editMode={editMode}>
      {/* Tabs */}
      <div className="flex border-b border-white/[0.06]">
        <button
          onClick={() => setActiveTab("home")}
          className={`flex-1 py-1.5 text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
            activeTab === "home"
              ? "text-accent border-b border-accent"
              : "text-[#666] hover:text-[#888]"
          }`}
        >
          {homeTeam?.abbreviation || "Home"}
        </button>
        <button
          onClick={() => setActiveTab("away")}
          className={`flex-1 py-1.5 text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
            activeTab === "away"
              ? "text-accent border-b border-accent"
              : "text-[#666] hover:text-[#888]"
          }`}
        >
          {awayTeam?.abbreviation || "Away"}
        </button>
      </div>

      {/* Lineup table */}
      <div className="overflow-y-auto">
        <table className="w-full">
          <thead>
            <tr className="text-[10px] text-[#555] uppercase tracking-wider">
              <th className="text-left pl-3 py-1 font-normal w-5">#</th>
              <th className="text-left py-1 font-normal">Player</th>
              <th className="text-center py-1 font-normal w-10">POS</th>
              <th className="text-right pr-3 py-1 font-normal w-12">AVG</th>
            </tr>
          </thead>
          <tbody>
            {lineup.map((entry) => {
              const player = players[entry.playerId];
              if (!player) return null;
              const isSelected = selectedPlayerId === entry.playerId;
              const playerStat = stats[entry.playerId]?.find(
                (s) => s.stat_type === "batting"
              );

              return (
                <tr
                  key={entry.playerId}
                  onClick={() => selectPlayer(entry.playerId)}
                  className={`cursor-pointer text-xs transition-colors ${
                    isSelected
                      ? "bg-accent/10"
                      : "hover:bg-white/[0.03]"
                  }`}
                >
                  <td className="pl-3 py-1.5 text-[#666] font-mono">
                    <div className="flex items-center gap-1.5">
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                      )}
                      <span>{entry.order}</span>
                    </div>
                  </td>
                  <td className="py-1.5">
                    <span className={isSelected ? "text-[#CCC] font-medium" : "text-[#999]"}>
                      {player.last_name}
                    </span>
                  </td>
                  <td className="text-center py-1.5 text-[#666]">
                    {entry.position}
                  </td>
                  <td className="text-right pr-3 py-1.5 font-mono text-[#888]">
                    {fmtAvg(playerStat?.batting_avg ?? null)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Pitcher */}
        {pitcher && (
          <div className="border-t border-white/[0.06] px-3 py-2">
            <div className="text-[10px] text-[#555] uppercase tracking-wider mb-1">
              Pitcher
            </div>
            <div
              onClick={() => selectPlayer(pitcher.id)}
              className={`flex items-center justify-between text-xs cursor-pointer rounded px-1 py-0.5 ${
                selectedPlayerId === pitcher.id
                  ? "bg-accent/10"
                  : "hover:bg-white/[0.03]"
              }`}
            >
              <span className="text-[#999]">
                <span className="text-[#666]">#{pitcher.jersey_number}</span>{" "}
                {pitcher.last_name}{" "}
                <span className="text-[#555]">
                  {pitcher.throws === "R" ? "RHP" : "LHP"}
                </span>
              </span>
              {pitcherStats && (
                <span className="font-mono text-[#666]">
                  {pitcherStats.era?.toFixed(2)} ERA
                </span>
              )}
            </div>
            {todayPitching[pitcher.id] && (
              <div className="text-[10px] text-accent mt-0.5 px-1">
                {todayPitching[pitcher.id].ip.toFixed(1)} IP,{" "}
                {todayPitching[pitcher.id].k} K,{" "}
                {todayPitching[pitcher.id].pitchCount} pitches
              </div>
            )}
          </div>
        )}
      </div>
    </PanelWrapper>
  );
}

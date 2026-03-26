"use client";

import { useGameModeStore } from "@/stores/game-mode-store";
import { PanelWrapper } from "./panel-wrapper";

function StatBadge({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <span className={`text-xs ${highlight ? "text-accent font-semibold" : "text-[#CCC]"}`}>
      <span className="font-mono text-sm font-semibold">{value}</span>
      <span className="text-[#666] ml-0.5">{label}</span>
    </span>
  );
}

export function StatsPanel({ editMode }: { editMode?: boolean }) {
  const {
    selectedPlayerId,
    players,
    stats,
    isTopInning,
    homePitcherId,
    awayPitcherId,
    todayBatting,
    todayPitching,
  } = useGameModeStore();

  const player = selectedPlayerId ? players[selectedPlayerId] : null;
  const playerStats = selectedPlayerId
    ? stats[selectedPlayerId]?.find((s) => s.stat_type === "batting")
    : null;

  const pitcherId = isTopInning ? homePitcherId : awayPitcherId;
  const pitcher = pitcherId ? players[pitcherId] : null;
  const pitcherStats = pitcherId
    ? stats[pitcherId]?.find((s) => s.stat_type === "pitching")
    : null;

  const todayBat = selectedPlayerId ? todayBatting[selectedPlayerId] : null;
  const todayPitch = pitcherId ? todayPitching[pitcherId] : null;

  const fmtAvg = (n: number | null) => (n !== null ? n.toFixed(3).replace(/^0/, "") : "---");
  const fmtEra = (n: number | null) => (n !== null ? n.toFixed(2) : "-.--");
  const fmtWhip = (n: number | null) => (n !== null ? n.toFixed(2) : "-.--");
  const fmtIp = (n: number | null) => (n !== null ? n.toFixed(1) : "-.-");

  // Hot/cold streak indicator (simplified — based on batting avg)
  const getStreakIndicator = () => {
    if (!playerStats?.batting_avg) return null;
    if (playerStats.batting_avg >= 0.4) return { emoji: "🔥", text: "Hot streak", color: "#FF6B6B" };
    if (playerStats.batting_avg <= 0.15) return { emoji: "🧊", text: "Cold", color: "#60A5FA" };
    return null;
  };
  const streak = getStreakIndicator();

  return (
    <PanelWrapper title="Stats" editMode={editMode}>
      <div className="px-3 py-2 space-y-3">
        {/* At Bat section */}
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] uppercase tracking-wider text-[#666]">At Bat</span>
            {streak && (
              <span className="text-[10px]" style={{ color: streak.color }}>
                {streak.emoji} {streak.text}
              </span>
            )}
          </div>
          {player ? (
            <>
              <div className="text-xs text-text-muted mb-1">
                #{player.jersey_number}{" "}
                <span className="text-[#CCC] font-medium">{player.last_name}</span>{" "}
                · {player.position}
              </div>
              {playerStats ? (
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <StatBadge label="AVG" value={fmtAvg(playerStats.batting_avg)} highlight />
                  <StatBadge label="OBP" value={fmtAvg(playerStats.on_base_pct)} />
                  <StatBadge label="SLG" value={fmtAvg(playerStats.slugging_pct)} />
                  {playerStats.home_runs != null && playerStats.home_runs > 0 && (
                    <StatBadge label="HR" value={String(playerStats.home_runs)} />
                  )}
                  {playerStats.rbi != null && (
                    <StatBadge label="RBI" value={String(playerStats.rbi)} />
                  )}
                  {playerStats.stolen_bases != null && playerStats.stolen_bases > 0 && (
                    <StatBadge label="SB" value={String(playerStats.stolen_bases)} />
                  )}
                </div>
              ) : (
                <p className="text-[10px] text-[#555]">No season stats available</p>
              )}
              {todayBat && (
                <div className="mt-1.5 text-[10px] text-accent">
                  TODAY: {todayBat.h}-for-{todayBat.ab}
                  {todayBat.bb > 0 ? `, ${todayBat.bb} BB` : ""}
                  {todayBat.rbi > 0 ? `, ${todayBat.rbi} RBI` : ""}
                  {todayBat.r > 0 ? `, ${todayBat.r} R` : ""}
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-[#555]">Select a batter</p>
          )}
        </div>

        {/* Divider */}
        <div className="border-t border-white/[0.06]" />

        {/* Pitching section */}
        <div>
          <span className="text-[10px] uppercase tracking-wider text-[#666]">Pitching</span>
          {pitcher ? (
            <>
              <div className="text-xs text-text-muted mt-1 mb-1">
                #{pitcher.jersey_number}{" "}
                <span className="text-[#CCC] font-medium">{pitcher.last_name}</span>{" "}
                · {pitcher.throws === "R" ? "RHP" : pitcher.throws === "L" ? "LHP" : "P"}
              </div>
              {pitcherStats ? (
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <StatBadge label="ERA" value={fmtEra(pitcherStats.era)} highlight />
                  <StatBadge
                    label="W-L"
                    value={`${pitcherStats.wins ?? 0}-${pitcherStats.losses ?? 0}`}
                  />
                  <StatBadge label="IP" value={fmtIp(pitcherStats.innings_pitched)} />
                  <StatBadge label="K" value={String(pitcherStats.strikeouts_pitched ?? 0)} />
                  <StatBadge label="BB" value={String(pitcherStats.walks_allowed ?? 0)} />
                  <StatBadge label="WHIP" value={fmtWhip(pitcherStats.whip)} />
                </div>
              ) : (
                <p className="text-[10px] text-[#555]">No season stats available</p>
              )}
              {todayPitch && (
                <div className="mt-1.5 text-[10px] text-accent">
                  TODAY: {todayPitch.ip.toFixed(1)} IP, {todayPitch.h} H, {todayPitch.r} R,{" "}
                  {todayPitch.er} ER, {todayPitch.k} K, {todayPitch.bb} BB
                  <span className="text-text-muted ml-1">({todayPitch.pitchCount} pitches)</span>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-[#555]">No pitcher set</p>
          )}
        </div>
      </div>
    </PanelWrapper>
  );
}

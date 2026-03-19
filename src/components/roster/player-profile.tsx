"use client";

import type { Player, PlayerStats } from "@/types/database";
import { Badge } from "@/components/ui/badge";

interface PlayerProfileProps {
  player: Player;
  stats: PlayerStats[];
  onClose: () => void;
}

export function PlayerProfile({ player, stats, onClose }: PlayerProfileProps) {
  const playerStats = stats.filter((s) => s.player_id === player.id);

  return (
    <div className="rounded-lg border border-border bg-surface overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-border flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-full bg-elevated flex items-center justify-center text-2xl font-bold text-text-muted shrink-0">
            {player.jersey_number || "?"}
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              {player.first_name} {player.last_name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="gold">#{player.jersey_number}</Badge>
              <Badge variant="teal">{player.position}</Badge>
              <span className="text-sm text-text-muted">{player.year}</span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm text-text-muted">
              {player.bats && player.throws && (
                <span>B/T: {player.bats}/{player.throws}</span>
              )}
              {player.height && <span>Ht: {player.height}</span>}
              {player.weight && <span>Wt: {player.weight}</span>}
              {player.hometown && (
                <span>
                  {player.hometown}
                  {player.home_state ? `, ${player.home_state}` : ""}
                </span>
              )}
              {player.high_school && <span>HS: {player.high_school}</span>}
              {player.previous_college && (
                <span>Prev: {player.previous_college}</span>
              )}
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-text-muted hover:text-text p-1"
        >
          <svg className="w-5 h-5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>

      {/* Stats */}
      {playerStats.length > 0 && (
        <div className="p-5 border-b border-border">
          <h4 className="text-sm font-medium text-text-muted mb-3">
            {playerStats[0].stat_type === "pitching" ? "Pitching" : "Batting"} Stats — {playerStats[0].season}
          </h4>
          {playerStats.map((s) =>
            s.stat_type === "pitching" ? (
              <PitchingStatLine key={s.id} stats={s} />
            ) : (
              <BattingStatLine key={s.id} stats={s} />
            )
          )}
        </div>
      )}

      {/* Bio */}
      {player.bio_text && (
        <div className="p-5 border-b border-border">
          <h4 className="text-sm font-medium text-text-muted mb-2">Bio</h4>
          <p className="text-sm leading-relaxed">{player.bio_text}</p>
        </div>
      )}

      {/* Pronunciation guide placeholder */}
      <div className="p-5 border-b border-border">
        <h4 className="text-sm font-medium text-text-muted mb-2">
          Pronunciation Guide
        </h4>
        <p className="text-sm text-text-muted italic">
          {player.pronunciation_guide || "No pronunciation guide set — editable in Phase 2"}
        </p>
      </div>

      {/* Announcer notes placeholder */}
      <div className="p-5">
        <h4 className="text-sm font-medium text-text-muted mb-2">
          Announcer Notes
        </h4>
        <p className="text-sm text-text-muted italic">
          Notes will be available in Phase 2
        </p>
      </div>
    </div>
  );
}

function BattingStatLine({ stats: s }: { stats: PlayerStats }) {
  const cells = [
    { label: "G", value: s.games_played },
    { label: "AB", value: s.at_bats },
    { label: "R", value: s.runs },
    { label: "H", value: s.hits },
    { label: "2B", value: s.doubles },
    { label: "3B", value: s.triples },
    { label: "HR", value: s.home_runs },
    { label: "RBI", value: s.rbi },
    { label: "BB", value: s.walks },
    { label: "SO", value: s.strikeouts },
    { label: "SB", value: s.stolen_bases },
    { label: "AVG", value: s.batting_avg?.toFixed(3) },
    { label: "OBP", value: s.on_base_pct?.toFixed(3) },
    { label: "SLG", value: s.slugging_pct?.toFixed(3) },
    { label: "OPS", value: s.ops?.toFixed(3) },
  ];

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2">
      {cells.map((c) => (
        <div key={c.label} className="text-center">
          <div className="text-[10px] text-text-muted">{c.label}</div>
          <div className="text-sm font-mono">{c.value ?? "—"}</div>
        </div>
      ))}
    </div>
  );
}

function PitchingStatLine({ stats: s }: { stats: PlayerStats }) {
  const cells = [
    { label: "W", value: s.wins },
    { label: "L", value: s.losses },
    { label: "ERA", value: s.era?.toFixed(2) },
    { label: "APP", value: s.appearances },
    { label: "GS", value: s.starts },
    { label: "CG", value: s.complete_games },
    { label: "SV", value: s.saves },
    { label: "IP", value: s.innings_pitched?.toFixed(1) },
    { label: "H", value: s.hits_allowed },
    { label: "ER", value: s.earned_runs },
    { label: "BB", value: s.walks_allowed },
    { label: "SO", value: s.strikeouts_pitched },
    { label: "WHIP", value: s.whip?.toFixed(2) },
  ];

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2">
      {cells.map((c) => (
        <div key={c.label} className="text-center">
          <div className="text-[10px] text-text-muted">{c.label}</div>
          <div className="text-sm font-mono">{c.value ?? "—"}</div>
        </div>
      ))}
    </div>
  );
}

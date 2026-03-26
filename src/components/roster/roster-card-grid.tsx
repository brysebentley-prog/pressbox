"use client";

import { useMemo } from "react";
import type { Player, PlayerStats } from "@/types/database";
import { Badge } from "@/components/ui/badge";

interface RosterCardGridProps {
  players: Player[];
  stats: PlayerStats[];
  onSelectPlayer: (player: Player) => void;
  searchQuery: string;
}

function getKeyStat(player: Player, stats: PlayerStats[]): string {
  const s = stats.find((st) => st.player_id === player.id);
  if (!s) return "";
  if (s.stat_type === "pitching") {
    return s.era != null ? `${s.era.toFixed(2)} ERA` : "";
  }
  return s.batting_avg != null ? `${s.batting_avg.toFixed(3)} AVG` : "";
}

function positionVariant(pos: string): "gold" | "teal" | "red" | "purple" | "default" {
  if (["RHP", "LHP", "P"].includes(pos)) return "red";
  if (["C", "1B", "2B", "3B", "SS"].includes(pos)) return "teal";
  if (["LF", "CF", "RF", "OF"].includes(pos)) return "purple";
  return "gold";
}

export function RosterCardGrid({ players, stats, onSelectPlayer, searchQuery }: RosterCardGridProps) {
  const filtered = useMemo(() => {
    if (!searchQuery) return players;
    const q = searchQuery.toLowerCase();
    return players.filter(
      (p) =>
        `${p.first_name} ${p.last_name}`.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q) ||
        p.jersey_number?.includes(q)
    );
  }, [players, searchQuery]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {filtered.map((player) => {
        const keyStat = getKeyStat(player, stats);
        return (
          <div
            key={player.id}
            className="rounded-lg border border-border bg-surface p-4 cursor-pointer hover:bg-elevated transition-colors"
            onClick={() => onSelectPlayer(player)}
          >
            {/* Headshot */}
            {player.headshot_url ? (
              <img
                src={player.headshot_url}
                alt={`${player.first_name} ${player.last_name}`}
                className="w-12 h-12 rounded-full object-cover mb-3"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-elevated flex items-center justify-center text-lg font-bold text-text-muted mb-3">
                {player.jersey_number || "?"}
              </div>
            )}
            <div className="font-medium text-sm">
              {player.first_name} {player.last_name}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant={positionVariant(player.position)}>{player.position}</Badge>
              <span className="text-xs text-text-muted">{player.year}</span>
            </div>
            {keyStat && (
              <div className="mt-2 text-xs text-accent font-mono">{keyStat}</div>
            )}
          </div>
        );
      })}
      {filtered.length === 0 && (
        <div className="col-span-full text-center py-8 text-text-muted">
          No players found
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useMemo } from "react";
import type { Player, PlayerStats } from "@/types/database";

interface RosterTableProps {
  players: Player[];
  stats: PlayerStats[];
  onSelectPlayer: (player: Player) => void;
  selectedPlayerId: string | null;
  searchQuery: string;
}

type SortKey = "jersey_number" | "last_name" | "position" | "year" | "bats_throws" | "height" | "weight" | "hometown" | "key_stat";
type SortDir = "asc" | "desc";

const columns: { key: SortKey; label: string; className?: string }[] = [
  { key: "jersey_number", label: "#", className: "w-12" },
  { key: "last_name", label: "Name", className: "w-44" },
  { key: "position", label: "Pos", className: "w-16" },
  { key: "year", label: "Yr", className: "w-14" },
  { key: "bats_throws", label: "B/T", className: "w-14" },
  { key: "height", label: "Ht", className: "w-16" },
  { key: "weight", label: "Wt", className: "w-14" },
  { key: "hometown", label: "Hometown" },
  { key: "key_stat", label: "Key Stat", className: "w-28" },
];

const yearOrder: Record<string, number> = { Fr: 1, So: 2, Jr: 3, Sr: 4, "R-Fr": 1.5, "R-So": 2.5, "R-Jr": 3.5, "R-Sr": 4.5, Grad: 5 };

function getKeyStat(player: Player, stats: PlayerStats[]): string {
  const s = stats.find((st) => st.player_id === player.id);
  if (!s) return "—";
  if (s.stat_type === "pitching") {
    return s.era != null ? `${s.era.toFixed(2)} ERA` : "—";
  }
  return s.batting_avg != null ? `${s.batting_avg.toFixed(3)} AVG` : "—";
}

export function RosterTable({ players, stats, onSelectPlayer, selectedPlayerId, searchQuery }: RosterTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("jersey_number");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const filtered = useMemo(() => {
    if (!searchQuery) return players;
    const q = searchQuery.toLowerCase();
    return players.filter(
      (p) =>
        `${p.first_name} ${p.last_name}`.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q) ||
        p.jersey_number?.includes(q) ||
        p.hometown?.toLowerCase().includes(q)
    );
  }, [players, searchQuery]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "jersey_number":
          cmp = (parseInt(a.jersey_number || "999") || 999) - (parseInt(b.jersey_number || "999") || 999);
          break;
        case "last_name":
          cmp = a.last_name.localeCompare(b.last_name);
          break;
        case "position":
          cmp = a.position.localeCompare(b.position);
          break;
        case "year":
          cmp = (yearOrder[a.year] ?? 99) - (yearOrder[b.year] ?? 99);
          break;
        case "bats_throws":
          cmp = `${a.bats}/${a.throws}`.localeCompare(`${b.bats}/${b.throws}`);
          break;
        case "height":
          cmp = (a.height || "").localeCompare(b.height || "");
          break;
        case "weight":
          cmp = (parseInt(a.weight || "0") || 0) - (parseInt(b.weight || "0") || 0);
          break;
        case "hometown":
          cmp = (a.hometown || "").localeCompare(b.hometown || "");
          break;
        case "key_stat": {
          const sa = getKeyStat(a, stats);
          const sb = getKeyStat(b, stats);
          cmp = sa.localeCompare(sb);
          break;
        }
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir, stats]);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-surface border-b border-border">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-3 py-2 text-left text-xs font-medium text-text-muted cursor-pointer hover:text-text select-none ${col.className || ""}`}
                onClick={() => handleSort(col.key)}
              >
                {col.label}
                {sortKey === col.key && (
                  <span className="ml-1">{sortDir === "asc" ? "↑" : "↓"}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((player) => (
            <tr
              key={player.id}
              className={`border-b border-border/50 cursor-pointer transition-colors ${
                selectedPlayerId === player.id
                  ? "bg-elevated"
                  : "hover:bg-surface"
              }`}
              onClick={() => onSelectPlayer(player)}
            >
              <td className="px-3 py-2 text-text-muted font-mono text-xs">
                {player.jersey_number || "—"}
              </td>
              <td className="px-3 py-2 font-medium">
                {player.first_name} {player.last_name}
              </td>
              <td className="px-3 py-2 text-text-muted">{player.position}</td>
              <td className="px-3 py-2 text-text-muted">{player.year}</td>
              <td className="px-3 py-2 text-text-muted">
                {player.bats}/{player.throws}
              </td>
              <td className="px-3 py-2 text-text-muted">{player.height || "—"}</td>
              <td className="px-3 py-2 text-text-muted">{player.weight || "—"}</td>
              <td className="px-3 py-2 text-text-muted">
                {player.hometown ? `${player.hometown}, ${player.home_state || ""}` : "—"}
              </td>
              <td className="px-3 py-2 text-accent font-mono text-xs">
                {getKeyStat(player, stats)}
              </td>
            </tr>
          ))}
          {sorted.length === 0 && (
            <tr>
              <td colSpan={9} className="px-3 py-8 text-center text-text-muted">
                No players found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

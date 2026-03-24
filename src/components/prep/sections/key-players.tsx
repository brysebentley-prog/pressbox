"use client";

import { useState } from "react";
import type { KeyPlayersContent } from "@/types/prep-report";
import { Badge } from "@/components/ui/badge";

interface KeyPlayersSectionProps {
  content: KeyPlayersContent;
  onChange: (content: KeyPlayersContent) => void;
  teamName: string;
  side: "home" | "away";
}

export function KeyPlayersSection({
  content,
  onChange,
  teamName,
}: KeyPlayersSectionProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  function handleNuggetUpdate(index: number, nugget: string) {
    const players = [...content.players];
    players[index] = { ...players[index], nugget };
    onChange({ players });
    setEditingIndex(null);
  }

  return (
    <div>
      <div className="text-xs text-text-muted mb-3">{teamName}</div>
      <div className="grid gap-3 sm:grid-cols-2">
        {content.players.map((player, i) => (
          <div
            key={player.playerId || i}
            className="rounded-lg border border-border/50 bg-elevated/30 p-3"
          >
            {/* Player header */}
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-text">
                    {player.name}
                  </span>
                  <Badge variant="gold">#{player.number}</Badge>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Badge variant="teal">{player.position}</Badge>
                  <span className="text-xs text-text-muted">{player.year}</span>
                </div>
              </div>

              {/* Hot/Cold indicator */}
              {player.trend === "hot" && (
                <div className="flex items-center gap-1 text-xs rounded-full px-2 py-0.5 bg-red/10 text-red">
                  <span>HOT</span>
                </div>
              )}
              {player.trend === "cold" && (
                <div className="flex items-center gap-1 text-xs rounded-full px-2 py-0.5 bg-[#4488ff]/10 text-[#4488ff]">
                  <span>COLD</span>
                </div>
              )}
            </div>

            {/* Key stats */}
            <div className="text-sm font-mono text-accent mb-2">
              {player.keyStats}
            </div>

            {/* Trend detail */}
            {player.trendDetail && (
              <div className="text-xs text-text-muted mb-2">
                {player.trendDetail}
              </div>
            )}

            {/* Story nugget */}
            {editingIndex === i ? (
              <textarea
                className="w-full bg-transparent border border-border rounded px-2 py-1 text-xs text-text/80 leading-relaxed focus:outline-none focus:ring-1 focus:ring-accent/50 resize-y"
                defaultValue={player.nugget}
                rows={2}
                autoFocus
                onBlur={(e) => handleNuggetUpdate(i, e.target.value)}
              />
            ) : (
              <p
                className="text-xs text-text/80 leading-relaxed border-t border-border/30 pt-2 cursor-text hover:bg-elevated/50 rounded transition-colors"
                onClick={() => setEditingIndex(i)}
              >
                {player.nugget}
              </p>
            )}

            {/* VS opponent stats */}
            {player.vsOpponent && (
              <div className="text-xs text-text-muted mt-1 italic">
                vs opponent: {player.vsOpponent}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

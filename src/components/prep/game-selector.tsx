"use client";

import { useState } from "react";
import type { Team, Game } from "@/types/database";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface GameSelectorProps {
  teams: Team[];
  homeTeam: Team | null;
  awayTeamId: string | null;
  upcomingGames: (Game & { away_team?: Team; home_team?: Team })[];
  onSelectOpponent: (teamId: string) => void;
  onSelectGame: (gameId: string, opponentId: string) => void;
}

export function GameSelector({
  teams,
  homeTeam,
  awayTeamId,
  upcomingGames,
  onSelectOpponent,
  onSelectGame,
}: GameSelectorProps) {
  const [search, setSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const awayTeam = teams.find((t) => t.id === awayTeamId);

  const filteredTeams = teams.filter((t) => {
    if (homeTeam && t.id === homeTeam.id) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      t.name.toLowerCase().includes(q) ||
      t.mascot.toLowerCase().includes(q) ||
      t.abbreviation.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      {/* Team cards */}
      <div className="flex items-center gap-4">
        {/* Home team */}
        <div className="flex-1 rounded-lg border border-border bg-surface overflow-hidden">
          <div
            className="h-1"
            style={{
              background: homeTeam
                ? `linear-gradient(to right, ${homeTeam.primary_color}, ${homeTeam.secondary_color})`
                : "var(--color-border)",
            }}
          />
          <div className="p-4">
            <div className="text-[10px] uppercase tracking-wider text-text-muted mb-2">Your Team</div>
            {homeTeam ? (
              <div>
                <div className="font-semibold text-text">
                  {homeTeam.name} {homeTeam.mascot}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="gold">
                    {homeTeam.wins}-{homeTeam.losses}
                  </Badge>
                  <span className="text-xs text-text-muted">{homeTeam.conference}</span>
                </div>
              </div>
            ) : (
              <div className="text-sm text-text-muted">
                Set your home team in Settings
              </div>
            )}
          </div>
        </div>

        {/* VS divider */}
        <div className="text-text-muted text-sm font-medium shrink-0">vs</div>

        {/* Opponent selector */}
        <div className="flex-1 rounded-lg border border-border bg-surface overflow-hidden relative">
          <div
            className="h-1"
            style={{
              background: awayTeam
                ? `linear-gradient(to right, ${awayTeam.primary_color}, ${awayTeam.secondary_color})`
                : "var(--color-border)",
            }}
          />
          <div className="p-4">
            <div className="text-[10px] uppercase tracking-wider text-text-muted mb-2">Opponent</div>
            {awayTeam && !dropdownOpen ? (
              <div>
                <button
                  onClick={() => setDropdownOpen(true)}
                  className="text-left w-full"
                >
                  <div className="font-semibold text-text">
                    {awayTeam.name} {awayTeam.mascot}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="gold">
                      {awayTeam.wins}-{awayTeam.losses}
                    </Badge>
                    <span className="text-xs text-text-muted">{awayTeam.conference}</span>
                    <span className="text-xs text-accent ml-auto">Change</span>
                  </div>
                </button>
              </div>
            ) : (
              <div>
                <Input
                  placeholder="Search teams..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onFocus={() => setDropdownOpen(true)}
                  autoFocus={dropdownOpen}
                />
                {dropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => {
                        setDropdownOpen(false);
                        setSearch("");
                      }}
                    />
                    <div className="absolute left-0 right-0 top-full mt-1 z-20 rounded-lg border border-border bg-elevated shadow-lg max-h-60 overflow-y-auto">
                      {filteredTeams.length === 0 ? (
                        <div className="p-3 text-sm text-text-muted">No teams found</div>
                      ) : (
                        filteredTeams.map((team) => (
                          <button
                            key={team.id}
                            className="w-full text-left px-3 py-2 hover:bg-surface transition-colors flex items-center justify-between"
                            onClick={() => {
                              onSelectOpponent(team.id);
                              setDropdownOpen(false);
                              setSearch("");
                            }}
                          >
                            <div>
                              <div className="text-sm font-medium text-text">
                                {team.name} {team.mascot}
                              </div>
                              <div className="text-xs text-text-muted">{team.conference}</div>
                            </div>
                            <Badge variant="default">
                              {team.wins}-{team.losses}
                            </Badge>
                          </button>
                        ))
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming games row */}
      {upcomingGames.length > 0 && (
        <div>
          <div className="text-xs text-text-muted mb-2">Upcoming Games</div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {upcomingGames.map((game) => {
              const isHome = homeTeam?.id === game.home_team_id;
              const opponent = isHome ? game.away_team : game.home_team;
              const gameDate = new Date(game.date + "T00:00:00");
              const isSelected =
                awayTeamId === (isHome ? game.away_team_id : game.home_team_id);

              return (
                <button
                  key={game.id}
                  onClick={() => {
                    const oppId = isHome ? game.away_team_id : game.home_team_id;
                    onSelectGame(game.id, oppId);
                  }}
                  className={`shrink-0 rounded-lg border px-3 py-2 text-left transition-colors ${
                    isSelected
                      ? "border-accent bg-accent/10"
                      : "border-border bg-surface hover:bg-elevated"
                  }`}
                >
                  <div className="text-sm font-medium text-text">
                    {isHome ? "vs" : "@"} {opponent?.name ?? "TBD"}
                  </div>
                  <div className="text-xs text-text-muted mt-0.5">
                    {gameDate.toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                    {game.series_game && ` · Game ${game.series_game}`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useGameModeStore } from "@/stores/game-mode-store";
import { TopBar } from "@/components/game-mode/top-bar";
import { LiveField } from "@/components/game-mode/live-field";
import { BatterNotes } from "@/components/game-mode/batter-notes";
import { StatsPanel } from "@/components/game-mode/stats-panel";
import { InsightsPanel } from "@/components/game-mode/insights-panel";
import { LineupCard } from "@/components/game-mode/lineup-card";
import { FillerBank } from "@/components/game-mode/filler-bank";
import { QuickNotes } from "@/components/game-mode/quick-notes";
import type { Team, Game } from "@/types/database";

function GameSetup({
  onStart,
}: {
  onStart: (homeId: string, awayId: string, gameId?: string) => void;
}) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [homeTeamId, setHomeTeamId] = useState("");
  const [awayTeamId, setAwayTeamId] = useState("");
  const [selectedGameId, setSelectedGameId] = useState("");
  const [loadingTeams, setLoadingTeams] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from("teams")
        .select("*")
        .order("name");
      if (data) {
        const teamList = data as Team[];
        setTeams(teamList);
        if (teamList.length > 0) setHomeTeamId(teamList[0].id);
        if (teamList.length > 1) setAwayTeamId(teamList[1].id);
      }

      // Load games for today or all upcoming
      const { data: gamesData } = await supabase
        .from("games")
        .select("*")
        .order("date", { ascending: false })
        .limit(20);
      if (gamesData) setGames(gamesData as Game[]);

      setLoadingTeams(false);
    }
    load();
  }, []);

  // Auto-fill teams when a game is selected
  useEffect(() => {
    if (selectedGameId) {
      const game = games.find((g) => g.id === selectedGameId);
      if (game) {
        setHomeTeamId(game.home_team_id);
        setAwayTeamId(game.away_team_id);
      }
    }
  }, [selectedGameId, games]);

  if (loadingTeams) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-text-muted text-sm">Loading teams...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-full">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-white text-2xl font-bold tracking-tight">
            GAME MODE
          </h1>
          <p className="text-text-muted text-sm mt-1">
            Select teams to start your broadcast
          </p>
        </div>

        <div className="bg-[#111111] border border-white/[0.06] rounded-lg p-5 space-y-4">
          {/* Game selector */}
          {games.length > 0 && (
            <div>
              <label className="text-[10px] uppercase tracking-wider text-[#666] block mb-1.5">
                Select a Game (optional)
              </label>
              <select
                value={selectedGameId}
                onChange={(e) => setSelectedGameId(e.target.value)}
                className="w-full rounded-md bg-surface border border-border px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50"
              >
                <option value="">— Manual Setup —</option>
                {games.map((g) => {
                  const home = teams.find((t) => t.id === g.home_team_id);
                  const away = teams.find((t) => t.id === g.away_team_id);
                  return (
                    <option key={g.id} value={g.id}>
                      {away?.abbreviation || "?"} @ {home?.abbreviation || "?"} — {g.date}
                      {g.status !== "scheduled" ? ` (${g.status})` : ""}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {/* Home team */}
          <div>
            <label className="text-[10px] uppercase tracking-wider text-[#666] block mb-1.5">
              Home Team
            </label>
            <select
              value={homeTeamId}
              onChange={(e) => setHomeTeamId(e.target.value)}
              className="w-full rounded-md bg-surface border border-border px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50"
            >
              <option value="">Select home team</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} {t.mascot}
                </option>
              ))}
            </select>
          </div>

          {/* Away team */}
          <div>
            <label className="text-[10px] uppercase tracking-wider text-[#666] block mb-1.5">
              Away Team
            </label>
            <select
              value={awayTeamId}
              onChange={(e) => setAwayTeamId(e.target.value)}
              className="w-full rounded-md bg-surface border border-border px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50"
            >
              <option value="">Select away team</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} {t.mascot}
                </option>
              ))}
            </select>
          </div>

          {/* Start button */}
          <button
            onClick={() => {
              if (homeTeamId && awayTeamId) {
                onStart(homeTeamId, awayTeamId, selectedGameId || undefined);
              }
            }}
            disabled={!homeTeamId || !awayTeamId}
            className="w-full py-2.5 rounded-md text-sm font-semibold bg-accent text-black hover:bg-accent-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Enter Game Mode
          </button>
        </div>

        {/* Min width note */}
        <p className="text-[10px] text-[#555] text-center">
          Game Mode is designed for laptop/desktop. Best at 1280px or wider.
        </p>
      </div>
    </div>
  );
}

function GameModeLayout() {
  const { layoutPreset, editMode, loading } = useGameModeStore();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-text-muted text-sm">Loading game data...</div>
      </div>
    );
  }

  // Layout configurations using CSS Grid
  const layoutClasses: Record<string, string> = {
    "field-focus":
      "grid-cols-[55%_45%] grid-rows-[1fr_1fr]",
    balanced:
      "grid-cols-[40%_30%_30%] grid-rows-[1fr_1fr]",
    "notes-heavy":
      "grid-cols-[45%_55%] grid-rows-[auto_1fr]",
    minimal:
      "grid-cols-[50%_50%] grid-rows-[1fr]",
    custom:
      "grid-cols-[55%_45%] grid-rows-[1fr_1fr]",
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar />

      {/* Panel grid */}
      <div
        className={`flex-1 grid gap-1.5 p-1.5 min-h-0 overflow-hidden ${layoutClasses[layoutPreset]}`}
      >
        {layoutPreset === "field-focus" && (
          <FieldFocusLayout editMode={editMode} />
        )}
        {layoutPreset === "balanced" && (
          <BalancedLayout editMode={editMode} />
        )}
        {layoutPreset === "notes-heavy" && (
          <NotesHeavyLayout editMode={editMode} />
        )}
        {layoutPreset === "minimal" && (
          <MinimalLayout editMode={editMode} />
        )}
        {layoutPreset === "custom" && (
          <FieldFocusLayout editMode={editMode} />
        )}
      </div>
    </div>
  );
}

function FieldFocusLayout({ editMode }: { editMode: boolean }) {
  return (
    <>
      {/* Left: Live Field spanning both rows */}
      <div className="row-span-2 min-h-0 overflow-hidden">
        <LiveField editMode={editMode} />
      </div>
      {/* Top right: Notes */}
      <div className="min-h-0 overflow-hidden">
        <BatterNotes editMode={editMode} />
      </div>
      {/* Bottom right: split between Stats and Lineup */}
      <div className="grid grid-cols-2 gap-1.5 min-h-0 overflow-hidden">
        <StatsPanel editMode={editMode} />
        <LineupCard editMode={editMode} />
      </div>
    </>
  );
}

function BalancedLayout({ editMode }: { editMode: boolean }) {
  return (
    <>
      {/* Top row */}
      <div className="min-h-0 overflow-hidden">
        <LiveField editMode={editMode} />
      </div>
      <div className="min-h-0 overflow-hidden">
        <BatterNotes editMode={editMode} />
      </div>
      <div className="min-h-0 overflow-hidden">
        <LineupCard editMode={editMode} />
      </div>
      {/* Bottom row */}
      <div className="min-h-0 overflow-hidden">
        <StatsPanel editMode={editMode} />
      </div>
      <div className="min-h-0 overflow-hidden">
        <InsightsPanel editMode={editMode} />
      </div>
      <div className="min-h-0 overflow-hidden">
        <FillerBank editMode={editMode} />
      </div>
    </>
  );
}

function NotesHeavyLayout({ editMode }: { editMode: boolean }) {
  return (
    <>
      {/* Left column: Live Field on top, Quick Notes below */}
      <div className="min-h-0 overflow-hidden">
        <LiveField editMode={editMode} />
      </div>
      {/* Right column: Notes (large), spanning row */}
      <div className="row-span-2 min-h-0 overflow-hidden">
        <BatterNotes editMode={editMode} />
      </div>
      {/* Bottom left: stats + lineup side by side */}
      <div className="grid grid-cols-2 gap-1.5 min-h-0 overflow-hidden">
        <StatsPanel editMode={editMode} />
        <LineupCard editMode={editMode} />
      </div>
    </>
  );
}

function MinimalLayout({ editMode }: { editMode: boolean }) {
  return (
    <>
      <div className="min-h-0 overflow-hidden">
        <LiveField editMode={editMode} />
      </div>
      <div className="min-h-0 overflow-hidden">
        <BatterNotes editMode={editMode} />
      </div>
    </>
  );
}

export default function GameModePage() {
  const { dataLoaded, loadGameData } = useGameModeStore();

  const handleStart = async (
    homeTeamId: string,
    awayTeamId: string,
    gameId?: string
  ) => {
    await loadGameData(homeTeamId, awayTeamId, gameId);
  };

  return (
    <div className="h-[calc(100vh-0px)] -m-6 flex flex-col bg-[#09090B]">
      {dataLoaded ? <GameModeLayout /> : <GameSetup onStart={handleStart} />}
    </div>
  );
}

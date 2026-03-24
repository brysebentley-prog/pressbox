"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Team, Player, PlayerStats, Game, PrepReport } from "@/types/database";
import type { PrepReportContent } from "@/types/prep-report";
import {
  GameProvider,
  useGameState,
  type Tip,
  type LineupPlayer,
  type LayoutPreset,
  type GameScore,
} from "@/lib/game-state";
import { LiveFieldPanel } from "@/components/game/live-field-panel";
import { NotesPanel } from "@/components/game/notes-panel";
import { StatsPanel } from "@/components/game/stats-panel";
import { InsightsPanel } from "@/components/game/insights-panel";
import { LineupPanel } from "@/components/game/lineup-panel";
import { FillerPanel } from "@/components/game/filler-panel";
import { QuickNotesPanel } from "@/components/game/quick-notes-panel";

export default function GameModePage() {
  return (
    <GameProvider>
      <GameModeInner />
    </GameProvider>
  );
}

function GameModeInner() {
  const { state, dispatch } = useGameState();
  const [screenTooSmall, setScreenTooSmall] = useState(false);

  // Check screen size
  useEffect(() => {
    function check() {
      setScreenTooSmall(window.innerWidth < 1280);
    }
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Load all data on mount
  useEffect(() => {
    loadGameData(dispatch);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (screenTooSmall) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <div className="text-center max-w-md">
          <div className="text-4xl mb-4">&#9918;</div>
          <h2 className="text-lg font-semibold text-[#F5F5F5] mb-2">
            Larger Screen Required
          </h2>
          <p className="text-sm text-[#888]">
            Game Mode is designed for laptop/desktop displays. Please use a
            screen at least 1280px wide for the best broadcast experience.
          </p>
        </div>
      </div>
    );
  }

  if (state.loading) {
    return (
      <div className="flex items-center justify-center h-[80vh] text-[#888]">
        Loading Game Mode...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-1px)] -mt-4 -mr-4 -mb-4 overflow-hidden">
      {/* Top Bar */}
      <TopBar />

      {/* Panel Grid */}
      <div className="flex-1 min-h-0 p-2 bg-[#09090B]">
        <LayoutGrid layout={state.layout} />
      </div>
    </div>
  );
}

// ─── Top Bar ───

function TopBar() {
  const { state, dispatch } = useGameState();
  const { homeTeam, awayTeam, status, layout, editMode } = state;

  const presets: { key: LayoutPreset; label: string }[] = [
    { key: "field_focus", label: "Field Focus" },
    { key: "balanced", label: "Balanced" },
    { key: "notes_heavy", label: "Notes Heavy" },
    { key: "minimal", label: "Minimal" },
    { key: "custom", label: "Custom" },
  ];

  return (
    <div className="shrink-0 border-b border-[rgba(255,255,255,0.06)] bg-[#111] px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Left */}
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-bold text-[#F5F5F5]">GAME MODE</h1>
            <StatusBadge status={status} />
          </div>
          <p className="text-xs text-[#888] mt-0.5">
            {homeTeam && awayTeam
              ? `${homeTeam.name} vs ${awayTeam.name}${homeTeam.stadium ? ` · ${homeTeam.stadium}` : ""}${homeTeam.conference ? ` · ${homeTeam.conference}` : ""}`
              : "Select a game to get started"}
          </p>
        </div>

        {/* Center: Presets */}
        <div className="hidden lg:flex items-center gap-1">
          {presets.map((p) => (
            <button
              key={p.key}
              onClick={() => dispatch({ type: "SET_LAYOUT", payload: p.key })}
              className={`px-3 py-1 text-xs transition-colors rounded ${
                layout === p.key
                  ? "text-accent border-b-2 border-accent"
                  : "text-[#888] hover:text-[#CCC]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Right */}
        <button
          onClick={() => dispatch({ type: "TOGGLE_EDIT_MODE" })}
          className={`text-xs px-3 py-1.5 rounded border transition-colors ${
            editMode
              ? "border-accent text-accent"
              : "border-[rgba(255,255,255,0.1)] text-[#888] hover:text-[#CCC]"
          }`}
        >
          {editMode ? "Lock Layout" : "Edit Layout"}
        </button>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: "pre_game" | "live" | "post_game" }) {
  if (status === "live") {
    return (
      <div className="flex items-center gap-1.5 bg-red/20 text-red px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider">
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red" />
        </span>
        Live
      </div>
    );
  }
  const label = status === "pre_game" ? "Pre-Game" : "Post-Game";
  return (
    <span className="bg-[#222] text-[#888] px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider">
      {label}
    </span>
  );
}

// ─── Layout Grid ───

function LayoutGrid({ layout }: { layout: LayoutPreset }) {
  switch (layout) {
    case "field_focus":
      return (
        <div className="h-full grid grid-cols-[55%_45%] grid-rows-[1fr_1fr] gap-2">
          <div className="row-span-2 min-h-0">
            <LiveFieldPanel />
          </div>
          <div className="min-h-0">
            <NotesPanel />
          </div>
          <div className="grid grid-cols-2 gap-2 min-h-0">
            <StatsPanel />
            <LineupPanel />
          </div>
        </div>
      );

    case "balanced":
      return (
        <div className="h-full grid grid-cols-3 grid-rows-2 gap-2">
          <div className="min-h-0 col-span-1">
            <LiveFieldPanel />
          </div>
          <div className="min-h-0">
            <NotesPanel />
          </div>
          <div className="min-h-0">
            <LineupPanel />
          </div>
          <div className="min-h-0">
            <StatsPanel />
          </div>
          <div className="min-h-0">
            <InsightsPanel />
          </div>
          <div className="min-h-0">
            <FillerPanel />
          </div>
        </div>
      );

    case "notes_heavy":
      return (
        <div className="h-full grid grid-cols-[30%_55%_15%] grid-rows-1 gap-2">
          <div className="min-h-0">
            <LiveFieldPanel />
          </div>
          <div className="min-h-0">
            <NotesPanel />
          </div>
          <div className="min-h-0 flex flex-col gap-2">
            <div className="flex-1 min-h-0">
              <LineupPanel />
            </div>
            <div className="flex-1 min-h-0">
              <StatsPanel />
            </div>
          </div>
        </div>
      );

    case "minimal":
      return (
        <div className="h-full grid grid-cols-2 gap-2">
          <div className="min-h-0">
            <LiveFieldPanel />
          </div>
          <div className="min-h-0">
            <NotesPanel />
          </div>
        </div>
      );

    case "custom":
    default:
      // Custom defaults to balanced layout
      return (
        <div className="h-full grid grid-cols-3 grid-rows-2 gap-2">
          <div className="min-h-0">
            <LiveFieldPanel />
          </div>
          <div className="min-h-0">
            <NotesPanel />
          </div>
          <div className="min-h-0">
            <LineupPanel />
          </div>
          <div className="min-h-0">
            <StatsPanel />
          </div>
          <div className="min-h-0">
            <InsightsPanel />
          </div>
          <div className="min-h-0">
            <QuickNotesPanel />
          </div>
        </div>
      );
  }
}

// ─── Data Loading ───

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function loadGameData(dispatch: (action: any) => void) {
  const supabase = createClient();

  // Get announcer profile for home team
  const { data: profiles } = await supabase
    .from("announcer_profiles")
    .select("*")
    .limit(1);
  const profile = profiles?.[0] as { favorite_teams?: string[] } | undefined;

  // Get all teams
  const { data: teamsData } = await supabase
    .from("teams")
    .select("*")
    .order("name");
  const allTeams = (teamsData as Team[]) ?? [];
  const favoriteId = profile?.favorite_teams?.[0];
  const homeTeam = favoriteId
    ? allTeams.find((t) => t.id === favoriteId) ?? allTeams[0]
    : allTeams[0];

  if (!homeTeam) {
    dispatch({ type: "SET_INITIAL_DATA", payload: {} });
    return;
  }

  const today = new Date().toISOString().split("T")[0];

  // Find today's game or next upcoming game
  const { data: gamesData } = await supabase
    .from("games")
    .select("*")
    .or(`home_team_id.eq.${homeTeam.id},away_team_id.eq.${homeTeam.id}`)
    .gte("date", today)
    .order("date")
    .limit(1);

  const game = (gamesData as Game[])?.[0] ?? null;
  const isHome = game?.home_team_id === homeTeam.id;
  const awayTeam = game
    ? allTeams.find((t) => t.id === (isHome ? game.away_team_id : game.home_team_id))
    : allTeams.find((t) => t.id !== homeTeam.id) ?? null;

  // Parallel data loading
  const homeId = homeTeam.id;
  const awayId = awayTeam?.id;

  const [homePlayersRes, awayPlayersRes] = await Promise.all([
    supabase.from("players").select("*").eq("team_id", homeId).order("last_name"),
    awayId
      ? supabase.from("players").select("*").eq("team_id", awayId).order("last_name")
      : Promise.resolve({ data: [] as Player[] }),
  ]);

  const homePlayers = ((homePlayersRes as unknown as { data: Player[] | null }).data ?? []) as Player[];
  const awayPlayers = ((awayPlayersRes as unknown as { data: Player[] | null }).data ?? []) as Player[];
  const allPlayerIds = [...homePlayers.map((p) => p.id), ...awayPlayers.map((p) => p.id)];

  // Load stats, tips, prep report, notes in parallel
  const [statsRes, tipsRes, prepRes, notesRes] = await Promise.all([
    allPlayerIds.length > 0
      ? supabase.from("player_stats").select("*").in("player_id", allPlayerIds)
      : Promise.resolve({ data: [] }),
    allPlayerIds.length > 0
      ? supabase.from("ai_tips").select("*").in("player_id", allPlayerIds)
      : Promise.resolve({ data: [] }),
    game
      ? supabase.from("prep_reports").select("*").eq("game_id", game.id).order("created_at", { ascending: false }).limit(1)
      : Promise.resolve({ data: [] }),
    supabase.from("announcer_notes").select("*").order("created_at", { ascending: false }).limit(50),
  ]);

  const allStats = ((statsRes as { data: PlayerStats[] | null }).data ?? []) as PlayerStats[];
  const homeStats = allStats.filter((s) => homePlayers.some((p) => p.id === s.player_id));
  const awayStats = allStats.filter((s) => awayPlayers.some((p) => p.id === s.player_id));

  const rawTips = ((tipsRes as { data: Array<{ id: string; player_id: string | null; category: string; content: string; used: boolean }> | null }).data ?? []);
  const prepReport = ((prepRes as { data: PrepReport[] | null }).data ?? [])[0] ?? null;
  const prepContent = prepReport?.content as PrepReportContent | null;

  const rawNotes = ((notesRes as { data: Array<{ id: string; player_id: string | null; content: string }> | null }).data ?? []);

  // Build tips array from multiple sources
  const tips: Tip[] = [];

  // From ai_tips
  for (const t of rawTips) {
    const catMap: Record<string, Tip["category"]> = {
      storyline: "spotlight",
      stat_nugget: "stat",
      historical: "filler",
      pronunciation: "filler",
      human_interest: "spotlight",
    };
    tips.push({
      id: t.id,
      playerId: t.player_id,
      category: catMap[t.category] ?? "filler",
      text: t.content,
      used: t.used,
      source: "ai_tip",
    });
  }

  // From prep report — storylines
  if (prepContent?.topStorylines) {
    for (const s of prepContent.topStorylines.storylines) {
      tips.push({
        id: `prep-story-${tips.length}`,
        playerId: null,
        category: "situational",
        text: `${s.title}: ${s.body}`,
        used: false,
        source: "prep_report",
      });
    }
  }

  // From prep report — key players (home + away)
  const addPlayerTips = (players: PrepReportContent["keyPlayersHome"], source: string) => {
    if (!players) return;
    for (const p of players.players) {
      if (p.nugget) {
        tips.push({
          id: `${source}-nugget-${tips.length}`,
          playerId: p.playerId || null,
          category: "spotlight",
          text: p.nugget,
          used: false,
          source: "prep_report",
        });
      }
    }
  };
  addPlayerTips(prepContent?.keyPlayersHome, "home");
  addPlayerTips(prepContent?.keyPlayersAway, "away");

  // From prep report — filler bank
  const fillerItems: Array<{ id: string; text: string; used: boolean }> = [];
  if (prepContent?.fillerBank) {
    for (const cat of prepContent.fillerBank.categories) {
      for (const item of cat.items) {
        fillerItems.push(item);
        tips.push({
          id: `filler-${item.id}`,
          playerId: null,
          category: "filler",
          text: item.text,
          used: item.used,
          source: "prep_report",
        });
      }
    }
  }

  // From announcer notes
  for (const n of rawNotes) {
    tips.push({
      id: `note-${n.id}`,
      playerId: n.player_id,
      category: "spotlight",
      text: n.content,
      used: false,
      source: "announcer_note",
    });
  }

  // From player bios
  for (const p of [...homePlayers, ...awayPlayers]) {
    if (p.bio_text) {
      tips.push({
        id: `bio-${p.id}`,
        playerId: p.id,
        category: "spotlight",
        text: p.bio_text,
        used: false,
        source: "bio",
      });
    }
  }

  // Build lineups (use position players sorted by position order for a reasonable default)
  const posOrder = ["C", "1B", "2B", "3B", "SS", "LF", "CF", "RF", "DH", "P"];
  const buildLineup = (players: Player[], stats: PlayerStats[]): LineupPlayer[] => {
    const batters = players
      .filter((p) => !["P", "RHP", "LHP", "SP", "RP"].includes(p.position))
      .slice(0, 9);
    return batters.map((p, i) => ({
      player: p,
      stats: stats.find((s) => s.player_id === p.id && s.stat_type === "batting") ?? null,
      battingOrder: i + 1,
      position: p.position,
    }));
  };

  const homeLineup = buildLineup(homePlayers, homeStats);
  const awayLineup = buildLineup(awayPlayers, awayStats);

  // Determine starting pitchers
  const findStarter = (players: Player[], stats: PlayerStats[]) => {
    const pitchers = players.filter((p) =>
      ["P", "RHP", "LHP", "SP", "RP"].includes(p.position) || p.position.includes("P")
    );
    // Pick the pitcher with the most starts
    let best: Player | null = null;
    let bestStarts = -1;
    for (const p of pitchers) {
      const s = stats.find((st) => st.player_id === p.id && st.stat_type === "pitching");
      if (s && (s.starts ?? 0) > bestStarts) {
        best = p;
        bestStarts = s.starts ?? 0;
      }
    }
    return best ?? pitchers[0] ?? null;
  };

  const homePitcher = findStarter(homePlayers, homeStats);
  const awayPitcher = findStarter(awayPlayers, awayStats);

  // Away bats first by default
  const startingPitcher = homePitcher; // home team pitches when away team bats
  const startingPitcherStats = startingPitcher
    ? allStats.find((s) => s.player_id === startingPitcher.id && s.stat_type === "pitching") ?? null
    : null;

  const score: GameScore = {
    away: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    home: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    awayHits: 0,
    homeHits: 0,
    awayErrors: 0,
    homeErrors: 0,
  };

  dispatch({
    type: "SET_INITIAL_DATA",
    payload: {
      homeTeam: homeTeam,
      awayTeam: awayTeam ?? null,
      game,
      prepReport,
      prepContent,
      homePlayers,
      awayPlayers,
      homeStats,
      awayStats,
      homeLineup,
      awayLineup,
      allTips: tips,
      fillerItems,
      currentPitcher: startingPitcher,
      currentPitcherStats: startingPitcherStats,
      selectedPlayerId: awayLineup[0]?.player.id ?? null,
      score,
      status: game?.status === "in_progress" ? "live" : "pre_game",
    },
  });
}

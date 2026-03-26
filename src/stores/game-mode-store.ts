import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type {
  Team,
  Player,
  PlayerStats,
  AiTip,
  AnnouncerNote,
  PrepReport,
  Game,
} from "@/types/database";

// Tip display categories mapped from DB categories
export type TipDisplayCategory =
  | "spotlight"
  | "stat"
  | "situational"
  | "color";

export interface DisplayTip {
  id: string;
  content: string;
  category: TipDisplayCategory;
  playerId: string | null;
  used: boolean;
  usedInGame: number | null; // which game of series
  source: "ai_tip" | "prep_report" | "announcer_note";
}

export interface LineupEntry {
  order: number; // 1-9
  playerId: string;
  position: string;
  substitutedFor: string | null; // player ID they replaced
}

export interface TodayBattingLine {
  ab: number;
  h: number;
  bb: number;
  k: number;
  rbi: number;
  r: number;
}

export interface TodayPitchingLine {
  ip: number;
  h: number;
  r: number;
  er: number;
  k: number;
  bb: number;
  pitchCount: number;
}

type GameStatus = "pre-game" | "live" | "post-game";
type LayoutPreset =
  | "field-focus"
  | "balanced"
  | "notes-heavy"
  | "minimal"
  | "custom";

interface GameModeState {
  // Loading
  loading: boolean;
  dataLoaded: boolean;

  // Game info
  gameId: string | null;
  game: Game | null;
  homeTeam: Team | null;
  awayTeam: Team | null;
  gameStatus: GameStatus;

  // Score & linescore
  homeScore: number;
  awayScore: number;
  inningScores: { home: (number | null)[]; away: (number | null)[] };
  homeHits: number;
  awayHits: number;
  homeErrors: number;
  awayErrors: number;

  // Current situation
  inning: number;
  isTopInning: boolean;
  balls: number;
  strikes: number;
  outs: number;
  runners: { first: boolean; second: boolean; third: boolean };

  // Lineups & current matchup
  homeLineup: LineupEntry[];
  awayLineup: LineupEntry[];
  currentBatterIndex: number; // index into the batting team's lineup
  homePitcherId: string | null;
  awayPitcherId: string | null;

  // Selected player for cross-panel communication
  selectedPlayerId: string | null;

  // Pre-loaded data
  players: Record<string, Player>;
  stats: Record<string, PlayerStats[]>;
  tips: DisplayTip[];
  announcerNotes: AnnouncerNote[];
  prepReport: PrepReport | null;
  quickNotes: string;
  pinnedNoteIds: Set<string>;

  // Layout
  layoutPreset: LayoutPreset;
  editMode: boolean;

  // Today's in-game stats
  todayBatting: Record<string, TodayBattingLine>;
  todayPitching: Record<string, TodayPitchingLine>;

  // Fill time highlight
  fillTimeTip: DisplayTip | null;

  // Actions
  loadGameData: (homeTeamId: string, awayTeamId: string, gameId?: string) => Promise<void>;
  setGameStatus: (status: GameStatus) => void;
  selectPlayer: (playerId: string | null) => void;
  advanceBatter: () => void;
  toggleRunner: (base: "first" | "second" | "third") => void;
  advanceBalls: () => void;
  advanceStrikes: () => void;
  advanceOuts: () => void;
  advanceInning: () => void;
  resetCount: () => void;
  markTipUsed: (tipId: string) => void;
  fillTime: () => void;
  clearFillTime: () => void;
  setLayoutPreset: (preset: LayoutPreset) => void;
  toggleEditMode: () => void;
  setQuickNotes: (notes: string) => void;
  togglePinNote: (noteId: string) => void;
  setHomeLineup: (lineup: LineupEntry[]) => void;
  setAwayLineup: (lineup: LineupEntry[]) => void;
  setHomePitcher: (playerId: string) => void;
  setAwayPitcher: (playerId: string) => void;
  addInningRun: (isHome: boolean) => void;
  incrementHits: (isHome: boolean) => void;
  incrementErrors: (isHome: boolean) => void;
  updateTodayBatting: (playerId: string, update: Partial<TodayBattingLine>) => void;
  updateTodayPitching: (playerId: string, update: Partial<TodayPitchingLine>) => void;
}

function mapTipCategory(
  dbCategory: string
): TipDisplayCategory {
  switch (dbCategory) {
    case "storyline":
    case "human_interest":
      return "spotlight";
    case "stat_nugget":
      return "stat";
    case "historical":
      return "situational";
    case "pronunciation":
      return "color";
    default:
      return "color";
  }
}

export const useGameModeStore = create<GameModeState>((set, get) => ({
  // Initial state
  loading: false,
  dataLoaded: false,
  gameId: null,
  game: null,
  homeTeam: null,
  awayTeam: null,
  gameStatus: "pre-game",

  homeScore: 0,
  awayScore: 0,
  inningScores: {
    home: [null, null, null, null, null, null, null, null, null],
    away: [null, null, null, null, null, null, null, null, null],
  },
  homeHits: 0,
  awayHits: 0,
  homeErrors: 0,
  awayErrors: 0,

  inning: 1,
  isTopInning: true,
  balls: 0,
  strikes: 0,
  outs: 0,
  runners: { first: false, second: false, third: false },

  homeLineup: [],
  awayLineup: [],
  currentBatterIndex: 0,
  homePitcherId: null,
  awayPitcherId: null,

  selectedPlayerId: null,

  players: {},
  stats: {},
  tips: [],
  announcerNotes: [],
  prepReport: null,
  quickNotes: "",
  pinnedNoteIds: new Set(),

  layoutPreset: "field-focus",
  editMode: false,

  todayBatting: {},
  todayPitching: {},

  fillTimeTip: null,

  // Actions
  loadGameData: async (homeTeamId, awayTeamId, gameId) => {
    set({ loading: true });
    const supabase = createClient();

    // Parallel queries
    const [
      homePlayersRes,
      awayPlayersRes,
      homeStatsRes,
      awayStatsRes,
      tipsRes,
      notesRes,
      prepRes,
      homeTeamRes,
      awayTeamRes,
      gameRes,
    ] = await Promise.all([
      supabase
        .from("players")
        .select("*")
        .eq("team_id", homeTeamId)
        .order("last_name"),
      supabase
        .from("players")
        .select("*")
        .eq("team_id", awayTeamId)
        .order("last_name"),
      supabase
        .from("player_stats")
        .select("*, players!inner(team_id)")
        .eq("players.team_id", homeTeamId),
      supabase
        .from("player_stats")
        .select("*, players!inner(team_id)")
        .eq("players.team_id", awayTeamId),
      gameId
        ? supabase.from("ai_tips").select("*").eq("game_id", gameId)
        : supabase
            .from("ai_tips")
            .select("*")
            .or(`team_id.eq.${homeTeamId},team_id.eq.${awayTeamId}`),
      gameId
        ? supabase.from("announcer_notes").select("*").eq("game_id", gameId)
        : supabase.from("announcer_notes").select("*").limit(0),
      gameId
        ? supabase
            .from("prep_reports")
            .select("*")
            .eq("game_id", gameId)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      supabase.from("teams").select("*").eq("id", homeTeamId).single(),
      supabase.from("teams").select("*").eq("id", awayTeamId).single(),
      gameId
        ? supabase.from("games").select("*").eq("id", gameId).single()
        : Promise.resolve({ data: null }),
    ]);

    // Build player map
    const players: Record<string, Player> = {};
    const allPlayers = [
      ...((homePlayersRes.data as Player[]) || []),
      ...((awayPlayersRes.data as Player[]) || []),
    ];
    for (const p of allPlayers) {
      players[p.id] = p;
    }

    // Build stats map
    const stats: Record<string, PlayerStats[]> = {};
    const allStats = [
      ...((homeStatsRes.data as PlayerStats[]) || []),
      ...((awayStatsRes.data as PlayerStats[]) || []),
    ];
    for (const s of allStats) {
      if (!stats[s.player_id]) stats[s.player_id] = [];
      stats[s.player_id].push(s);
    }

    // Build tips
    const tips: DisplayTip[] = ((tipsRes.data as AiTip[]) || []).map(
      (tip) => ({
        id: tip.id,
        content: tip.content,
        category: mapTipCategory(tip.category),
        playerId: tip.player_id,
        used: tip.used,
        usedInGame: null,
        source: "ai_tip" as const,
      })
    );

    // Add prep report content as tips if available
    const prepReport = (prepRes as { data: PrepReport | null }).data;
    if (prepReport?.content) {
      const content = prepReport.content as Record<string, unknown>;

      // Extract storylines
      if (Array.isArray(content.storylines)) {
        for (const s of content.storylines) {
          if (typeof s === "string") {
            tips.push({
              id: `prep-storyline-${tips.length}`,
              content: s,
              category: "situational",
              playerId: null,
              used: false,
              usedInGame: null,
              source: "prep_report",
            });
          }
        }
      }

      // Extract filler bank items
      if (Array.isArray(content.filler_bank)) {
        for (const f of content.filler_bank) {
          if (typeof f === "string") {
            tips.push({
              id: `prep-filler-${tips.length}`,
              content: f,
              category: "color",
              playerId: null,
              used: false,
              usedInGame: null,
              source: "prep_report",
            });
          }
        }
      }

      // Extract player notes
      if (
        content.key_players &&
        typeof content.key_players === "object" &&
        !Array.isArray(content.key_players)
      ) {
        const keyPlayers = content.key_players as Record<string, unknown>;
        for (const [playerId, notes] of Object.entries(keyPlayers)) {
          if (Array.isArray(notes)) {
            for (const note of notes) {
              if (typeof note === "string") {
                tips.push({
                  id: `prep-player-${tips.length}`,
                  content: note,
                  category: "spotlight",
                  playerId,
                  used: false,
                  usedInGame: null,
                  source: "prep_report",
                });
              }
            }
          }
        }
      }
    }

    // Build default lineups from players (first 9 position players for each team)
    const buildDefaultLineup = (teamPlayers: Player[]): LineupEntry[] => {
      const positionOrder = [
        "CF",
        "SS",
        "LF",
        "1B",
        "RF",
        "3B",
        "2B",
        "C",
        "DH",
      ];
      const sorted = [...teamPlayers]
        .filter((p) => !["P", "RHP", "LHP"].includes(p.position))
        .sort((a, b) => {
          const ai = positionOrder.indexOf(a.position);
          const bi = positionOrder.indexOf(b.position);
          return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
        });
      return sorted.slice(0, 9).map((p, i) => ({
        order: i + 1,
        playerId: p.id,
        position: p.position,
        substitutedFor: null,
      }));
    };

    const homePlayers = (homePlayersRes.data as Player[]) || [];
    const awayPlayers = (awayPlayersRes.data as Player[]) || [];

    // Find default pitchers
    const findPitcher = (teamPlayers: Player[]): string | null => {
      const pitcher = teamPlayers.find(
        (p) =>
          p.position === "P" ||
          p.position === "RHP" ||
          p.position === "LHP"
      );
      return pitcher?.id || null;
    };

    set({
      loading: false,
      dataLoaded: true,
      gameId: gameId || null,
      game: (gameRes as { data: Game | null }).data,
      homeTeam: (homeTeamRes.data as unknown as Team) ?? null,
      awayTeam: (awayTeamRes.data as unknown as Team) ?? null,
      players,
      stats,
      tips,
      announcerNotes: (notesRes.data as AnnouncerNote[]) || [],
      prepReport,
      homeLineup: buildDefaultLineup(homePlayers),
      awayLineup: buildDefaultLineup(awayPlayers),
      homePitcherId: findPitcher(homePlayers),
      awayPitcherId: findPitcher(awayPlayers),
      selectedPlayerId: null,
    });

    // Select first batter by default
    const state = get();
    const battingLineup = state.isTopInning
      ? state.awayLineup
      : state.homeLineup;
    if (battingLineup.length > 0) {
      set({ selectedPlayerId: battingLineup[0].playerId });
    }
  },

  setGameStatus: (status) => set({ gameStatus: status }),

  selectPlayer: (playerId) => set({ selectedPlayerId: playerId }),

  advanceBatter: () => {
    const state = get();
    const battingLineup = state.isTopInning
      ? state.awayLineup
      : state.homeLineup;
    if (battingLineup.length === 0) return;
    const nextIndex =
      (state.currentBatterIndex + 1) % battingLineup.length;
    set({
      currentBatterIndex: nextIndex,
      selectedPlayerId: battingLineup[nextIndex].playerId,
      balls: 0,
      strikes: 0,
    });
  },

  toggleRunner: (base) =>
    set((state) => ({
      runners: { ...state.runners, [base]: !state.runners[base] },
    })),

  advanceBalls: () => {
    const state = get();
    if (state.balls >= 3) {
      // Walk — reset count
      set({ balls: 0, strikes: 0 });
    } else {
      set({ balls: state.balls + 1 });
    }
  },

  advanceStrikes: () => {
    const state = get();
    if (state.strikes >= 2) {
      // Strikeout — advance outs, reset count
      const newOuts = state.outs + 1;
      if (newOuts >= 3) {
        // Side retired — advance inning
        get().advanceInning();
      } else {
        set({ outs: newOuts, balls: 0, strikes: 0 });
      }
    } else {
      set({ strikes: state.strikes + 1 });
    }
  },

  advanceOuts: () => {
    const state = get();
    const newOuts = state.outs + 1;
    if (newOuts >= 3) {
      get().advanceInning();
    } else {
      set({ outs: newOuts });
    }
  },

  advanceInning: () => {
    const state = get();
    if (state.isTopInning) {
      // Move to bottom of same inning
      set({
        isTopInning: false,
        outs: 0,
        balls: 0,
        strikes: 0,
        runners: { first: false, second: false, third: false },
        currentBatterIndex: 0,
      });
      // Select first batter in home lineup
      if (state.homeLineup.length > 0) {
        set({ selectedPlayerId: state.homeLineup[0].playerId });
      }
    } else {
      // Move to top of next inning
      const nextInning = state.inning + 1;
      set({
        inning: nextInning,
        isTopInning: true,
        outs: 0,
        balls: 0,
        strikes: 0,
        runners: { first: false, second: false, third: false },
        currentBatterIndex: 0,
      });
      // Select first batter in away lineup
      if (state.awayLineup.length > 0) {
        set({ selectedPlayerId: state.awayLineup[0].playerId });
      }
    }
  },

  resetCount: () => set({ balls: 0, strikes: 0 }),

  markTipUsed: (tipId) =>
    set((state) => ({
      tips: state.tips.map((t) =>
        t.id === tipId ? { ...t, used: true } : t
      ),
    })),

  fillTime: () => {
    const state = get();
    const unusedTips = state.tips.filter(
      (t) =>
        !t.used &&
        (t.category === "color" || t.category === "spotlight")
    );
    if (unusedTips.length === 0) return;
    const randomTip =
      unusedTips[Math.floor(Math.random() * unusedTips.length)];
    set({ fillTimeTip: randomTip });
  },

  clearFillTime: () => set({ fillTimeTip: null }),

  setLayoutPreset: (preset) => set({ layoutPreset: preset }),
  toggleEditMode: () => set((state) => ({ editMode: !state.editMode })),

  setQuickNotes: (notes) => set({ quickNotes: notes }),

  togglePinNote: (noteId) =>
    set((state) => {
      const newSet = new Set(state.pinnedNoteIds);
      if (newSet.has(noteId)) {
        newSet.delete(noteId);
      } else {
        newSet.add(noteId);
      }
      return { pinnedNoteIds: newSet };
    }),

  setHomeLineup: (lineup) => set({ homeLineup: lineup }),
  setAwayLineup: (lineup) => set({ awayLineup: lineup }),
  setHomePitcher: (playerId) => set({ homePitcherId: playerId }),
  setAwayPitcher: (playerId) => set({ awayPitcherId: playerId }),

  addInningRun: (isHome) =>
    set((state) => {
      const inningIdx = state.inning - 1;
      const key = isHome ? "home" : "away";
      const scores = { ...state.inningScores };
      const arr = [...scores[key]];
      // Extend array if needed for extras
      while (arr.length <= inningIdx) arr.push(null);
      arr[inningIdx] = (arr[inningIdx] || 0) + 1;
      scores[key] = arr;
      const totalKey = isHome ? "homeScore" : "awayScore";
      return {
        inningScores: scores,
        [totalKey]: (isHome ? state.homeScore : state.awayScore) + 1,
      };
    }),

  incrementHits: (isHome) =>
    set((state) =>
      isHome
        ? { homeHits: state.homeHits + 1 }
        : { awayHits: state.awayHits + 1 }
    ),

  incrementErrors: (isHome) =>
    set((state) =>
      isHome
        ? { homeErrors: state.homeErrors + 1 }
        : { awayErrors: state.awayErrors + 1 }
    ),

  updateTodayBatting: (playerId, update) =>
    set((state) => {
      const existing = state.todayBatting[playerId] ?? { ab: 0, h: 0, bb: 0, k: 0, rbi: 0, r: 0 };
      return {
        todayBatting: {
          ...state.todayBatting,
          [playerId]: { ...existing, ...update },
        },
      };
    }),

  updateTodayPitching: (playerId, update) =>
    set((state) => {
      const existing = state.todayPitching[playerId] ?? { ip: 0, h: 0, r: 0, er: 0, k: 0, bb: 0, pitchCount: 0 };
      return {
        todayPitching: {
          ...state.todayPitching,
          [playerId]: { ...existing, ...update },
        },
      };
    }),
}));

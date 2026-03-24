"use client";

import { createContext, useContext, useReducer, useCallback, type ReactNode } from "react";
import type { Team, Player, PlayerStats, Game, PrepReport } from "@/types/database";
import type { PrepReportContent, FillerItem } from "@/types/prep-report";

// ─── Types ───

export interface LineupPlayer {
  player: Player;
  stats: PlayerStats | null;
  battingOrder: number;
  position: string;
  subbed?: boolean;
  replacement?: LineupPlayer;
}

export interface Tip {
  id: string;
  playerId: string | null;
  category: "spotlight" | "stat" | "situational" | "filler";
  text: string;
  used: boolean;
  usedInGame?: number; // game number in series
  source: "ai_tip" | "prep_report" | "announcer_note" | "bio";
}

export interface GameScore {
  away: number[];
  home: number[];
  awayHits: number;
  homeHits: number;
  awayErrors: number;
  homeErrors: number;
}

export type LayoutPreset = "field_focus" | "balanced" | "notes_heavy" | "minimal" | "custom";
export type GameStatus = "pre_game" | "live" | "post_game";

export interface GameState {
  // Teams
  homeTeam: Team | null;
  awayTeam: Team | null;
  game: Game | null;
  prepReport: PrepReport | null;
  prepContent: PrepReportContent | null;

  // Rosters
  homePlayers: Player[];
  awayPlayers: Player[];
  homeStats: PlayerStats[];
  awayStats: PlayerStats[];

  // Lineups
  homeLineup: LineupPlayer[];
  awayLineup: LineupPlayer[];

  // Game situation
  status: GameStatus;
  inningHalf: "top" | "bottom";
  inning: number;
  balls: number;
  strikes: number;
  outs: number;
  runners: [boolean, boolean, boolean]; // 1st, 2nd, 3rd
  score: GameScore;

  // Current matchup
  battingTeam: "away" | "home";
  currentBatterIndex: number;
  currentPitcher: Player | null;
  currentPitcherStats: PlayerStats | null;

  // Tips & notes
  allTips: Tip[];
  fillerItems: FillerItem[];
  quickNotes: string;
  pinnedNotes: string[];
  highlightedTip: Tip | null;

  // UI
  layout: LayoutPreset;
  editMode: boolean;
  selectedPlayerId: string | null;
  loading: boolean;
}

// ─── Actions ───

type GameAction =
  | { type: "SET_INITIAL_DATA"; payload: Partial<GameState> }
  | { type: "SET_STATUS"; payload: GameStatus }
  | { type: "ADVANCE_COUNT"; payload: "ball" | "strike" | "out" }
  | { type: "RESET_COUNT" }
  | { type: "TOGGLE_RUNNER"; payload: 0 | 1 | 2 }
  | { type: "ADVANCE_INNING" }
  | { type: "UPDATE_SCORE"; payload: { team: "home" | "away"; inning: number; runs: number } }
  | { type: "NEXT_BATTER" }
  | { type: "SELECT_PLAYER"; payload: string | null }
  | { type: "SET_PITCHER"; payload: { player: Player; stats: PlayerStats | null } }
  | { type: "MARK_TIP_USED"; payload: { tipId: string; gameNumber?: number } }
  | { type: "FILL_TIME" }
  | { type: "SET_LAYOUT"; payload: LayoutPreset }
  | { type: "TOGGLE_EDIT_MODE" }
  | { type: "SET_QUICK_NOTES"; payload: string }
  | { type: "PIN_NOTE"; payload: string }
  | { type: "UNPIN_NOTE"; payload: number }
  | { type: "SET_TODAY_STATS"; payload: { playerId: string; line: string } };

// ─── Initial State ───

const initialState: GameState = {
  homeTeam: null,
  awayTeam: null,
  game: null,
  prepReport: null,
  prepContent: null,
  homePlayers: [],
  awayPlayers: [],
  homeStats: [],
  awayStats: [],
  homeLineup: [],
  awayLineup: [],
  status: "pre_game",
  inningHalf: "top",
  inning: 1,
  balls: 0,
  strikes: 0,
  outs: 0,
  runners: [false, false, false],
  score: {
    away: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    home: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    awayHits: 0,
    homeHits: 0,
    awayErrors: 0,
    homeErrors: 0,
  },
  battingTeam: "away",
  currentBatterIndex: 0,
  currentPitcher: null,
  currentPitcherStats: null,
  allTips: [],
  fillerItems: [],
  quickNotes: "",
  pinnedNotes: [],
  highlightedTip: null,
  layout: "field_focus",
  editMode: false,
  selectedPlayerId: null,
  loading: true,
};

// ─── Reducer ───

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "SET_INITIAL_DATA":
      return { ...state, ...action.payload, loading: false };

    case "SET_STATUS":
      return { ...state, status: action.payload };

    case "ADVANCE_COUNT": {
      if (action.payload === "ball") {
        const newBalls = state.balls + 1;
        if (newBalls >= 4) return { ...state, balls: 0, strikes: 0 }; // walk
        return { ...state, balls: newBalls };
      }
      if (action.payload === "strike") {
        const newStrikes = state.strikes + 1;
        if (newStrikes >= 3) return { ...state, balls: 0, strikes: 0 }; // strikeout
        return { ...state, strikes: newStrikes };
      }
      if (action.payload === "out") {
        const newOuts = state.outs + 1;
        if (newOuts >= 3) {
          // half-inning over — auto advance
          const nextHalf = state.inningHalf === "top" ? "bottom" : "top";
          const nextInning = nextHalf === "top" ? state.inning + 1 : state.inning;
          return {
            ...state,
            outs: 0,
            balls: 0,
            strikes: 0,
            runners: [false, false, false],
            inningHalf: nextHalf as "top" | "bottom",
            inning: nextInning,
            battingTeam: nextHalf === "top" ? "away" : "home",
          };
        }
        return { ...state, outs: newOuts };
      }
      return state;
    }

    case "RESET_COUNT":
      return { ...state, balls: 0, strikes: 0 };

    case "TOGGLE_RUNNER": {
      const runners: [boolean, boolean, boolean] = [...state.runners];
      runners[action.payload] = !runners[action.payload];
      return { ...state, runners };
    }

    case "ADVANCE_INNING": {
      const nextHalf = state.inningHalf === "top" ? "bottom" : "top";
      const nextInning = nextHalf === "top" ? state.inning + 1 : state.inning;
      return {
        ...state,
        inningHalf: nextHalf as "top" | "bottom",
        inning: nextInning,
        balls: 0,
        strikes: 0,
        outs: 0,
        runners: [false, false, false],
        battingTeam: nextHalf === "top" ? "away" : "home",
      };
    }

    case "UPDATE_SCORE": {
      const { team, inning, runs } = action.payload;
      const scoreArr = [...state.score[team === "home" ? "home" : "away"]];
      while (scoreArr.length <= inning) scoreArr.push(0);
      scoreArr[inning] = runs;
      return {
        ...state,
        score: { ...state.score, [team]: scoreArr },
      };
    }

    case "NEXT_BATTER": {
      const lineup = state.battingTeam === "home" ? state.homeLineup : state.awayLineup;
      if (lineup.length === 0) return state;
      const nextIndex = (state.currentBatterIndex + 1) % lineup.length;
      const nextBatter = lineup[nextIndex];
      return {
        ...state,
        currentBatterIndex: nextIndex,
        selectedPlayerId: nextBatter?.player.id ?? null,
        balls: 0,
        strikes: 0,
      };
    }

    case "SELECT_PLAYER":
      return { ...state, selectedPlayerId: action.payload };

    case "SET_PITCHER":
      return {
        ...state,
        currentPitcher: action.payload.player,
        currentPitcherStats: action.payload.stats,
      };

    case "MARK_TIP_USED": {
      const tips = state.allTips.map((t) =>
        t.id === action.payload.tipId
          ? { ...t, used: true, usedInGame: action.payload.gameNumber }
          : t
      );
      return { ...state, allTips: tips };
    }

    case "FILL_TIME": {
      const unused = state.allTips.filter(
        (t) => !t.used && (t.category === "filler" || t.category === "spotlight")
      );
      if (unused.length === 0) return state;
      const pick = unused[Math.floor(Math.random() * unused.length)];
      return { ...state, highlightedTip: pick };
    }

    case "SET_LAYOUT":
      return { ...state, layout: action.payload };

    case "TOGGLE_EDIT_MODE":
      return { ...state, editMode: !state.editMode };

    case "SET_QUICK_NOTES":
      return { ...state, quickNotes: action.payload };

    case "PIN_NOTE":
      return { ...state, pinnedNotes: [...state.pinnedNotes, action.payload] };

    case "UNPIN_NOTE": {
      const pinned = [...state.pinnedNotes];
      pinned.splice(action.payload, 1);
      return { ...state, pinnedNotes: pinned };
    }

    default:
      return state;
  }
}

// ─── Context ───

interface GameContextValue {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  // Derived data helpers
  currentBatter: Player | null;
  currentBatterStats: PlayerStats | null;
  currentBatterTips: Tip[];
  selectedPlayerTips: Tip[];
  activeLineup: LineupPlayer[];
  totalScore: (team: "home" | "away") => number;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const activeLineup = state.battingTeam === "home" ? state.homeLineup : state.awayLineup;
  const currentBatterEntry = activeLineup[state.currentBatterIndex] ?? null;
  const currentBatter = currentBatterEntry?.player ?? null;
  const currentBatterStats = currentBatterEntry?.stats ?? null;

  const selectedId = state.selectedPlayerId ?? currentBatter?.id ?? null;

  const currentBatterTips = state.allTips.filter(
    (t) => t.playerId === currentBatter?.id
  );

  const selectedPlayerTips = state.allTips.filter(
    (t) => t.playerId === selectedId
  );

  const totalScore = useCallback(
    (team: "home" | "away") =>
      state.score[team].reduce((sum, r) => sum + r, 0),
    [state.score]
  );

  return (
    <GameContext.Provider
      value={{
        state,
        dispatch,
        currentBatter,
        currentBatterStats,
        currentBatterTips,
        selectedPlayerTips,
        activeLineup,
        totalScore,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGameState() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGameState must be used within GameProvider");
  return ctx;
}

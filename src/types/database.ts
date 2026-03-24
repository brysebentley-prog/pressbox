export type StatType = "batting" | "pitching" | "fielding";
export type TipCategory = "storyline" | "stat_nugget" | "historical" | "pronunciation" | "human_interest";
export type FormatPreference = "concise" | "detailed" | "conversational";

export interface Team {
  id: string;
  name: string;
  mascot: string;
  abbreviation: string;
  conference: string;
  division: string | null;
  head_coach: string;
  stadium: string;
  city: string;
  state: string;
  primary_color: string;
  secondary_color: string;
  logo_url: string | null;
  roster_url: string | null;
  schedule_url: string | null;
  wins: number;
  losses: number;
  conference_wins: number;
  conference_losses: number;
  ranking: number | null;
  slug: string;
  created_at: string;
  updated_at: string;
}

export interface Player {
  id: string;
  team_id: string;
  first_name: string;
  last_name: string;
  jersey_number: string | null;
  position: string;
  year: string;
  bats: string | null;
  throws: string | null;
  height: string | null;
  weight: string | null;
  hometown: string | null;
  home_state: string | null;
  high_school: string | null;
  previous_college: string | null;
  headshot_url: string | null;
  bio_text: string | null;
  pronunciation_guide: string | null;
  slug: string;
  created_at: string;
  updated_at: string;
}

export interface PlayerStats {
  id: string;
  player_id: string;
  season: number;
  stat_type: StatType;
  // Batting stats
  games_played: number | null;
  at_bats: number | null;
  runs: number | null;
  hits: number | null;
  doubles: number | null;
  triples: number | null;
  home_runs: number | null;
  rbi: number | null;
  walks: number | null;
  strikeouts: number | null;
  stolen_bases: number | null;
  batting_avg: number | null;
  on_base_pct: number | null;
  slugging_pct: number | null;
  ops: number | null;
  // Pitching stats
  wins: number | null;
  losses: number | null;
  era: number | null;
  appearances: number | null;
  starts: number | null;
  complete_games: number | null;
  saves: number | null;
  innings_pitched: number | null;
  hits_allowed: number | null;
  earned_runs: number | null;
  walks_allowed: number | null;
  strikeouts_pitched: number | null;
  whip: number | null;
  created_at: string;
  updated_at: string;
}

export interface Game {
  id: string;
  home_team_id: string;
  away_team_id: string;
  date: string;
  time: string | null;
  location: string | null;
  status: string;
  home_score: number | null;
  away_score: number | null;
  inning: string | null;
  series_game: number | null;
  conference_game: boolean;
  tv_network: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface PrepReport {
  id: string;
  game_id: string;
  announcer_id: string | null;
  title: string;
  // JSONB column — use PrepReportContent from @/types/prep-report for typed access
  content: Record<string, unknown>;
  generated_at: string;
  status: string;
  home_team_id?: string;
  away_team_id?: string;
  created_at: string;
  updated_at: string;
}

export interface AiTip {
  id: string;
  game_id: string | null;
  player_id: string | null;
  team_id: string | null;
  category: TipCategory;
  content: string;
  priority: number;
  used: boolean;
  created_at: string;
  updated_at: string;
}

export interface AnnouncerProfile {
  id: string;
  user_id: string;
  display_name: string;
  format_preference: FormatPreference;
  favorite_teams: string[];
  created_at: string;
  updated_at: string;
}

export interface AnnouncerNote {
  id: string;
  announcer_id: string;
  player_id: string | null;
  team_id: string | null;
  game_id: string | null;
  content: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      teams: {
        Row: Team;
        Insert: Omit<Team, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Team, "id" | "created_at" | "updated_at">>;
      };
      players: {
        Row: Player;
        Insert: Omit<Player, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Player, "id" | "created_at" | "updated_at">>;
      };
      player_stats: {
        Row: PlayerStats;
        Insert: Omit<PlayerStats, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<PlayerStats, "id" | "created_at" | "updated_at">>;
      };
      games: {
        Row: Game;
        Insert: Omit<Game, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Game, "id" | "created_at" | "updated_at">>;
      };
      prep_reports: {
        Row: PrepReport;
        Insert: Omit<PrepReport, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<PrepReport, "id" | "created_at" | "updated_at">>;
      };
      ai_tips: {
        Row: AiTip;
        Insert: Omit<AiTip, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<AiTip, "id" | "created_at" | "updated_at">>;
      };
      announcer_profiles: {
        Row: AnnouncerProfile;
        Insert: Omit<AnnouncerProfile, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<AnnouncerProfile, "id" | "created_at" | "updated_at">>;
      };
      announcer_notes: {
        Row: AnnouncerNote;
        Insert: Omit<AnnouncerNote, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<AnnouncerNote, "id" | "created_at" | "updated_at">>;
      };
    };
  };
}

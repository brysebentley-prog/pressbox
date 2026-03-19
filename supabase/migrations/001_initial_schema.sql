-- PressBox Initial Schema
-- Phase 1: Foundation

-- Enums
CREATE TYPE stat_type AS ENUM ('batting', 'pitching', 'fielding');
CREATE TYPE tip_category AS ENUM ('storyline', 'stat_nugget', 'historical', 'pronunciation', 'human_interest');
CREATE TYPE format_preference AS ENUM ('concise', 'detailed', 'conversational');
CREATE TYPE game_status AS ENUM ('scheduled', 'in_progress', 'final', 'postponed', 'cancelled');
CREATE TYPE report_status AS ENUM ('draft', 'generated', 'reviewed', 'archived');

-- Teams
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  mascot TEXT NOT NULL,
  abbreviation TEXT NOT NULL UNIQUE,
  conference TEXT NOT NULL DEFAULT 'SEC',
  division TEXT,
  head_coach TEXT NOT NULL,
  stadium TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  primary_color TEXT NOT NULL DEFAULT '#000000',
  secondary_color TEXT NOT NULL DEFAULT '#FFFFFF',
  logo_url TEXT,
  roster_url TEXT,
  schedule_url TEXT,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  conference_wins INTEGER NOT NULL DEFAULT 0,
  conference_losses INTEGER NOT NULL DEFAULT 0,
  ranking INTEGER,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_teams_slug ON teams(slug);
CREATE INDEX idx_teams_conference ON teams(conference);

-- Players
CREATE TABLE players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  jersey_number TEXT,
  position TEXT NOT NULL,
  year TEXT NOT NULL,
  bats TEXT,
  throws TEXT,
  height TEXT,
  weight TEXT,
  hometown TEXT,
  home_state TEXT,
  high_school TEXT,
  previous_college TEXT,
  headshot_url TEXT,
  bio_text TEXT,
  pronunciation_guide TEXT,
  slug TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(team_id, slug)
);

CREATE INDEX idx_players_team_id ON players(team_id);
CREATE INDEX idx_players_slug ON players(slug);
CREATE INDEX idx_players_position ON players(position);

-- Player Stats
CREATE TABLE player_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  season INTEGER NOT NULL,
  stat_type stat_type NOT NULL,
  -- Batting
  games_played INTEGER,
  at_bats INTEGER,
  runs INTEGER,
  hits INTEGER,
  doubles INTEGER,
  triples INTEGER,
  home_runs INTEGER,
  rbi INTEGER,
  walks INTEGER,
  strikeouts INTEGER,
  stolen_bases INTEGER,
  batting_avg NUMERIC(4,3),
  on_base_pct NUMERIC(4,3),
  slugging_pct NUMERIC(4,3),
  ops NUMERIC(4,3),
  -- Pitching
  wins INTEGER,
  losses INTEGER,
  era NUMERIC(5,2),
  appearances INTEGER,
  starts INTEGER,
  complete_games INTEGER,
  saves INTEGER,
  innings_pitched NUMERIC(5,1),
  hits_allowed INTEGER,
  earned_runs INTEGER,
  walks_allowed INTEGER,
  strikeouts_pitched INTEGER,
  whip NUMERIC(4,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(player_id, season, stat_type)
);

CREATE INDEX idx_player_stats_player_id ON player_stats(player_id);
CREATE INDEX idx_player_stats_season ON player_stats(season);

-- Games
CREATE TABLE games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  home_team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  away_team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  time TEXT,
  location TEXT,
  status game_status NOT NULL DEFAULT 'scheduled',
  home_score INTEGER,
  away_score INTEGER,
  inning TEXT,
  series_game INTEGER,
  conference_game BOOLEAN NOT NULL DEFAULT false,
  tv_network TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_games_home_team ON games(home_team_id);
CREATE INDEX idx_games_away_team ON games(away_team_id);
CREATE INDEX idx_games_date ON games(date);
CREATE INDEX idx_games_status ON games(status);

-- Announcer Profiles
CREATE TABLE announcer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  format_preference format_preference NOT NULL DEFAULT 'concise',
  favorite_teams UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_announcer_profiles_user_id ON announcer_profiles(user_id);

-- Prep Reports
CREATE TABLE prep_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  announcer_id UUID REFERENCES announcer_profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}',
  generated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status report_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_prep_reports_game_id ON prep_reports(game_id);
CREATE INDEX idx_prep_reports_announcer_id ON prep_reports(announcer_id);

-- AI Tips
CREATE TABLE ai_tips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID REFERENCES games(id) ON DELETE CASCADE,
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  category tip_category NOT NULL,
  content TEXT NOT NULL,
  priority INTEGER NOT NULL DEFAULT 5,
  used BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_ai_tips_game_id ON ai_tips(game_id);
CREATE INDEX idx_ai_tips_player_id ON ai_tips(player_id);
CREATE INDEX idx_ai_tips_team_id ON ai_tips(team_id);
CREATE INDEX idx_ai_tips_category ON ai_tips(category);

-- Announcer Notes
CREATE TABLE announcer_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  announcer_id UUID NOT NULL REFERENCES announcer_profiles(id) ON DELETE CASCADE,
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  game_id UUID REFERENCES games(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  pinned BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_announcer_notes_announcer_id ON announcer_notes(announcer_id);
CREATE INDEX idx_announcer_notes_player_id ON announcer_notes(player_id);

-- Updated at trigger function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER set_updated_at BEFORE UPDATE ON teams FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON players FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON player_stats FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON games FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON announcer_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON prep_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON ai_tips FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON announcer_notes FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- RLS Policies
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE prep_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_tips ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcer_notes ENABLE ROW LEVEL SECURITY;

-- Read access for authenticated users
CREATE POLICY "Authenticated users can read teams" ON teams FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read players" ON players FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read player_stats" ON player_stats FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read games" ON games FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read ai_tips" ON ai_tips FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read prep_reports" ON prep_reports FOR SELECT TO authenticated USING (true);

-- Users can read/write their own announcer profiles
CREATE POLICY "Users can read own profile" ON announcer_profiles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert own profile" ON announcer_profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own profile" ON announcer_profiles FOR UPDATE TO authenticated USING (user_id = auth.uid());

-- Users can read/write their own notes
CREATE POLICY "Users can read own notes" ON announcer_notes FOR SELECT TO authenticated USING (announcer_id IN (SELECT id FROM announcer_profiles WHERE user_id = auth.uid()));
CREATE POLICY "Users can insert own notes" ON announcer_notes FOR INSERT TO authenticated WITH CHECK (announcer_id IN (SELECT id FROM announcer_profiles WHERE user_id = auth.uid()));
CREATE POLICY "Users can update own notes" ON announcer_notes FOR UPDATE TO authenticated USING (announcer_id IN (SELECT id FROM announcer_profiles WHERE user_id = auth.uid()));
CREATE POLICY "Users can delete own notes" ON announcer_notes FOR DELETE TO authenticated USING (announcer_id IN (SELECT id FROM announcer_profiles WHERE user_id = auth.uid()));

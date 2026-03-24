export type SectionKey =
  | "gameOverview"
  | "topStorylines"
  | "keyPlayersHome"
  | "keyPlayersAway"
  | "pitchingMatchup"
  | "statComparison"
  | "fillerBank"
  | "pronunciationGuide";

export const SECTION_ORDER: SectionKey[] = [
  "gameOverview",
  "topStorylines",
  "keyPlayersHome",
  "keyPlayersAway",
  "pitchingMatchup",
  "statComparison",
  "fillerBank",
  "pronunciationGuide",
];

export const SECTION_LABELS: Record<SectionKey, { number: number; title: string; progressLabel: string }> = {
  gameOverview: { number: 1, title: "Game Overview", progressLabel: "Generating game overview..." },
  topStorylines: { number: 2, title: "Top Storylines", progressLabel: "Finding top storylines..." },
  keyPlayersHome: { number: 3, title: "Key Players — Home", progressLabel: "Analyzing home team players..." },
  keyPlayersAway: { number: 4, title: "Key Players — Away", progressLabel: "Analyzing away team players..." },
  pitchingMatchup: { number: 5, title: "Pitching Matchup", progressLabel: "Building pitching matchup..." },
  statComparison: { number: 6, title: "Statistical Comparison", progressLabel: "Comparing team statistics..." },
  fillerBank: { number: 7, title: "Filler Bank", progressLabel: "Compiling filler content..." },
  pronunciationGuide: { number: 8, title: "Pronunciation Guide", progressLabel: "Building pronunciation guide..." },
};

// Section 1
export interface GameOverviewContent {
  paragraphs: string[];
}

// Section 2
export type StorylineCategory =
  | "hot_streak"
  | "cold_slump"
  | "milestone"
  | "transfer"
  | "local_connection"
  | "rivalry"
  | "stakes"
  | "injury_return"
  | "first_start"
  | "senior_day"
  | "draft_prospect";

export interface Storyline {
  title: string;
  body: string;
  category: StorylineCategory;
}

export interface TopStorylinesContent {
  storylines: Storyline[];
}

// Sections 3 & 4
export interface KeyPlayerEntry {
  playerId: string;
  name: string;
  number: string;
  position: string;
  year: string;
  keyStats: string; // e.g. ".342 AVG · 14 HR · 42 RBI"
  trend: "hot" | "cold" | "steady";
  trendDetail: string; // e.g. ".450 in last 7 games"
  nugget: string; // broadcast-ready talking point
  vsOpponent?: string; // stats vs this specific opponent
}

export interface KeyPlayersContent {
  players: KeyPlayerEntry[];
}

// Section 5
export interface StarterInfo {
  name: string;
  number: string;
  handedness: string; // "RHP" | "LHP"
  year: string;
  seasonLine: string; // "8-2, 2.45 ERA, 89 K, 1.05 WHIP"
  recentStarts: string; // last 3 starts summary
  tendencies: string; // pitching tendencies
  vsOpponent?: string;
}

export interface PitchingMatchupEntry {
  game: string; // "Friday" | "Saturday" | "Sunday" | "Game"
  home: StarterInfo;
  away: StarterInfo;
  keyMatchupNote: string;
}

export interface PitchingMatchupContent {
  matchups: PitchingMatchupEntry[];
  narrative: string;
}

// Section 6
export interface StatRow {
  label: string;
  home: string;
  away: string;
  advantage: "home" | "away" | "even";
}

export interface StatComparisonContent {
  rows: StatRow[];
  narrative: string;
}

// Section 7
export interface FillerItem {
  id: string;
  text: string;
  used: boolean;
}

export interface FillerCategory {
  name: string;
  items: FillerItem[];
}

export interface FillerBankContent {
  categories: FillerCategory[];
}

// Section 8
export interface PronunciationEntry {
  name: string;
  guide: string;
}

export interface PronunciationGuideContent {
  home: PronunciationEntry[];
  away: PronunciationEntry[];
}

// Combined report content
export interface PrepReportContent {
  gameOverview?: GameOverviewContent;
  topStorylines?: TopStorylinesContent;
  keyPlayersHome?: KeyPlayersContent;
  keyPlayersAway?: KeyPlayersContent;
  pitchingMatchup?: PitchingMatchupContent;
  statComparison?: StatComparisonContent;
  fillerBank?: FillerBankContent;
  pronunciationGuide?: PronunciationGuideContent;
}

// API types
export interface GenerateSectionRequest {
  section: SectionKey;
  homeTeamId: string;
  awayTeamId: string;
  gameId?: string;
  customContext?: string;
  formatPreference?: string;
}

export interface GenerateSectionResponse {
  section: SectionKey;
  content: PrepReportContent[SectionKey];
}

export interface SaveReportRequest {
  reportId?: string;
  gameId?: string;
  homeTeamId: string;
  awayTeamId: string;
  title: string;
  content: PrepReportContent;
  status: string;
}

export interface SaveReportResponse {
  id: string;
}

import type { Team, Player, PlayerStats, Game } from "@/types/database";
import type { SectionKey } from "@/types/prep-report";

interface PromptContext {
  homeTeam: Team;
  awayTeam: Team;
  homePlayers: Player[];
  awayPlayers: Player[];
  homeStats: PlayerStats[];
  awayStats: PlayerStats[];
  game?: Game;
  recentHomeGames: Game[];
  recentAwayGames: Game[];
  customContext?: string;
}

const SYSTEM_PROMPT = `You are a college baseball broadcast analyst preparing content for a play-by-play announcer. Your content should be broadcast-ready — conversational, informative, and suitable for reading on air. Write naturally, not robotically. Return ONLY valid JSON matching the requested schema. Do not wrap in markdown code fences.`;

function serializeTeam(team: Team): string {
  return `${team.name} ${team.mascot} (${team.abbreviation}) — ${team.conference}, Record: ${team.wins}-${team.losses} (${team.conference_wins}-${team.conference_losses} conf), Coach: ${team.head_coach}, Stadium: ${team.stadium}, ${team.city}, ${team.state}${team.ranking ? `, Ranked #${team.ranking}` : ""}`;
}

function serializePlayers(players: Player[], stats: PlayerStats[]): string {
  const statMap = new Map<string, PlayerStats[]>();
  for (const s of stats) {
    const existing = statMap.get(s.player_id) ?? [];
    existing.push(s);
    statMap.set(s.player_id, existing);
  }

  return players
    .map((p) => {
      const pStats = statMap.get(p.id) ?? [];
      const batting = pStats.find((s) => s.stat_type === "batting");
      const pitching = pStats.find((s) => s.stat_type === "pitching");

      let line = `#${p.jersey_number ?? "?"} ${p.first_name} ${p.last_name} (${p.position}, ${p.year})`;
      if (p.hometown) line += `, from ${p.hometown}${p.home_state ? `, ${p.home_state}` : ""}`;
      if (p.previous_college) line += `, transferred from ${p.previous_college}`;
      if (p.bats && p.throws) line += `, B/T: ${p.bats}/${p.throws}`;

      if (batting) {
        line += ` | BATTING: .${((batting.batting_avg ?? 0) * 1000).toFixed(0).padStart(3, "0")} AVG, ${batting.home_runs ?? 0} HR, ${batting.rbi ?? 0} RBI, ${batting.hits ?? 0} H, ${batting.runs ?? 0} R, ${batting.stolen_bases ?? 0} SB, .${((batting.ops ?? 0) * 1000).toFixed(0)} OPS in ${batting.games_played ?? 0} games`;
      }
      if (pitching) {
        line += ` | PITCHING: ${pitching.wins ?? 0}-${pitching.losses ?? 0}, ${pitching.era?.toFixed(2) ?? "0.00"} ERA, ${pitching.strikeouts_pitched ?? 0} K, ${pitching.whip?.toFixed(2) ?? "0.00"} WHIP, ${pitching.innings_pitched?.toFixed(1) ?? "0.0"} IP in ${pitching.appearances ?? 0} app (${pitching.starts ?? 0} starts)`;
      }

      if (p.bio_text) line += ` | BIO: ${p.bio_text}`;

      return line;
    })
    .join("\n");
}

function serializeGames(games: Game[], teamId: string, teams: Team[]): string {
  if (games.length === 0) return "No recent games available.";
  return games
    .map((g) => {
      const isHome = g.home_team_id === teamId;
      const oppTeam = teams.find(
        (t) => t.id === (isHome ? g.away_team_id : g.home_team_id)
      );
      const result =
        g.status === "final"
          ? `${g.home_score}-${g.away_score} (${
              (isHome && (g.home_score ?? 0) > (g.away_score ?? 0)) ||
              (!isHome && (g.away_score ?? 0) > (g.home_score ?? 0))
                ? "W"
                : "L"
            })`
          : g.status;
      return `${g.date}: ${isHome ? "vs" : "@"} ${oppTeam?.name ?? "Unknown"} — ${result}`;
    })
    .join("\n");
}

function buildGameContext(ctx: PromptContext, allTeams: Team[] = []): string {
  const teams = allTeams.length ? allTeams : [ctx.homeTeam, ctx.awayTeam];
  let context = `HOME TEAM:\n${serializeTeam(ctx.homeTeam)}\n\n`;
  context += `AWAY TEAM:\n${serializeTeam(ctx.awayTeam)}\n\n`;

  if (ctx.game) {
    context += `GAME: ${ctx.game.date}${ctx.game.time ? ` at ${ctx.game.time}` : ""}, ${ctx.game.location ?? ctx.homeTeam.stadium}${ctx.game.series_game ? `, Game ${ctx.game.series_game} of series` : ""}${ctx.game.conference_game ? ", Conference game" : ""}\n\n`;
  }

  context += `HOME TEAM RECENT GAMES:\n${serializeGames(ctx.recentHomeGames, ctx.homeTeam.id, teams)}\n\n`;
  context += `AWAY TEAM RECENT GAMES:\n${serializeGames(ctx.recentAwayGames, ctx.awayTeam.id, teams)}\n\n`;

  if (ctx.customContext) {
    context += `ANNOUNCER'S CUSTOM CONTEXT:\n${ctx.customContext}\n\n`;
  }

  return context;
}

export function buildSectionPrompt(
  section: SectionKey,
  ctx: PromptContext
): { system: string; user: string } {
  const gameContext = buildGameContext(ctx);

  switch (section) {
    case "gameOverview":
      return {
        system: SYSTEM_PROMPT,
        user: `${gameContext}

HOME ROSTER:\n${serializePlayers(ctx.homePlayers, ctx.homeStats)}

AWAY ROSTER:\n${serializePlayers(ctx.awayPlayers, ctx.awayStats)}

Generate a game overview for this matchup. Write 2-3 broadcast-ready paragraphs that set the scene: who's playing, where, what's at stake, current records, recent form, and any key context. This should sound like something an announcer would read as their broadcast opening.

Return JSON matching this exact schema:
{"paragraphs": ["paragraph 1 text", "paragraph 2 text", "optional paragraph 3"]}`,
      };

    case "topStorylines":
      return {
        system: SYSTEM_PROMPT,
        user: `${gameContext}

HOME ROSTER:\n${serializePlayers(ctx.homePlayers, ctx.homeStats)}

AWAY ROSTER:\n${serializePlayers(ctx.awayPlayers, ctx.awayStats)}

Generate 3-5 compelling storylines for this specific game. Each storyline should be 2-4 sentences — enough for an announcer to build a 30-60 second segment.

Look for: hot/cold streaks, milestone approaches, transfers facing old team, local connections, rivalry context, injury returns, conference tournament implications, first career starts, senior day, draft prospects.

Category must be one of: "hot_streak", "cold_slump", "milestone", "transfer", "local_connection", "rivalry", "stakes", "injury_return", "first_start", "senior_day", "draft_prospect"

Return JSON matching this exact schema:
{"storylines": [{"title": "short headline", "body": "2-4 sentence narrative", "category": "category_from_list_above"}]}`,
      };

    case "keyPlayersHome":
      return {
        system: SYSTEM_PROMPT,
        user: `${gameContext}

HOME ROSTER AND STATS:\n${serializePlayers(ctx.homePlayers, ctx.homeStats)}

Select the 6-8 most important HOME TEAM players for this specific matchup. Lead with the hottest hitters and starting pitcher. For each player determine if they are "hot" (batting .350+ or ERA under 2.00 recently), "cold" (batting under .200 recently), or "steady".

For each player, provide a key stat line (e.g. ".342 AVG · 14 HR · 42 RBI" for batters or "8-2, 2.45 ERA, 89 K" for pitchers), a trend assessment, and a 1-2 sentence broadcast-ready story nugget.

Return JSON matching this exact schema:
{"players": [{"playerId": "use_empty_string", "name": "First Last", "number": "jersey_number", "position": "POS", "year": "Fr/So/Jr/Sr", "keyStats": ".342 AVG · 14 HR · 42 RBI", "trend": "hot|cold|steady", "trendDetail": ".450 in last 7 games", "nugget": "Broadcast-ready talking point about this player", "vsOpponent": "optional stats vs this opponent or empty string"}]}`,
      };

    case "keyPlayersAway":
      return {
        system: SYSTEM_PROMPT,
        user: `${gameContext}

AWAY ROSTER AND STATS:\n${serializePlayers(ctx.awayPlayers, ctx.awayStats)}

Select the 6-8 most important AWAY TEAM players for this specific matchup. This is the crash course an announcer needs on the opposing team. Lead with the hottest hitters and starting pitcher.

For each player determine if they are "hot" (batting .350+ or ERA under 2.00 recently), "cold" (batting under .200 recently), or "steady".

Return JSON matching this exact schema:
{"players": [{"playerId": "use_empty_string", "name": "First Last", "number": "jersey_number", "position": "POS", "year": "Fr/So/Jr/Sr", "keyStats": ".342 AVG · 14 HR · 42 RBI", "trend": "hot|cold|steady", "trendDetail": ".450 in last 7 games", "nugget": "Broadcast-ready talking point about this player", "vsOpponent": "optional stats vs this opponent or empty string"}]}`,
      };

    case "pitchingMatchup":
      return {
        system: SYSTEM_PROMPT,
        user: `${gameContext}

HOME PITCHERS:\n${serializePlayers(ctx.homePlayers.filter((p) => ["P", "RHP", "LHP", "SP", "RP"].includes(p.position) || p.position.includes("P")), ctx.homeStats)}

AWAY PITCHERS:\n${serializePlayers(ctx.awayPlayers.filter((p) => ["P", "RHP", "LHP", "SP", "RP"].includes(p.position) || p.position.includes("P")), ctx.awayStats)}

Generate the pitching matchup analysis. If this appears to be a weekend series, provide matchups for Friday/Saturday/Sunday. Otherwise provide a single "Game" matchup. Select the most likely starters based on stats (most starts, best ERA among starters).

For each starter include: name, jersey number, handedness (RHP or LHP), year, season stat line, recent starts summary, tendencies, and a key matchup note.

Return JSON matching this exact schema:
{"matchups": [{"game": "Friday|Saturday|Sunday|Game", "home": {"name": "First Last", "number": "##", "handedness": "RHP|LHP", "year": "Jr", "seasonLine": "8-2, 2.45 ERA, 89 K, 1.05 WHIP", "recentStarts": "Last 3: vs X 7IP 2ER, vs Y 6IP 1ER, vs Z 5IP 3ER", "tendencies": "Tendency notes", "vsOpponent": ""}, "away": {"name": "First Last", "number": "##", "handedness": "RHP|LHP", "year": "Sr", "seasonLine": "6-4, 3.21 ERA, 71 K, 1.18 WHIP", "recentStarts": "Last 3 starts summary", "tendencies": "Tendency notes", "vsOpponent": ""}, "keyMatchupNote": "Interesting matchup detail"}], "narrative": "2-3 sentence overall pitching matchup narrative"}`,
      };

    case "statComparison":
      return {
        system: SYSTEM_PROMPT,
        user: `${gameContext}

HOME ROSTER AND STATS:\n${serializePlayers(ctx.homePlayers, ctx.homeStats)}

AWAY ROSTER AND STATS:\n${serializePlayers(ctx.awayPlayers, ctx.awayStats)}

Generate a statistical comparison between the two teams. Calculate team-level stats from the individual player stats provided. Compare: Team Batting Average, Runs Per Game, Home Runs, Stolen Bases, Team ERA, WHIP, Fielding Percentage (estimate if needed), Bullpen ERA (estimate from non-starters).

For each stat, determine which team has the advantage. Then write a 2-3 sentence narrative summary highlighting the key statistical edges.

Return JSON matching this exact schema:
{"rows": [{"label": "Batting Average", "home": ".282", "away": ".251", "advantage": "home|away|even"}], "narrative": "2-3 sentence narrative about the statistical matchup"}`,
      };

    case "fillerBank":
      return {
        system: SYSTEM_PROMPT,
        user: `${gameContext}

HOME ROSTER:\n${serializePlayers(ctx.homePlayers, ctx.homeStats)}

AWAY ROSTER:\n${serializePlayers(ctx.awayPlayers, ctx.awayStats)}

Generate a filler bank of 10-15 broadcast-ready items the announcer can use during dead air. Each item should be 1-3 sentences. Organize into these categories with 2-3 items each:

1. PLAYER FACTS: biographical details, hobbies, academic achievements, family connections to baseball
2. TEAM HISTORY: program records, notable alumni, all-time series records
3. STADIUM & CAMPUS: venue facts, capacity, city/town trivia, campus facts
4. CONFERENCE CONTEXT: current standings, notable results, tournament picture
5. COACHING: coach career records, milestones, coaching tree facts

Give each item a unique ID (use format "filler-1", "filler-2", etc).

Return JSON matching this exact schema:
{"categories": [{"name": "Player Facts", "items": [{"id": "filler-1", "text": "Filler text here", "used": false}]}]}`,
      };

    case "pronunciationGuide":
      return {
        system: SYSTEM_PROMPT,
        user: `${gameContext}

HOME ROSTER:\n${serializePlayers(ctx.homePlayers, ctx.homeStats)}

AWAY ROSTER:\n${serializePlayers(ctx.awayPlayers, ctx.awayStats)}

Generate a pronunciation guide for players from BOTH teams whose names might be difficult to pronounce. Include any name with uncommon letter patterns, non-English origins, or potential for mispronunciation. Use phonetic spelling with capitalized emphasis on the stressed syllable.

Format: "kah-STEE-yon" or "kvi-DAHL" or "BEAR-oh"

Return JSON matching this exact schema:
{"home": [{"name": "Last, First", "guide": "phonetic-GUIDE"}], "away": [{"name": "Last, First", "guide": "phonetic-GUIDE"}]}`,
      };

    default:
      return { system: SYSTEM_PROMPT, user: "Return {}" };
  }
}

import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

// ---------------------------------------------------------------------------
// Env loading
// ---------------------------------------------------------------------------

function loadEnv(): void {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) {
    console.warn("[warn] .env.local not found – relying on existing env vars");
    return;
  }
  const contents = readFileSync(envPath, "utf-8");
  for (const line of contents.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    // Strip surrounding quotes
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnv();

// ---------------------------------------------------------------------------
// Supabase client
// ---------------------------------------------------------------------------

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    "[error] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY"
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function readJSON<T>(relativePath: string): T {
  const fullPath = resolve(process.cwd(), relativePath);
  if (!existsSync(fullPath)) {
    console.error(`[error] File not found: ${fullPath}`);
    process.exit(1);
  }
  return JSON.parse(readFileSync(fullPath, "utf-8")) as T;
}

// ---------------------------------------------------------------------------
// Types (minimal, matching JSON shapes)
// ---------------------------------------------------------------------------

interface TeamRow {
  slug: string;
  [key: string]: unknown;
}

interface PlayerRow {
  team_slug: string;
  slug: string;
  [key: string]: unknown;
}

interface PlayerStatRow {
  player_slug: string;
  team_slug: string;
  [key: string]: unknown;
}

interface GameRow {
  home_team_slug: string;
  away_team_slug: string;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Upload steps
// ---------------------------------------------------------------------------

async function upsertTeams(teams: TeamRow[]): Promise<Map<string, string>> {
  console.log(`\n[teams] Upserting ${teams.length} teams...`);
  const slugToId = new Map<string, string>();

  // Upsert in batches – Supabase supports bulk upsert
  const { data, error } = await supabase
    .from("teams")
    .upsert(teams, { onConflict: "slug" })
    .select("id, slug");

  if (error) {
    console.error("[teams] Error:", error.message);
    process.exit(1);
  }

  for (const row of data ?? []) {
    slugToId.set(row.slug, row.id);
  }

  console.log(`[teams] Successfully upserted ${slugToId.size} teams`);
  return slugToId;
}

async function upsertPlayers(
  players: PlayerRow[],
  teamSlugToId: Map<string, string>
): Promise<Map<string, string>> {
  console.log(`\n[players] Upserting ${players.length} players...`);
  const playerKeyToId = new Map<string, string>(); // "team_slug:player_slug" -> id

  // Map team_slug -> team_id and strip team_slug from the row
  const rows = players.map(({ team_slug, ...rest }) => {
    const team_id = teamSlugToId.get(team_slug);
    if (!team_id) {
      console.error(
        `[players] Unknown team_slug "${team_slug}" for player "${rest.slug}"`
      );
      process.exit(1);
    }
    return { ...rest, team_id };
  });

  const { data, error } = await supabase
    .from("players")
    .upsert(rows, { onConflict: "team_id,slug" })
    .select("id, slug, team_id");

  if (error) {
    console.error("[players] Error:", error.message);
    process.exit(1);
  }

  // Build a reverse lookup: we need team_id -> slug so we can build the composite key
  const teamIdToSlug = new Map<string, string>();
  for (const [slug, id] of teamSlugToId) {
    teamIdToSlug.set(id, slug);
  }

  for (const row of data ?? []) {
    const tSlug = teamIdToSlug.get(row.team_id);
    if (tSlug) {
      playerKeyToId.set(`${tSlug}:${row.slug}`, row.id);
    }
  }

  console.log(`[players] Successfully upserted ${playerKeyToId.size} players`);
  return playerKeyToId;
}

async function upsertPlayerStats(
  stats: PlayerStatRow[],
  playerKeyToId: Map<string, string>
): Promise<void> {
  console.log(`\n[player_stats] Upserting ${stats.length} stat rows...`);

  const rows = stats.map(({ player_slug, team_slug, ...rest }) => {
    const key = `${team_slug}:${player_slug}`;
    const player_id = playerKeyToId.get(key);
    if (!player_id) {
      console.error(
        `[player_stats] Unknown player "${player_slug}" on team "${team_slug}"`
      );
      process.exit(1);
    }
    return { ...rest, player_id };
  });

  const { error } = await supabase
    .from("player_stats")
    .upsert(rows, { onConflict: "player_id,season,stat_type" });

  if (error) {
    console.error("[player_stats] Error:", error.message);
    process.exit(1);
  }

  console.log(
    `[player_stats] Successfully upserted ${rows.length} stat rows`
  );
}

async function upsertGames(
  games: GameRow[],
  teamSlugToId: Map<string, string>
): Promise<void> {
  console.log(`\n[games] Upserting ${games.length} games...`);

  const rows = games.map(({ home_team_slug, away_team_slug, ...rest }) => {
    const home_team_id = teamSlugToId.get(home_team_slug);
    const away_team_id = teamSlugToId.get(away_team_slug);
    if (!home_team_id) {
      console.error(`[games] Unknown home_team_slug "${home_team_slug}"`);
      process.exit(1);
    }
    if (!away_team_id) {
      console.error(`[games] Unknown away_team_slug "${away_team_slug}"`);
      process.exit(1);
    }
    return { ...rest, home_team_id, away_team_id };
  });

  // Games don't have a natural unique constraint for upsert in the schema,
  // so we use insert with an upsert on id if present, otherwise plain insert.
  const hasIds = rows.every((r) => "id" in r && r.id);

  if (hasIds) {
    const { error } = await supabase
      .from("games")
      .upsert(rows, { onConflict: "id" });
    if (error) {
      console.error("[games] Error:", error.message);
      process.exit(1);
    }
  } else {
    // No IDs – just insert (duplicates may occur on re-run; consider adding a
    // unique constraint on (home_team_id, away_team_id, date) if needed).
    const { error } = await supabase.from("games").insert(rows);
    if (error) {
      console.error("[games] Error:", error.message);
      process.exit(1);
    }
  }

  console.log(`[games] Successfully uploaded ${rows.length} games`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  console.log("=== PressBox Data Upload ===");
  console.log(`Supabase URL: ${supabaseUrl}`);
  console.log(
    `Using key: ${process.env.SUPABASE_SERVICE_ROLE_KEY ? "service_role" : "anon"}`
  );

  // 1. Teams
  const teams = readJSON<TeamRow[]>("data/teams.json");
  const teamSlugToId = await upsertTeams(teams);

  // 2. Players
  const players = readJSON<PlayerRow[]>("data/players.json");
  const playerKeyToId = await upsertPlayers(players, teamSlugToId);

  // 3. Player Stats
  const stats = readJSON<PlayerStatRow[]>("data/player_stats.json");
  await upsertPlayerStats(stats, playerKeyToId);

  // 4. Games
  const games = readJSON<GameRow[]>("data/games.json");
  await upsertGames(games, teamSlugToId);

  console.log("\n=== Upload complete ===");
}

main().catch((err) => {
  console.error("[fatal]", err);
  process.exit(1);
});

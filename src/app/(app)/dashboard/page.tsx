"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Team, Game, PrepReport } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface DashboardData {
  team: Team | null;
  nextGame: (Game & { opponent?: Team }) | null;
  upcomingGames: (Game & { opponent?: Team; hasPrep: boolean })[];
  playerCount: number;
  playersWithBios: number;
  playersWithPhotos: number;
  opponentLoaded: { name: string; count: number } | null;
  opponentMissing: string | null;
  recentReports: PrepReport[];
  recentNotes: { id: string; content: string; created_at: string }[];
  allTeams: Team[];
}

function relativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  return `${days}d ago`;
}

export default function DashboardPage() {
  const supabase = createClient();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      // Get the announcer profile to find home team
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

      // Determine home team
      const favoriteId = profile?.favorite_teams?.[0];
      const team = favoriteId
        ? allTeams.find((t) => t.id === favoriteId) ?? allTeams[0] ?? null
        : allTeams[0] ?? null;

      if (!team) {
        setData({
          team: null,
          nextGame: null,
          upcomingGames: [],
          playerCount: 0,
          playersWithBios: 0,
          playersWithPhotos: 0,
          opponentLoaded: null,
          opponentMissing: null,
          recentReports: [],
          recentNotes: [],
          allTeams,
        });
        setLoading(false);
        return;
      }

      const today = new Date().toISOString().split("T")[0];

      // Parallel queries
      const [
        gamesRes,
        playerCountRes,
        biosCountRes,
        photosCountRes,
        reportsRes,
        notesRes,
      ] = await Promise.all([
        supabase
          .from("games")
          .select("*")
          .or(`home_team_id.eq.${team.id},away_team_id.eq.${team.id}`)
          .gte("date", today)
          .order("date")
          .limit(6),
        supabase
          .from("players")
          .select("id", { count: "exact", head: true })
          .eq("team_id", team.id),
        supabase
          .from("players")
          .select("id", { count: "exact", head: true })
          .eq("team_id", team.id)
          .not("bio_text", "is", null)
          .neq("bio_text", ""),
        supabase
          .from("players")
          .select("id", { count: "exact", head: true })
          .eq("team_id", team.id)
          .not("headshot_url", "is", null)
          .neq("headshot_url", ""),
        supabase
          .from("prep_reports")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("announcer_notes")
          .select("id, content, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      const games = (gamesRes.data as Game[]) ?? [];
      const reports = (reportsRes.data as PrepReport[]) ?? [];

      // Build report lookup (game_id -> true)
      const reportGameIds = new Set(reports.map((r) => r.game_id));

      // Enrich games with opponent data and prep status
      const enrichedGames = games.map((g) => {
        const isHome = g.home_team_id === team.id;
        const oppId = isHome ? g.away_team_id : g.home_team_id;
        const opponent = allTeams.find((t) => t.id === oppId);
        return { ...g, opponent, hasPrep: reportGameIds.has(g.id) };
      });

      const nextGame = enrichedGames[0] ?? null;

      // Check if next opponent roster is loaded
      let opponentLoaded: { name: string; count: number } | null = null;
      let opponentMissing: string | null = null;

      if (nextGame?.opponent) {
        const { count } = await supabase
          .from("players")
          .select("id", { count: "exact", head: true })
          .eq("team_id", nextGame.opponent.id);

        if (count && count > 0) {
          opponentLoaded = { name: nextGame.opponent.name, count };
        } else {
          opponentMissing = nextGame.opponent.name;
        }
      }

      // Also check all reports for prep status on all upcoming games
      const allReportGameIds = new Set<string>();
      if (enrichedGames.length > 0) {
        const gameIds = enrichedGames.map((g) => g.id);
        const { data: allReps } = await supabase
          .from("prep_reports")
          .select("game_id")
          .in("game_id", gameIds);
        (allReps ?? []).forEach((r: { game_id: string }) =>
          allReportGameIds.add(r.game_id)
        );
      }

      const upcomingWithPrep = enrichedGames.map((g) => ({
        ...g,
        hasPrep: allReportGameIds.has(g.id) || reportGameIds.has(g.id),
      }));

      setData({
        team,
        nextGame,
        upcomingGames: upcomingWithPrep.slice(0, 5),
        playerCount: playerCountRes.count ?? 0,
        playersWithBios: biosCountRes.count ?? 0,
        playersWithPhotos: photosCountRes.count ?? 0,
        opponentLoaded,
        opponentMissing,
        recentReports: reports,
        recentNotes: (notesRes.data ?? []) as { id: string; content: string; created_at: string }[],
        allTeams,
      });
      setLoading(false);
    }
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-text-muted">
        Loading...
      </div>
    );
  }

  if (!data) return null;

  const { team } = data;

  return (
    <div className="max-w-6xl space-y-6">
      {/* Welcome header */}
      <WelcomeHeader team={team} />

      {/* Hero: Next Game */}
      <HeroCard data={data} />

      {/* Three-column section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <UpcomingGames data={data} />
        <DataReadiness data={data} />
        <RecentActivity data={data} />
      </div>

      {/* Quick Actions */}
      <QuickActions data={data} />
    </div>
  );
}

// ─── Welcome Header ───

function WelcomeHeader({ team }: { team: Team | null }) {
  if (!team) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-[#F5F5F5]">PressBox</h1>
        <p className="text-sm text-[#888] mt-1">
          Set up your team to get started.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#F5F5F5]">
        {team.name}{" "}
        <span style={{ color: team.primary_color }}>{team.mascot}</span>
      </h1>
      <p className="text-sm text-[#888] mt-1">
        Welcome back. {team.name} baseball intelligence is online.
      </p>
    </div>
  );
}

// ─── Hero Card: Next Game ───

function HeroCard({ data }: { data: DashboardData }) {
  const { team, nextGame } = data;

  const isLive = nextGame?.status === "in_progress";
  const gameDate = nextGame
    ? new Date(nextGame.date + "T00:00:00")
    : null;

  return (
    <div
      className={`rounded-xl border bg-[#111] overflow-hidden ${
        isLive
          ? "border-red/40 shadow-[0_0_20px_rgba(255,107,107,0.08)]"
          : "border-[rgba(255,255,255,0.06)]"
      }`}
    >
      <div className="flex items-stretch">
        {/* Left: Baseball field visual */}
        <div className="hidden sm:flex items-center justify-center p-6 w-[280px] shrink-0">
          <BaseballFieldSVG />
        </div>

        {/* Right: Game info */}
        <div className="flex-1 p-6 flex flex-col justify-center">
          {nextGame && team ? (
            <>
              {/* Status badges */}
              <div className="flex items-center gap-2 mb-3">
                {isLive ? (
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red" />
                    </span>
                    <Badge variant="red">LIVE</Badge>
                  </div>
                ) : (
                  <span className="text-[11px] uppercase tracking-[0.1em] text-[#666]">
                    Next Game
                  </span>
                )}
              </div>

              {/* Team names */}
              <h2 className="text-xl font-bold text-[#F5F5F5]">
                {nextGame.home_team_id === team.id ? (
                  <>
                    {team.name}{" "}
                    <span className="text-[#888] font-normal">vs</span>{" "}
                    {nextGame.opponent?.name ?? "TBD"}
                  </>
                ) : (
                  <>
                    {team.name}{" "}
                    <span className="text-[#888] font-normal">@</span>{" "}
                    {nextGame.opponent?.name ?? "TBD"}
                  </>
                )}
              </h2>

              {/* Date, time, venue */}
              <p className="text-sm text-[#888] mt-1">
                {gameDate?.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
                {nextGame.time && ` at ${nextGame.time}`}
                {nextGame.location && ` · ${nextGame.location}`}
              </p>

              {/* Series context */}
              {(nextGame.series_game || nextGame.conference_game) && (
                <p className="text-xs text-[#666] mt-1">
                  {nextGame.series_game && `Game ${nextGame.series_game} of 3`}
                  {nextGame.series_game && nextGame.conference_game && " · "}
                  {nextGame.conference_game && `${team.conference} Conference`}
                </p>
              )}

              {/* CTAs */}
              <div className="flex items-center gap-3 mt-4">
                {isLive ? (
                  <Link href="/game">
                    <Button variant="primary" size="md">
                      Enter Game Mode &rarr;
                    </Button>
                  </Link>
                ) : (
                  <Link href="/prep">
                    <Button variant="primary" size="md">
                      Generate Prep Report &rarr;
                    </Button>
                  </Link>
                )}
                <Link href="/roster">
                  <Button variant="ghost" size="md">
                    View Full Schedule
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <>
              {/* No schedule */}
              <h2 className="text-xl font-bold text-[#F5F5F5]">
                {team?.name ?? "Your Team"}
              </h2>
              <p className="text-accent font-medium text-sm mt-2">
                NO SCHEDULE
              </p>
              <p className="text-sm text-[#888] mt-1">
                Import or create a schedule to see upcoming games.
              </p>
              <div className="mt-4">
                <Link href="/roster">
                  <Button variant="primary" size="md">
                    Import Schedule
                  </Button>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Baseball Field SVG ───

function BaseballFieldSVG() {
  return (
    <svg
      viewBox="0 0 200 200"
      className="w-full h-auto max-w-[240px] opacity-40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outfield arc */}
      <path
        d="M20 180 Q100 10 180 180"
        stroke="#D4A843"
        strokeWidth="1.5"
        fill="none"
        opacity="0.4"
      />
      {/* Infield diamond */}
      <polygon
        points="100,60 140,110 100,160 60,110"
        stroke="#D4A843"
        strokeWidth="1"
        fill="none"
        opacity="0.6"
      />
      {/* Baselines */}
      <line x1="100" y1="160" x2="20" y2="180" stroke="#D4A843" strokeWidth="0.8" opacity="0.3" />
      <line x1="100" y1="160" x2="180" y2="180" stroke="#D4A843" strokeWidth="0.8" opacity="0.3" />
      {/* Bases */}
      <rect x="97" y="56" width="6" height="6" rx="1" fill="#D4A843" opacity="0.7" transform="rotate(45 100 59)" />
      <rect x="137" y="107" width="5" height="5" rx="1" fill="#D4A843" opacity="0.5" transform="rotate(45 139.5 109.5)" />
      <rect x="58" y="107" width="5" height="5" rx="1" fill="#D4A843" opacity="0.5" transform="rotate(45 60.5 109.5)" />
      {/* Home plate */}
      <polygon points="97,158 100,155 103,158 102,161 98,161" fill="#D4A843" opacity="0.7" />
      {/* Pitcher's mound */}
      <circle cx="100" cy="115" r="3" fill="#D4A843" opacity="0.4" />
    </svg>
  );
}

// ─── Upcoming Games Column ───

function UpcomingGames({ data }: { data: DashboardData }) {
  const { upcomingGames, team } = data;

  return (
    <div className="rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#0F0F0F] p-4">
      <div className="flex items-center gap-2 mb-3">
        <CalendarIcon />
        <span className="text-[11px] uppercase tracking-[0.1em] text-[#666] font-medium">
          Upcoming Games
        </span>
      </div>

      {upcomingGames.length === 0 ? (
        <p className="text-sm text-[#888]">
          No schedule data. Import your team&apos;s schedule to get started.
        </p>
      ) : (
        <div className="space-y-1">
          {upcomingGames.map((game) => {
            const isHome = game.home_team_id === team?.id;
            const gameDate = new Date(game.date + "T00:00:00");

            return (
              <Link
                key={game.id}
                href="/prep"
                className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-[#1A1A1F] transition-colors group"
              >
                {/* Opponent color dot */}
                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: game.opponent?.primary_color ?? "#666",
                  }}
                />

                <div className="flex-1 min-w-0">
                  <div className="text-sm text-[#CCC] truncate">
                    {isHome ? "vs" : "@"} {game.opponent?.name ?? "TBD"}
                  </div>
                  <div className="text-xs text-[#666]">
                    {gameDate.toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                    {game.time && ` · ${game.time}`}
                  </div>
                </div>

                {/* Prep status */}
                {game.hasPrep ? (
                  <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-teal/10 text-teal shrink-0">
                    Prepped
                  </span>
                ) : (
                  <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-elevated text-[#666] shrink-0">
                    Not Prepped
                  </span>
                )}

                {game.conference_game && (
                  <Badge variant="default" className="shrink-0 hidden xl:inline-flex">
                    Conf
                  </Badge>
                )}
              </Link>
            );
          })}
        </div>
      )}

      <Link
        href="/roster"
        className="block text-xs text-accent hover:text-accent-hover mt-3 transition-colors"
      >
        View Full Schedule &rarr;
      </Link>
    </div>
  );
}

// ─── Data Readiness Column ───

function DataReadiness({ data }: { data: DashboardData }) {
  const {
    team,
    playerCount,
    playersWithBios,
    playersWithPhotos,
    opponentLoaded,
    opponentMissing,
  } = data;

  return (
    <div className="rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#0F0F0F] p-4">
      <div className="flex items-center gap-2 mb-3">
        <PulseIcon />
        <span className="text-[11px] uppercase tracking-[0.1em] text-[#666] font-medium">
          Data Readiness
        </span>
      </div>

      {/* Your Roster */}
      <div className="mb-4">
        <div className="text-xs text-[#888] mb-2 font-medium">Your Roster</div>
        <div className="space-y-1.5">
          <StatRow
            label="Players Loaded"
            value={playerCount}
            warn={playerCount === 0}
          />
          <StatRow
            label="With Bios"
            value={playersWithBios}
            warn={playersWithBios === 0}
          />
          <StatRow
            label="With Photos"
            value={playersWithPhotos}
            warn={playersWithPhotos === 0}
          />
        </div>
      </div>

      {/* Next Opponent */}
      {(opponentLoaded || opponentMissing) && (
        <div className="mb-3">
          <div className="text-xs text-[#888] mb-2 font-medium">
            Next Opponent
          </div>
          {opponentLoaded ? (
            <div className="flex items-center gap-2">
              <svg className="w-3.5 h-3.5 text-teal shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 8l3 3 7-7" />
              </svg>
              <span className="text-sm text-[#CCC]">
                {opponentLoaded.name}: {opponentLoaded.count} players loaded
              </span>
            </div>
          ) : (
            <div className="flex items-start gap-2">
              <svg className="w-3.5 h-3.5 text-red shrink-0 mt-0.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="8" cy="8" r="6" />
                <path d="M8 5v3M8 10.5v.5" />
              </svg>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm text-[#CCC]">
                    {opponentMissing} roster not loaded
                  </span>
                  <Badge variant="red">Required</Badge>
                </div>
                <Link
                  href="/roster"
                  className="text-xs text-accent hover:text-accent-hover mt-1 inline-block"
                >
                  Load Opponent Data &rarr;
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {team && (
        <Link
          href="/roster"
          className="block text-xs text-accent hover:text-accent-hover mt-3 transition-colors"
        >
          Open Roster Manager &rarr;
        </Link>
      )}
    </div>
  );
}

function StatRow({
  label,
  value,
  warn,
}: {
  label: string;
  value: number;
  warn: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-[#CCC]">{label}</span>
      <span
        className={`text-sm font-mono ${
          warn ? "text-accent font-semibold" : "text-[#CCC]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

// ─── Recent Activity Column ───

function RecentActivity({ data }: { data: DashboardData }) {
  const { recentReports, recentNotes } = data;

  // Merge and sort by date
  const items: { type: string; label: string; time: string }[] = [];

  for (const r of recentReports) {
    items.push({
      type: "report",
      label: `Generated: ${r.title}`,
      time: r.created_at,
    });
  }
  for (const n of recentNotes) {
    items.push({
      type: "note",
      label: `Note: ${n.content.slice(0, 50)}${n.content.length > 50 ? "..." : ""}`,
      time: n.created_at,
    });
  }

  items.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
  const display = items.slice(0, 8);

  return (
    <div className="rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#0F0F0F] p-4">
      <div className="flex items-center gap-2 mb-3">
        <ClockIcon />
        <span className="text-[11px] uppercase tracking-[0.1em] text-[#666] font-medium">
          Recent Activity
        </span>
      </div>

      {display.length === 0 ? (
        <p className="text-sm text-[#888]">
          Start by generating a prep report or exploring your roster.
        </p>
      ) : (
        <div className="space-y-2">
          {display.map((item, i) => (
            <div key={i} className="flex items-start gap-2.5">
              {item.type === "report" ? (
                <svg className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M9.5 1.5H4a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 4 14.5h8a1.5 1.5 0 0 0 1.5-1.5V5.5L9.5 1.5Z" />
                  <path d="M5.5 8h5M5.5 10.5h5" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5 text-teal shrink-0 mt-0.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M2.5 13.5V2.5h11v11h-11z" />
                  <path d="M5 5.5h6M5 8h4" />
                </svg>
              )}
              <div className="flex-1 min-w-0">
                <div className="text-sm text-[#CCC] truncate">{item.label}</div>
                <div className="text-xs text-[#666]">
                  {relativeTime(item.time)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Quick Actions ───

function QuickActions({ data }: { data: DashboardData }) {
  const { upcomingGames, playerCount, playersWithBios, nextGame } = data;

  const firstUnprepped = upcomingGames.find((g) => !g.hasPrep);
  const missingBios = playerCount - playersWithBios;
  const isLive = nextGame?.status === "in_progress";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Quick Prep */}
      <Link
        href="/prep"
        className="group rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#111] p-4 transition-all hover:-translate-y-0.5 hover:border-[rgba(255,255,255,0.12)] hover:shadow-lg"
      >
        <div className="flex items-center gap-2 mb-2">
          <svg className="w-4 h-4 text-accent" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M9.5 1.5H4a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 4 14.5h8a1.5 1.5 0 0 0 1.5-1.5V5.5L9.5 1.5Z" />
            <path d="M5.5 8h5M5.5 10.5h5" />
          </svg>
          <span className="text-sm font-semibold text-[#F5F5F5]">Quick Prep</span>
        </div>
        {firstUnprepped ? (
          <>
            <div className="text-sm text-[#CCC]">
              {firstUnprepped.opponent?.name ?? "Opponent"}
            </div>
            <div className="text-xs text-[#666] mt-0.5">
              {new Date(firstUnprepped.date + "T00:00:00").toLocaleDateString(
                "en-US",
                { weekday: "short", month: "short", day: "numeric" }
              )}
            </div>
            <span className="text-xs text-accent mt-2 inline-block group-hover:text-accent-hover transition-colors">
              Generate Report &rarr;
            </span>
          </>
        ) : (
          <div className="text-sm text-teal">All upcoming games prepped!</div>
        )}
      </Link>

      {/* Roster Health */}
      <Link
        href="/roster"
        className="group rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#111] p-4 transition-all hover:-translate-y-0.5 hover:border-[rgba(255,255,255,0.12)] hover:shadow-lg"
      >
        <div className="flex items-center gap-2 mb-2">
          <svg className="w-4 h-4 text-accent" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M6 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 14v-1a3.5 3.5 0 0 1 7 0v1" />
            <path d="M10.5 5.5a2 2 0 1 1 0 4M14.5 14v-1a3 3 0 0 0-2-2.83" />
          </svg>
          <span className="text-sm font-semibold text-[#F5F5F5]">Roster Health</span>
        </div>
        {missingBios > 0 ? (
          <div className="text-sm text-[#CCC]">
            {missingBios} player{missingBios !== 1 ? "s" : ""} missing bios
          </div>
        ) : playerCount > 0 ? (
          <div className="text-sm text-teal">All players have bios</div>
        ) : (
          <div className="text-sm text-[#888]">No roster data loaded</div>
        )}
        <span className="text-xs text-accent mt-2 inline-block group-hover:text-accent-hover transition-colors">
          Enrich Data &rarr;
        </span>
      </Link>

      {/* Game Mode */}
      <Link
        href="/game"
        className={`group rounded-xl border bg-[#111] p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg ${
          isLive
            ? "border-red/40 hover:border-red/60"
            : "border-[rgba(255,255,255,0.06)] hover:border-[rgba(255,255,255,0.12)]"
        }`}
      >
        <div className="flex items-center gap-2 mb-2">
          <svg className="w-4 h-4 text-accent" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="8" cy="8" r="2" />
            <path d="M5 5a4.24 4.24 0 0 0 0 6M11 5a4.24 4.24 0 0 1 0 6" />
          </svg>
          <span className="text-sm font-semibold text-[#F5F5F5]">Game Mode</span>
          {isLive && <Badge variant="red">LIVE NOW</Badge>}
        </div>
        <div className="text-sm text-[#888]">
          {isLive
            ? "Game in progress — enter your broadcast workspace."
            : "Your live broadcast workspace. One click away."}
        </div>
        <span className="text-xs text-accent mt-2 inline-block group-hover:text-accent-hover transition-colors">
          Enter Game Mode &rarr;
        </span>
      </Link>
    </div>
  );
}

// ─── Icons ───

function CalendarIcon() {
  return (
    <svg className="w-3.5 h-3.5 text-[#666]" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="12" height="11" rx="1.5" />
      <path d="M2 6.5h12M5 1.5v3M11 1.5v3" />
    </svg>
  );
}

function PulseIcon() {
  return (
    <svg className="w-3.5 h-3.5 text-[#666]" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 8h3l2-5 2 10 2-5h5" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg className="w-3.5 h-3.5 text-[#666]" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="8" r="6.5" />
      <path d="M8 4v4l2.5 1.5" />
    </svg>
  );
}

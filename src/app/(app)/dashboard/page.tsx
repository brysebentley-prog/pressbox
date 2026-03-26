"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Team, Game, Player, PrepReport } from "@/types/database";

export default function DashboardPage() {
  const [team, setTeam] = useState<Team | null>(null);
  const [nextGame, setNextGame] = useState<Game | null>(null);
  const [opponentTeam, setOpponentTeam] = useState<Team | null>(null);
  const [playerCount, setPlayerCount] = useState(0);
  const [playersWithBios, setPlayersWithBios] = useState(0);
  const [playersWithPhotos, setPlayersWithPhotos] = useState(0);
  const [recentReports, setRecentReports] = useState<PrepReport[]>([]);
  const [upcomingGames, setUpcomingGames] = useState<(Game & { opponent?: Team })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data: profile } = await supabase
        .from("announcer_profiles")
        .select("favorite_teams")
        .eq("user_id", user.id)
        .maybeSingle();

      const favTeams = (profile as { favorite_teams?: string[] } | null)?.favorite_teams;
      const homeTeamId = favTeams?.[0];
      if (!homeTeamId) { setLoading(false); return; }

      const [teamRes, playersRes, gamesRes, reportsRes, allTeamsRes] = await Promise.all([
        supabase.from("teams").select("*").eq("id", homeTeamId).single(),
        supabase.from("players").select("*").eq("team_id", homeTeamId),
        supabase.from("games").select("*").or(`home_team_id.eq.${homeTeamId},away_team_id.eq.${homeTeamId}`).order("date", { ascending: true }).limit(10),
        supabase.from("prep_reports").select("*").order("created_at", { ascending: false }).limit(5),
        supabase.from("teams").select("*"),
      ]);

      if (teamRes.data) setTeam(teamRes.data as Team);

      const playerList = (playersRes.data as Player[]) || [];
      setPlayerCount(playerList.length);
      setPlayersWithBios(playerList.filter((p) => p.bio_text).length);
      setPlayersWithPhotos(playerList.filter((p) => p.headshot_url).length);
      if (reportsRes.data) setRecentReports(reportsRes.data as PrepReport[]);

      const allTeams = (allTeamsRes.data as Team[]) || [];
      const teamsMap: Record<string, Team> = {};
      for (const t of allTeams) teamsMap[t.id] = t;

      const gameList = (gamesRes.data as Game[]) || [];
      const today = new Date().toISOString().split("T")[0];
      const upcoming = gameList
        .filter((g) => g.date >= today)
        .map((g) => ({
          ...g,
          opponent: teamsMap[g.home_team_id === homeTeamId ? g.away_team_id : g.home_team_id],
        }));
      setUpcomingGames(upcoming);
      if (upcoming.length > 0) {
        setNextGame(upcoming[0]);
        setOpponentTeam(upcoming[0].opponent || null);
      }

      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-[#555] text-sm">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-[960px] mx-auto space-y-8">
      {/* Header */}
      <div className="pt-2">
        {team ? (
          <>
            <h1 className="text-xl font-light text-white tracking-tight">
              {team.name} {team.mascot}
            </h1>
            <p className="text-[13px] text-[#666] mt-1">
              {team.conference} &middot; {team.head_coach} &middot; {team.stadium}
            </p>
            <div className="flex gap-2 mt-3">
              <span className="text-[11px] text-[#888] bg-white/[0.03] px-2.5 py-1 rounded">
                {team.wins}-{team.losses}
              </span>
              <span className="text-[11px] text-[#666] bg-white/[0.03] px-2.5 py-1 rounded">
                {team.conference_wins}-{team.conference_losses} conf
              </span>
              {team.ranking && (
                <span className="text-[11px] text-accent bg-accent/[0.06] px-2.5 py-1 rounded">
                  #{team.ranking}
                </span>
              )}
            </div>
          </>
        ) : (
          <h1 className="text-xl font-light text-white tracking-tight">Dashboard</h1>
        )}
      </div>

      {/* Next game + Roster health */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* Next game — wider */}
        <div className="md:col-span-3 bg-[#111] border border-white/[0.05] rounded-lg p-6">
          <span className="text-[10px] text-[#444] uppercase tracking-wider font-mono">Next Game</span>
          {nextGame && opponentTeam ? (
            <div className="mt-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: opponentTeam.primary_color }}
                />
                <div>
                  <div className="text-white font-light text-base">
                    {nextGame.home_team_id === team?.id ? "vs" : "@"}{" "}
                    {opponentTeam.name} {opponentTeam.mascot}
                  </div>
                  <div className="text-[12px] text-[#666] mt-0.5">
                    {nextGame.date}{nextGame.time ? ` · ${nextGame.time}` : ""}
                    {nextGame.location ? ` · ${nextGame.location}` : ""}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-5">
                <Link
                  href="/prep"
                  className="px-4 py-2 text-[12px] font-medium bg-accent text-black rounded-md hover:bg-accent-hover transition-all duration-200"
                >
                  Generate Prep Report
                </Link>
                <Link
                  href="/game-mode"
                  className="px-4 py-2 text-[12px] text-[#888] bg-white/[0.03] border border-white/[0.05] rounded-md hover:text-[#ccc] hover:border-white/[0.1] transition-all duration-200"
                >
                  Enter Game Mode
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-[13px] text-[#555] mt-3">No upcoming games scheduled.</p>
          )}
        </div>

        {/* Roster health */}
        <div className="md:col-span-2 bg-[#111] border border-white/[0.05] rounded-lg p-6">
          <span className="text-[10px] text-[#444] uppercase tracking-wider font-mono">Roster</span>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-[#888]">Players loaded</span>
              <span className="text-[13px] text-white font-mono">{playerCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-[#888]">With bios</span>
              <span className="text-[13px] text-[#888] font-mono">{playersWithBios}/{playerCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-[#888]">With photos</span>
              <span className="text-[13px] text-[#888] font-mono">{playersWithPhotos}/{playerCount}</span>
            </div>
          </div>
          <Link
            href="/roster"
            className="block mt-5 text-[11px] text-accent hover:text-accent-hover transition-colors duration-200"
          >
            View full roster &rarr;
          </Link>
        </div>
      </div>

      {/* Schedule */}
      {upcomingGames.length > 0 && (
        <div className="bg-[#111] border border-white/[0.05] rounded-lg p-6">
          <span className="text-[10px] text-[#444] uppercase tracking-wider font-mono">Schedule</span>
          <div className="mt-4 space-y-0">
            {upcomingGames.slice(0, 6).map((g) => (
              <div
                key={g.id}
                className="flex items-center justify-between py-2.5 border-b border-white/[0.03] last:border-0"
              >
                <div className="flex items-center gap-2.5">
                  {g.opponent && (
                    <div
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: g.opponent.primary_color }}
                    />
                  )}
                  <span className="text-[13px] text-[#ccc]">
                    {g.home_team_id === team?.id ? "vs" : "@"} {g.opponent?.name || "TBD"}
                  </span>
                </div>
                <span className="text-[12px] text-[#555]">{g.date}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: "/prep", label: "Prep for Next Game" },
          { href: "/game-mode", label: "Enter Game Mode" },
          { href: "/roster", label: "Manage Roster" },
          { href: "/notes", label: "Add Notes" },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="bg-[#111] border border-white/[0.05] rounded-lg px-4 py-4 text-[13px] text-[#888] hover:text-[#ccc] hover:border-white/[0.08] hover:-translate-y-[1px] transition-all duration-200"
          >
            {action.label}
          </Link>
        ))}
      </div>

      {/* Recent reports */}
      {recentReports.length > 0 && (
        <div className="bg-[#111] border border-white/[0.05] rounded-lg p-6">
          <span className="text-[10px] text-[#444] uppercase tracking-wider font-mono">Recent Reports</span>
          <div className="mt-3 space-y-0">
            {recentReports.map((r) => (
              <Link
                key={r.id}
                href="/prep"
                className="flex items-center justify-between py-2 text-[13px] hover:bg-white/[0.02] rounded px-2 -mx-2 transition-colors duration-200"
              >
                <span className="text-[#999] truncate">{r.title}</span>
                <span className="text-[#444] text-[11px] shrink-0 ml-3">
                  {new Date(r.created_at).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

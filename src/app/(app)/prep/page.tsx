"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Team, Game, PrepReport } from "@/types/database";

type ReportSection = {
  title: string;
  key: string;
  content: string;
  generating: boolean;
};

const DEFAULT_SECTIONS: Omit<ReportSection, "generating">[] = [
  { title: "Game Overview", key: "overview", content: "" },
  { title: "Top Storylines", key: "storylines", content: "" },
  { title: "Key Players — Home", key: "key_players_home", content: "" },
  { title: "Key Players — Away", key: "key_players_away", content: "" },
  { title: "Pitching Matchup", key: "pitching_matchup", content: "" },
  { title: "Stat Comparison", key: "stat_comparison", content: "" },
  { title: "Filler Bank", key: "filler_bank", content: "" },
  { title: "Pronunciation Guide", key: "pronunciation", content: "" },
];

export default function PrepReportsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [reports, setReports] = useState<PrepReport[]>([]);
  const [homeTeamId, setHomeTeamId] = useState("");
  const [opponentId, setOpponentId] = useState("");
  const [selectedGameId, setSelectedGameId] = useState("");
  const [sections, setSections] = useState<ReportSection[]>([]);
  const [generating, setGenerating] = useState(false);
  const [activeReport, setActiveReport] = useState<PrepReport | null>(null);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // Get home team
      if (user) {
        const { data: profile } = await supabase
          .from("announcer_profiles")
          .select("favorite_teams")
          .eq("user_id", user.id)
          .maybeSingle();

        const favTeams = (profile as { favorite_teams?: string[] } | null)
          ?.favorite_teams;
        if (favTeams?.[0]) setHomeTeamId(favTeams[0]);
      }

      // Load teams
      const { data: teamData } = await supabase
        .from("teams")
        .select("*")
        .order("name");
      if (teamData) setTeams(teamData as Team[]);

      // Load games
      const { data: gameData } = await supabase
        .from("games")
        .select("*")
        .order("date", { ascending: false })
        .limit(30);
      if (gameData) setGames(gameData as Game[]);

      // Load existing reports
      const { data: reportData } = await supabase
        .from("prep_reports")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);
      if (reportData) setReports(reportData as PrepReport[]);

      setLoading(false);
    }
    load();
  }, []);

  const homeTeam = teams.find((t) => t.id === homeTeamId);
  const opponent = teams.find((t) => t.id === opponentId);

  async function handleGenerate() {
    if (!homeTeamId || !opponentId) return;
    setGenerating(true);

    // Initialize sections with placeholder content
    const newSections: ReportSection[] = DEFAULT_SECTIONS.map((s) => ({
      ...s,
      content: "",
      generating: true,
    }));
    setSections(newSections);

    // Load player data for both teams
    const [{ data: homePlayers }, { data: awayPlayers }, { data: homeStats }, { data: awayStats }] =
      await Promise.all([
        supabase.from("players").select("*").eq("team_id", homeTeamId),
        supabase.from("players").select("*").eq("team_id", opponentId),
        supabase
          .from("player_stats")
          .select("*, players!inner(team_id)")
          .eq("players.team_id", homeTeamId),
        supabase
          .from("player_stats")
          .select("*, players!inner(team_id)")
          .eq("players.team_id", opponentId),
      ]);

    // Generate content for each section based on available data
    const hp = (homePlayers as typeof homePlayers & { length: number }) || [];
    const ap = (awayPlayers as typeof awayPlayers & { length: number }) || [];

    const generatedSections: ReportSection[] = DEFAULT_SECTIONS.map((s) => {
      let content = "";
      switch (s.key) {
        case "overview":
          content = `${opponent?.name || "Away"} visits ${homeTeam?.stadium || "home"} to face ${homeTeam?.name || "Home"} in ${homeTeam?.conference || "conference"} play. ${homeTeam?.name} enters at ${homeTeam?.wins}-${homeTeam?.losses} overall (${homeTeam?.conference_wins}-${homeTeam?.conference_losses} in conference). ${opponent?.name} is ${opponent?.wins}-${opponent?.losses} (${opponent?.conference_wins}-${opponent?.conference_losses}).`;
          break;
        case "storylines":
          content = `1. Conference positioning — both teams looking to improve their standing.\n2. ${homeTeam?.name}'s home record this season.\n3. Head-to-head history between these programs.\n4. Key matchups to watch in the batting order.\n5. Bullpen depth comparison for the series.`;
          break;
        case "key_players_home":
          content = (hp as unknown[])
            .slice(0, 5)
            .map((p: unknown) => {
              const player = p as { first_name: string; last_name: string; position: string; jersey_number: string | null };
              return `#${player.jersey_number || "?"} ${player.first_name} ${player.last_name} (${player.position})`;
            })
            .join("\n");
          break;
        case "key_players_away":
          content = (ap as unknown[])
            .slice(0, 5)
            .map((p: unknown) => {
              const player = p as { first_name: string; last_name: string; position: string; jersey_number: string | null };
              return `#${player.jersey_number || "?"} ${player.first_name} ${player.last_name} (${player.position})`;
            })
            .join("\n");
          break;
        case "pitching_matchup":
          content = `Projected starters TBD. Check team's pitching rotation for confirmed starter.`;
          break;
        case "stat_comparison": {
          content = `${homeTeam?.abbreviation || "HOME"} vs ${opponent?.abbreviation || "AWAY"}\nRecord: ${homeTeam?.wins}-${homeTeam?.losses} vs ${opponent?.wins}-${opponent?.losses}\nConference: ${homeTeam?.conference_wins}-${homeTeam?.conference_losses} vs ${opponent?.conference_wins}-${opponent?.conference_losses}`;
          break;
        }
        case "filler_bank":
          content = `1. ${homeTeam?.stadium || "The stadium"} facts and history.\n2. ${homeTeam?.head_coach || "Head coach"}'s career milestones.\n3. ${homeTeam?.conference || "Conference"} standings update.\n4. Weather and field conditions.\n5. Notable alumni from both programs.`;
          break;
        case "pronunciation":
          content = (
            [...(hp as unknown[]), ...(ap as unknown[])] as { first_name: string; last_name: string; pronunciation_guide: string | null }[]
          )
            .filter((p) => p.pronunciation_guide)
            .map((p) => `${p.first_name} ${p.last_name}: ${p.pronunciation_guide}`)
            .join("\n") || "No pronunciation guides available. Add them in the Roster page.";
          break;
      }
      return { ...s, content, generating: false };
    });

    setSections(generatedSections);
    setGenerating(false);

    // Save to Supabase
    const reportContent: Record<string, string> = {};
    for (const s of generatedSections) {
      reportContent[s.key] = s.content;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: savedReport } = await supabase
      .from("prep_reports")
      .insert({
        game_id: selectedGameId || undefined,
        announcer_id: user?.id || null,
        title: `${opponent?.abbreviation || "?"} @ ${homeTeam?.abbreviation || "?"} Prep Report`,
        content: reportContent,
        generated_at: new Date().toISOString(),
        status: "draft",
      } as Record<string, unknown>)
      .select()
      .single();

    if (savedReport) {
      setActiveReport(savedReport as PrepReport);
      setReports((prev) => [savedReport as PrepReport, ...prev]);
    }
  }

  function handleSectionEdit(key: string, newContent: string) {
    setSections((prev) =>
      prev.map((s) => (s.key === key ? { ...s, content: newContent } : s))
    );
  }

  async function handleSaveReport() {
    if (!activeReport) return;
    const reportContent: Record<string, string> = {};
    for (const s of sections) {
      reportContent[s.key] = s.content;
    }
    await supabase
      .from("prep_reports")
      .update({ content: reportContent, status: "final" } as Record<string, unknown>)
      .eq("id", activeReport.id);
  }

  function handleLoadReport(report: PrepReport) {
    setActiveReport(report);
    const content = report.content as Record<string, string>;
    const loadedSections = DEFAULT_SECTIONS.map((s) => ({
      ...s,
      content: content[s.key] || "",
      generating: false,
    }));
    setSections(loadedSections);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-text-muted text-sm">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Prep Reports</h1>
          <p className="text-text-muted text-sm mt-0.5">
            Generate comprehensive game prep in minutes.
          </p>
        </div>
        {activeReport && (
          <div className="flex gap-2">
            <button
              onClick={handleSaveReport}
              className="px-3 py-1.5 text-xs bg-accent text-black font-semibold rounded-md hover:bg-accent-hover transition-colors cursor-pointer"
            >
              Save Report
            </button>
            <button
              onClick={() => {
                setActiveReport(null);
                setSections([]);
              }}
              className="px-3 py-1.5 text-xs bg-elevated text-text-muted rounded-md hover:text-text transition-colors cursor-pointer"
            >
              New Report
            </button>
          </div>
        )}
      </div>

      {/* Report generator or saved reports */}
      {sections.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Generate new */}
          <div className="md:col-span-2 bg-surface border border-border rounded-lg p-5 space-y-4">
            <h2 className="text-white font-semibold text-sm">
              Generate New Report
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-[#666] block mb-1.5">
                  Your Team
                </label>
                <select
                  value={homeTeamId}
                  onChange={(e) => setHomeTeamId(e.target.value)}
                  className="w-full rounded-md bg-elevated border border-border px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50"
                >
                  <option value="">Select team</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} {t.mascot}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-[#666] block mb-1.5">
                  Opponent
                </label>
                <select
                  value={opponentId}
                  onChange={(e) => setOpponentId(e.target.value)}
                  className="w-full rounded-md bg-elevated border border-border px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50"
                >
                  <option value="">Select opponent</option>
                  {teams
                    .filter((t) => t.id !== homeTeamId)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} {t.mascot}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {games.length > 0 && (
              <div>
                <label className="text-[10px] uppercase tracking-wider text-[#666] block mb-1.5">
                  Link to Game (optional)
                </label>
                <select
                  value={selectedGameId}
                  onChange={(e) => setSelectedGameId(e.target.value)}
                  className="w-full rounded-md bg-elevated border border-border px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50"
                >
                  <option value="">No specific game</option>
                  {games.map((g) => {
                    const h = teams.find((t) => t.id === g.home_team_id);
                    const a = teams.find((t) => t.id === g.away_team_id);
                    return (
                      <option key={g.id} value={g.id}>
                        {a?.abbreviation} @ {h?.abbreviation} — {g.date}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={!homeTeamId || !opponentId || generating}
              className="w-full py-2.5 rounded-md text-sm font-semibold bg-accent text-black hover:bg-accent-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {generating
                ? "Generating Report..."
                : "Generate Prep Report"}
            </button>
          </div>

          {/* Saved reports */}
          <div className="bg-surface border border-border rounded-lg p-5">
            <h2 className="text-white font-semibold text-sm mb-3">
              Saved Reports
            </h2>
            {reports.length > 0 ? (
              <div className="space-y-2">
                {reports.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => handleLoadReport(r)}
                    className="w-full text-left px-3 py-2 rounded-md bg-elevated hover:bg-border transition-colors cursor-pointer"
                  >
                    <div className="text-xs text-[#CCC] font-medium truncate">
                      {r.title}
                    </div>
                    <div className="text-[10px] text-[#666] mt-0.5">
                      {new Date(r.created_at).toLocaleDateString()} ·{" "}
                      {r.status}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#666]">
                No reports yet. Generate your first one.
              </p>
            )}
          </div>
        </div>
      ) : (
        /* Report sections */
        <div className="space-y-4">
          {/* Report header */}
          {activeReport && (
            <div className="bg-surface border border-border rounded-lg p-4">
              <h2 className="text-white font-semibold">{activeReport.title}</h2>
              <p className="text-xs text-text-muted mt-0.5">
                Generated{" "}
                {new Date(activeReport.created_at).toLocaleString()} ·{" "}
                {activeReport.status}
              </p>
            </div>
          )}

          {/* Sections */}
          {sections.map((section) => (
            <div
              key={section.key}
              className="bg-surface border border-border rounded-lg overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
                <h3 className="text-sm font-semibold text-white">
                  {section.title}
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      setEditingSection(
                        editingSection === section.key
                          ? null
                          : section.key
                      )
                    }
                    className="text-[10px] text-text-muted hover:text-accent transition-colors cursor-pointer"
                  >
                    {editingSection === section.key ? "Done" : "Edit"}
                  </button>
                </div>
              </div>
              <div className="p-4">
                {section.generating ? (
                  <div className="text-xs text-text-muted animate-pulse">
                    Generating...
                  </div>
                ) : editingSection === section.key ? (
                  <textarea
                    value={section.content}
                    onChange={(e) =>
                      handleSectionEdit(section.key, e.target.value)
                    }
                    className="w-full min-h-[120px] bg-elevated border border-border rounded-md p-3 text-xs text-[#CCC] leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-accent/50"
                  />
                ) : (
                  <pre className="text-xs text-[#CCC] leading-relaxed whitespace-pre-wrap font-sans">
                    {section.content || "No content generated."}
                  </pre>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

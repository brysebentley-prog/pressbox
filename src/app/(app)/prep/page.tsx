"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Team, Game, PrepReport } from "@/types/database";
import type {
  PrepReportContent,
  SectionKey,
  GenerateSectionResponse,
} from "@/types/prep-report";
import { SECTION_ORDER, SECTION_LABELS } from "@/types/prep-report";
import { GameSelector } from "@/components/prep/game-selector";
import { GenerateButton } from "@/components/prep/generate-button";
import { ReportSection } from "@/components/prep/report-section";
import { ReportActions } from "@/components/prep/report-actions";
import { SavedReports } from "@/components/prep/saved-reports";
import { GameOverviewSection } from "@/components/prep/sections/game-overview";
import { TopStorylinesSection } from "@/components/prep/sections/top-storylines";
import { KeyPlayersSection } from "@/components/prep/sections/key-players";
import { PitchingMatchupSection } from "@/components/prep/sections/pitching-matchup";
import { StatComparisonSection } from "@/components/prep/sections/stat-comparison";
import { FillerBankSection } from "@/components/prep/sections/filler-bank";
import { PronunciationGuideSection } from "@/components/prep/sections/pronunciation-guide";
import { Button } from "@/components/ui/button";

type GameWithTeams = Game & { away_team?: Team; home_team?: Team };

export default function PrepPage() {
  const supabase = createClient();

  // Data from Supabase
  const [teams, setTeams] = useState<Team[]>([]);
  const [upcomingGames, setUpcomingGames] = useState<GameWithTeams[]>([]);
  const [savedReports, setSavedReports] = useState<PrepReport[]>([]);
  const [loading, setLoading] = useState(true);

  // Selection state
  const [homeTeam, setHomeTeam] = useState<Team | null>(null);
  const [awayTeamId, setAwayTeamId] = useState<string | null>(null);
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [customContext, setCustomContext] = useState("");

  // Report state
  const [reportId, setReportId] = useState<string | null>(null);
  const [content, setContent] = useState<PrepReportContent>({});
  const [generating, setGenerating] = useState(false);
  const [generatingSection, setGeneratingSection] = useState<SectionKey | null>(null);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [regeneratingSection, setRegeneratingSection] = useState<SectionKey | null>(null);

  // View state
  const [activeView, setActiveView] = useState<"create" | "saved">("create");
  const [collapsedSections, setCollapsedSections] = useState<Set<SectionKey>>(new Set());
  const [saving, setSaving] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<SectionKey | "all" | null>(null);

  // Auto-save
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const contentRef = useRef(content);
  contentRef.current = content;

  const hasReport = Object.keys(content).length > 0;

  // Load initial data
  useEffect(() => {
    async function loadData() {
      const [teamsRes, gamesRes, reportsRes, profileRes] = await Promise.all([
        supabase.from("teams").select("*").order("name"),
        supabase
          .from("games")
          .select("*")
          .gte("date", new Date().toISOString().split("T")[0])
          .eq("status", "scheduled")
          .order("date")
          .limit(10),
        supabase
          .from("prep_reports")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(20),
        supabase.from("announcer_profiles").select("*").limit(1),
      ]);

      const teamsData = (teamsRes.data as Team[]) ?? [];
      setTeams(teamsData);

      // Set home team from profile or default to first team
      const profile = profileRes.data?.[0] as { favorite_teams?: string[] } | undefined;
      const favoriteId = profile?.favorite_teams?.[0];
      const home = favoriteId
        ? teamsData.find((t) => t.id === favoriteId)
        : teamsData[0];
      if (home) setHomeTeam(home);

      // Enrich games with team data
      const gamesData = (gamesRes.data as Game[]) ?? [];
      const enriched: GameWithTeams[] = gamesData.map((g) => ({
        ...g,
        home_team: teamsData.find((t) => t.id === g.home_team_id),
        away_team: teamsData.find((t) => t.id === g.away_team_id),
      }));
      setUpcomingGames(enriched);

      setSavedReports((reportsRes.data as PrepReport[]) ?? []);
      setLoading(false);
    }
    loadData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-save on content changes
  useEffect(() => {
    if (!reportId || Object.keys(content).length === 0) return;
    clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      handleSave(true);
    }, 1000);
    return () => clearTimeout(saveTimeoutRef.current);
  }, [content]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelectOpponent = useCallback((teamId: string) => {
    setAwayTeamId(teamId);
    setSelectedGameId(null);
  }, []);

  const handleSelectGame = useCallback((gameId: string, opponentId: string) => {
    setSelectedGameId(gameId);
    setAwayTeamId(opponentId);
  }, []);

  async function handleGenerate() {
    if (!homeTeam || !awayTeamId) return;

    setGenerating(true);
    setGenerationProgress(0);
    setContent({});
    setReportId(null);

    const newContent: PrepReportContent = {};

    for (let i = 0; i < SECTION_ORDER.length; i++) {
      const section = SECTION_ORDER[i];
      setGeneratingSection(section);
      setGenerationProgress(i);

      try {
        const res = await fetch("/api/prep/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            section,
            homeTeamId: homeTeam.id,
            awayTeamId,
            gameId: selectedGameId,
            customContext: customContext || undefined,
          }),
        });

        if (res.ok) {
          const data: GenerateSectionResponse = await res.json();
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (newContent as any)[section] = data.content;
          setContent({ ...newContent });
        }
      } catch {
        // Section failed — skip it, content will be undefined for this section
      }
    }

    setGenerating(false);
    setGeneratingSection(null);
    setGenerationProgress(SECTION_ORDER.length);

    // Auto-save the complete report
    const awayTeam = teams.find((t) => t.id === awayTeamId);
    const title = `${homeTeam.name} vs ${awayTeam?.name ?? "Opponent"}`;
    try {
      const res = await fetch("/api/prep/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId: selectedGameId,
          homeTeamId: homeTeam.id,
          awayTeamId,
          title,
          content: newContent,
          status: "generated",
        }),
      });
      if (res.ok) {
        const { id } = await res.json();
        setReportId(id);
      }
    } catch {
      // Save failed silently
    }
  }

  async function handleRegenerateSection(section: SectionKey) {
    if (!homeTeam || !awayTeamId) return;

    setRegeneratingSection(section);

    try {
      const res = await fetch("/api/prep/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section,
          homeTeamId: homeTeam.id,
          awayTeamId,
          gameId: selectedGameId,
          customContext: customContext || undefined,
        }),
      });

      if (res.ok) {
        const data: GenerateSectionResponse = await res.json();
        setContent((prev) => ({
          ...prev,
          [section]: data.content,
        }));
      }
    } catch {
      // Failed silently
    }

    setRegeneratingSection(null);
  }

  function updateSection<K extends SectionKey>(
    section: K,
    updater: (prev: NonNullable<PrepReportContent[K]>) => PrepReportContent[K]
  ) {
    setContent((prev) => {
      const current = prev[section];
      if (!current) return prev;
      return {
        ...prev,
        [section]: updater(current as NonNullable<PrepReportContent[K]>),
      };
    });
  }

  async function handleSave(silent = false) {
    if (!homeTeam || !awayTeamId) return;

    if (!silent) setSaving(true);

    const awayTeam = teams.find((t) => t.id === awayTeamId);
    const title = `${homeTeam.name} vs ${awayTeam?.name ?? "Opponent"}`;

    try {
      const res = await fetch("/api/prep/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId,
          gameId: selectedGameId,
          homeTeamId: homeTeam.id,
          awayTeamId,
          title,
          content: contentRef.current,
          status: "generated",
        }),
      });
      if (res.ok) {
        const { id } = await res.json();
        if (!reportId) setReportId(id);
      }
    } catch {
      // Save failed
    }

    if (!silent) setSaving(false);
  }

  function handleCopySection(section: SectionKey) {
    const sectionContent = content[section];
    if (!sectionContent) return;
    const text = sectionToText(section, sectionContent);
    navigator.clipboard.writeText(text);
    setCopyFeedback(section);
    setTimeout(() => setCopyFeedback(null), 1500);
  }

  function handleCopyAll() {
    const parts: string[] = [];
    for (const section of SECTION_ORDER) {
      const sectionContent = content[section];
      if (!sectionContent) continue;
      const label = SECTION_LABELS[section];
      parts.push(`=== ${label.number}. ${label.title} ===\n`);
      parts.push(sectionToText(section, sectionContent));
      parts.push("\n");
    }
    navigator.clipboard.writeText(parts.join("\n"));
    setCopyFeedback("all");
    setTimeout(() => setCopyFeedback(null), 1500);
  }

  function handleLoadReport(report: PrepReport) {
    setContent(report.content as PrepReportContent);
    setReportId(report.id);
    if (report.home_team_id) {
      const home = teams.find((t) => t.id === report.home_team_id);
      if (home) setHomeTeam(home);
    }
    if (report.away_team_id) {
      setAwayTeamId(report.away_team_id);
    }
    setActiveView("create");
  }

  function toggleSection(section: SectionKey) {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(section)) next.delete(section);
      else next.add(section);
      return next;
    });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-text-muted">
        Loading...
      </div>
    );
  }

  const awayTeam = teams.find((t) => t.id === awayTeamId);

  return (
    <div className="max-w-5xl space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Prep Reports</h1>
        <Button
          variant={activeView === "saved" ? "primary" : "secondary"}
          size="sm"
          onClick={() => setActiveView(activeView === "saved" ? "create" : "saved")}
        >
          {activeView === "saved" ? "New Report" : "Saved Reports"}
        </Button>
      </div>

      {activeView === "saved" ? (
        <SavedReports
          reports={savedReports}
          teams={teams}
          onLoadReport={handleLoadReport}
        />
      ) : (
        <>
          {/* Game selector */}
          <GameSelector
            teams={teams}
            homeTeam={homeTeam}
            awayTeamId={awayTeamId}
            upcomingGames={upcomingGames}
            onSelectOpponent={handleSelectOpponent}
            onSelectGame={handleSelectGame}
          />

          {/* Custom context */}
          <div>
            <label className="text-xs text-text-muted block mb-1">
              Custom Context (optional)
            </label>
            <textarea
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent resize-y min-h-[60px]"
              placeholder="e.g. 'This is senior weekend' or 'Their ace is out with an injury' or 'We need to win this series for the conference tournament'"
              value={customContext}
              onChange={(e) => setCustomContext(e.target.value)}
              rows={2}
            />
          </div>

          {/* Generate button */}
          <GenerateButton
            onGenerate={handleGenerate}
            generating={generating}
            progress={generationProgress}
            total={SECTION_ORDER.length}
            disabled={!homeTeam || !awayTeamId}
            currentSection={generatingSection}
          />

          {/* Report output */}
          {hasReport && (
            <div className="space-y-3">
              {/* Report actions bar */}
              <ReportActions
                content={content}
                onSave={() => handleSave(false)}
                onCopyAll={handleCopyAll}
                saving={saving}
                reportId={reportId}
                copyFeedback={copyFeedback === "all"}
              />

              {/* Section 1: Game Overview */}
              {content.gameOverview && (
                <ReportSection
                  sectionKey="gameOverview"
                  isOpen={!collapsedSections.has("gameOverview")}
                  onToggle={() => toggleSection("gameOverview")}
                  onCopy={() => handleCopySection("gameOverview")}
                  onRegenerate={() => handleRegenerateSection("gameOverview")}
                  regenerating={regeneratingSection === "gameOverview"}
                  copied={copyFeedback === "gameOverview"}
                >
                  <GameOverviewSection
                    content={content.gameOverview}
                    onChange={(c) => updateSection("gameOverview", () => c)}
                  />
                </ReportSection>
              )}

              {/* Section 2: Top Storylines */}
              {content.topStorylines && (
                <ReportSection
                  sectionKey="topStorylines"
                  isOpen={!collapsedSections.has("topStorylines")}
                  onToggle={() => toggleSection("topStorylines")}
                  onCopy={() => handleCopySection("topStorylines")}
                  onRegenerate={() => handleRegenerateSection("topStorylines")}
                  regenerating={regeneratingSection === "topStorylines"}
                  copied={copyFeedback === "topStorylines"}
                >
                  <TopStorylinesSection
                    content={content.topStorylines}
                    onChange={(c) => updateSection("topStorylines", () => c)}
                  />
                </ReportSection>
              )}

              {/* Section 3: Key Players — Home */}
              {content.keyPlayersHome && (
                <ReportSection
                  sectionKey="keyPlayersHome"
                  isOpen={!collapsedSections.has("keyPlayersHome")}
                  onToggle={() => toggleSection("keyPlayersHome")}
                  onCopy={() => handleCopySection("keyPlayersHome")}
                  onRegenerate={() => handleRegenerateSection("keyPlayersHome")}
                  regenerating={regeneratingSection === "keyPlayersHome"}
                  copied={copyFeedback === "keyPlayersHome"}
                >
                  <KeyPlayersSection
                    content={content.keyPlayersHome}
                    onChange={(c) => updateSection("keyPlayersHome", () => c)}
                    teamName={homeTeam?.name ?? "Home"}
                    side="home"
                  />
                </ReportSection>
              )}

              {/* Section 4: Key Players — Away */}
              {content.keyPlayersAway && (
                <ReportSection
                  sectionKey="keyPlayersAway"
                  isOpen={!collapsedSections.has("keyPlayersAway")}
                  onToggle={() => toggleSection("keyPlayersAway")}
                  onCopy={() => handleCopySection("keyPlayersAway")}
                  onRegenerate={() => handleRegenerateSection("keyPlayersAway")}
                  regenerating={regeneratingSection === "keyPlayersAway"}
                  copied={copyFeedback === "keyPlayersAway"}
                >
                  <KeyPlayersSection
                    content={content.keyPlayersAway}
                    onChange={(c) => updateSection("keyPlayersAway", () => c)}
                    teamName={awayTeam?.name ?? "Away"}
                    side="away"
                  />
                </ReportSection>
              )}

              {/* Section 5: Pitching Matchup */}
              {content.pitchingMatchup && (
                <ReportSection
                  sectionKey="pitchingMatchup"
                  isOpen={!collapsedSections.has("pitchingMatchup")}
                  onToggle={() => toggleSection("pitchingMatchup")}
                  onCopy={() => handleCopySection("pitchingMatchup")}
                  onRegenerate={() => handleRegenerateSection("pitchingMatchup")}
                  regenerating={regeneratingSection === "pitchingMatchup"}
                  copied={copyFeedback === "pitchingMatchup"}
                >
                  <PitchingMatchupSection
                    content={content.pitchingMatchup}
                    onChange={(c) => updateSection("pitchingMatchup", () => c)}
                    homeTeamName={homeTeam?.name ?? "Home"}
                    awayTeamName={awayTeam?.name ?? "Away"}
                  />
                </ReportSection>
              )}

              {/* Section 6: Statistical Comparison */}
              {content.statComparison && (
                <ReportSection
                  sectionKey="statComparison"
                  isOpen={!collapsedSections.has("statComparison")}
                  onToggle={() => toggleSection("statComparison")}
                  onCopy={() => handleCopySection("statComparison")}
                  onRegenerate={() => handleRegenerateSection("statComparison")}
                  regenerating={regeneratingSection === "statComparison"}
                  copied={copyFeedback === "statComparison"}
                >
                  <StatComparisonSection
                    content={content.statComparison}
                    onChange={(c) => updateSection("statComparison", () => c)}
                    homeTeamName={homeTeam?.name ?? "Home"}
                    awayTeamName={awayTeam?.name ?? "Away"}
                  />
                </ReportSection>
              )}

              {/* Section 7: Filler Bank */}
              {content.fillerBank && (
                <ReportSection
                  sectionKey="fillerBank"
                  isOpen={!collapsedSections.has("fillerBank")}
                  onToggle={() => toggleSection("fillerBank")}
                  onCopy={() => handleCopySection("fillerBank")}
                  onRegenerate={() => handleRegenerateSection("fillerBank")}
                  regenerating={regeneratingSection === "fillerBank"}
                  copied={copyFeedback === "fillerBank"}
                >
                  <FillerBankSection
                    content={content.fillerBank}
                    onChange={(c) => updateSection("fillerBank", () => c)}
                  />
                </ReportSection>
              )}

              {/* Section 8: Pronunciation Guide */}
              {content.pronunciationGuide && (
                <ReportSection
                  sectionKey="pronunciationGuide"
                  isOpen={!collapsedSections.has("pronunciationGuide")}
                  onToggle={() => toggleSection("pronunciationGuide")}
                  onCopy={() => handleCopySection("pronunciationGuide")}
                  onRegenerate={() => handleRegenerateSection("pronunciationGuide")}
                  regenerating={regeneratingSection === "pronunciationGuide"}
                  copied={copyFeedback === "pronunciationGuide"}
                >
                  <PronunciationGuideSection
                    content={content.pronunciationGuide}
                    onChange={(c) => updateSection("pronunciationGuide", () => c)}
                    homeTeamName={homeTeam?.name ?? "Home"}
                    awayTeamName={awayTeam?.name ?? "Away"}
                  />
                </ReportSection>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Convert a section's content to plain text for clipboard
function sectionToText(
  section: SectionKey,
  data: NonNullable<PrepReportContent[SectionKey]>
): string {
  switch (section) {
    case "gameOverview": {
      const d = data as PrepReportContent["gameOverview"];
      return d?.paragraphs.join("\n\n") ?? "";
    }
    case "topStorylines": {
      const d = data as PrepReportContent["topStorylines"];
      return (
        d?.storylines
          .map((s) => `[${s.category.toUpperCase()}] ${s.title}\n${s.body}`)
          .join("\n\n") ?? ""
      );
    }
    case "keyPlayersHome":
    case "keyPlayersAway": {
      const d = data as PrepReportContent["keyPlayersHome"];
      return (
        d?.players
          .map(
            (p) =>
              `#${p.number} ${p.name} (${p.position}, ${p.year})\n${p.keyStats}\n${p.trend === "hot" ? "HOT" : p.trend === "cold" ? "COLD" : ""} ${p.trendDetail}\n${p.nugget}`
          )
          .join("\n\n") ?? ""
      );
    }
    case "pitchingMatchup": {
      const d = data as PrepReportContent["pitchingMatchup"];
      if (!d) return "";
      const matchups = d.matchups
        .map(
          (m) =>
            `${m.game}: ${m.home.name} (${m.home.seasonLine}) vs ${m.away.name} (${m.away.seasonLine})\n${m.keyMatchupNote}`
        )
        .join("\n\n");
      return matchups + "\n\n" + d.narrative;
    }
    case "statComparison": {
      const d = data as PrepReportContent["statComparison"];
      if (!d) return "";
      const rows = d.rows
        .map((r) => `${r.label}: ${r.home} vs ${r.away} (${r.advantage})`)
        .join("\n");
      return rows + "\n\n" + d.narrative;
    }
    case "fillerBank": {
      const d = data as PrepReportContent["fillerBank"];
      return (
        d?.categories
          .map(
            (cat) =>
              `${cat.name}:\n${cat.items.map((i) => `${i.used ? "[x]" : "[ ]"} ${i.text}`).join("\n")}`
          )
          .join("\n\n") ?? ""
      );
    }
    case "pronunciationGuide": {
      const d = data as PrepReportContent["pronunciationGuide"];
      if (!d) return "";
      const home = d.home.map((e) => `${e.name} — ${e.guide}`).join("\n");
      const away = d.away.map((e) => `${e.name} — ${e.guide}`).join("\n");
      return `HOME:\n${home}\n\nAWAY:\n${away}`;
    }
    default:
      return "";
  }
}

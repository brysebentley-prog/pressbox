import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAnthropicClient } from "@/lib/anthropic";
import { buildSectionPrompt } from "@/lib/prompts";
import type { Team, Player, PlayerStats, Game } from "@/types/database";
import type { SectionKey, GenerateSectionRequest } from "@/types/prep-report";

const VALID_SECTIONS: SectionKey[] = [
  "gameOverview",
  "topStorylines",
  "keyPlayersHome",
  "keyPlayersAway",
  "pitchingMatchup",
  "statComparison",
  "fillerBank",
  "pronunciationGuide",
];

export async function POST(request: NextRequest) {
  try {
    const body: GenerateSectionRequest = await request.json();
    const { section, homeTeamId, awayTeamId, gameId, customContext } = body;

    if (!section || !VALID_SECTIONS.includes(section)) {
      return NextResponse.json({ error: "Invalid section" }, { status: 400 });
    }
    if (!homeTeamId || !awayTeamId) {
      return NextResponse.json(
        { error: "homeTeamId and awayTeamId required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Fetch all required data in parallel
    const [
      homeTeamRes,
      awayTeamRes,
      homePlayersRes,
      awayPlayersRes,
      gameRes,
      recentHomeRes,
      recentAwayRes,
    ] = await Promise.all([
      supabase.from("teams").select("*").eq("id", homeTeamId).single(),
      supabase.from("teams").select("*").eq("id", awayTeamId).single(),
      supabase
        .from("players")
        .select("*")
        .eq("team_id", homeTeamId)
        .order("last_name"),
      supabase
        .from("players")
        .select("*")
        .eq("team_id", awayTeamId)
        .order("last_name"),
      gameId
        ? supabase.from("games").select("*").eq("id", gameId).single()
        : (Promise.resolve({ data: null, error: null }) as ReturnType<ReturnType<typeof supabase.from>["select"]>),
      supabase
        .from("games")
        .select("*")
        .or(`home_team_id.eq.${homeTeamId},away_team_id.eq.${homeTeamId}`)
        .eq("status", "final")
        .order("date", { ascending: false })
        .limit(10),
      supabase
        .from("games")
        .select("*")
        .or(`home_team_id.eq.${awayTeamId},away_team_id.eq.${awayTeamId}`)
        .eq("status", "final")
        .order("date", { ascending: false })
        .limit(10),
    ]);

    const homeTeam = homeTeamRes.data as Team | null;
    const awayTeam = awayTeamRes.data as Team | null;

    if (!homeTeam || !awayTeam) {
      return NextResponse.json(
        { error: "Team not found" },
        { status: 404 }
      );
    }

    const homePlayers = (homePlayersRes.data as Player[]) ?? [];
    const awayPlayers = (awayPlayersRes.data as Player[]) ?? [];

    // Fetch stats for all players
    const allPlayerIds = [
      ...homePlayers.map((p) => p.id),
      ...awayPlayers.map((p) => p.id),
    ];

    let allStats: PlayerStats[] = [];
    if (allPlayerIds.length > 0) {
      const { data: statsData } = await supabase
        .from("player_stats")
        .select("*")
        .in("player_id", allPlayerIds);
      allStats = (statsData as PlayerStats[]) ?? [];
    }

    const homeStats = allStats.filter((s) =>
      homePlayers.some((p) => p.id === s.player_id)
    );
    const awayStats = allStats.filter((s) =>
      awayPlayers.some((p) => p.id === s.player_id)
    );

    const promptContext = {
      homeTeam,
      awayTeam,
      homePlayers,
      awayPlayers,
      homeStats,
      awayStats,
      game: gameRes.data ? (gameRes.data as unknown as Game) : undefined,
      recentHomeGames: (recentHomeRes.data as Game[]) ?? [],
      recentAwayGames: (recentAwayRes.data as Game[]) ?? [],
      customContext,
    };

    const { system, user } = buildSectionPrompt(section, promptContext);

    const anthropic = getAnthropicClient();
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system,
      messages: [{ role: "user", content: user }],
    });

    // Extract text content
    const textBlock = message.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return NextResponse.json(
        { error: "No text response from AI" },
        { status: 500 }
      );
    }

    // Parse JSON from response
    let parsed: unknown;
    try {
      parsed = JSON.parse(textBlock.text);
    } catch {
      // Try extracting JSON from markdown code fences
      const fenceMatch = textBlock.text.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (fenceMatch) {
        try {
          parsed = JSON.parse(fenceMatch[1].trim());
        } catch {
          return NextResponse.json(
            { error: "Failed to parse AI response as JSON" },
            { status: 500 }
          );
        }
      } else {
        return NextResponse.json(
          { error: "Failed to parse AI response as JSON" },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ section, content: parsed });
  } catch (error) {
    console.error("Generate section error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

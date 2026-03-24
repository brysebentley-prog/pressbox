import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SaveReportRequest } from "@/types/prep-report";

// Use untyped Supabase client to avoid strict enum type issues with insert/update
async function getUntypedClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Component context
          }
        },
      },
    }
  );
}

export async function POST(request: NextRequest) {
  try {
    const body: SaveReportRequest = await request.json();
    const { reportId, gameId, homeTeamId, awayTeamId, title, content, status } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "title and content required" },
        { status: 400 }
      );
    }

    const supabase = await getUntypedClient();

    if (reportId) {
      const { error } = await supabase
        .from("prep_reports")
        .update({ title, content, status })
        .eq("id", reportId);

      if (error) {
        console.error("Update report error:", error);
        return NextResponse.json(
          { error: "Failed to update report" },
          { status: 500 }
        );
      }

      return NextResponse.json({ id: reportId });
    }

    // Find or create a game record to link this report to
    let linkedGameId = gameId;

    if (!linkedGameId && homeTeamId && awayTeamId) {
      const { data: existingGame } = await supabase
        .from("games")
        .select("id")
        .eq("home_team_id", homeTeamId)
        .eq("away_team_id", awayTeamId)
        .eq("status", "scheduled")
        .order("date", { ascending: true })
        .limit(1)
        .single();

      if (existingGame) {
        linkedGameId = existingGame.id;
      } else {
        const { data: newGame } = await supabase
          .from("games")
          .insert({
            home_team_id: homeTeamId,
            away_team_id: awayTeamId,
            date: new Date().toISOString().split("T")[0],
            status: "scheduled",
            conference_game: false,
          })
          .select("id")
          .single();

        if (newGame) {
          linkedGameId = newGame.id;
        }
      }
    }

    if (!linkedGameId) {
      return NextResponse.json(
        { error: "Could not resolve a game to link this report to" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("prep_reports")
      .insert({
        game_id: linkedGameId,
        title,
        content,
        status,
        generated_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (error) {
      console.error("Insert report error:", error);
      return NextResponse.json(
        { error: "Failed to save report" },
        { status: 500 }
      );
    }

    return NextResponse.json({ id: data?.id });
  } catch (error) {
    console.error("Save report error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

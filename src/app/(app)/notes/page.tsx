"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AnnouncerNote, Player, Team, Game } from "@/types/database";

type NoteFilter = "all" | "pinned" | "players" | "games";

export default function NotesPage() {
  const [notes, setNotes] = useState<AnnouncerNote[]>([]);
  const [players, setPlayers] = useState<Record<string, Player>>({});
  const [teams, setTeams] = useState<Record<string, Team>>({});
  const [games, setGames] = useState<Record<string, Game>>({});
  const [filter, setFilter] = useState<NoteFilter>("all");
  const [newNoteContent, setNewNoteContent] = useState("");
  const [newNotePlayerId, setNewNotePlayerId] = useState("");
  const [newNoteGameId, setNewNoteGameId] = useState("");
  const [loading, setLoading] = useState(true);
  const [allPlayers, setAllPlayers] = useState<Player[]>([]);
  const [allGames, setAllGames] = useState<Game[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      setUserId(user.id);

      // Get announcer profile
      const { data: profile } = await supabase
        .from("announcer_profiles")
        .select("id, favorite_teams")
        .eq("user_id", user.id)
        .maybeSingle();

      const announcerId = (profile as { id?: string } | null)?.id;
      const favTeams = (profile as { favorite_teams?: string[] } | null)?.favorite_teams;
      const homeTeamId = favTeams?.[0];

      // Load notes
      if (announcerId) {
        const { data: notesData } = await supabase
          .from("announcer_notes")
          .select("*")
          .eq("announcer_id", announcerId)
          .order("created_at", { ascending: false });
        if (notesData) setNotes(notesData as AnnouncerNote[]);
      }

      // Load players for the home team
      if (homeTeamId) {
        const { data: playerData } = await supabase
          .from("players")
          .select("*")
          .eq("team_id", homeTeamId)
          .order("last_name");
        if (playerData) {
          const pList = playerData as Player[];
          setAllPlayers(pList);
          const pMap: Record<string, Player> = {};
          for (const p of pList) pMap[p.id] = p;
          setPlayers(pMap);
        }
      }

      // Load teams
      const { data: teamData } = await supabase
        .from("teams")
        .select("*")
        .order("name");
      if (teamData) {
        const tMap: Record<string, Team> = {};
        for (const t of teamData as Team[]) tMap[t.id] = t;
        setTeams(tMap);
      }

      // Load games
      const { data: gameData } = await supabase
        .from("games")
        .select("*")
        .order("date", { ascending: false })
        .limit(20);
      if (gameData) {
        const gList = gameData as Game[];
        setAllGames(gList);
        const gMap: Record<string, Game> = {};
        for (const g of gList) gMap[g.id] = g;
        setGames(gMap);
      }

      setLoading(false);
    }
    load();
  }, []);

  const filteredNotes = notes.filter((n) => {
    switch (filter) {
      case "pinned":
        return n.pinned;
      case "players":
        return n.player_id != null;
      case "games":
        return n.game_id != null;
      default:
        return true;
    }
  });

  async function handleCreateNote() {
    if (!newNoteContent.trim() || !userId) return;

    // Get announcer profile id
    const { data: profile } = await supabase
      .from("announcer_profiles")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();

    const announcerId = (profile as { id?: string } | null)?.id;
    if (!announcerId) return;

    const { data: newNote } = await supabase
      .from("announcer_notes")
      .insert({
        announcer_id: announcerId,
        content: newNoteContent.trim(),
        player_id: newNotePlayerId || null,
        game_id: newNoteGameId || null,
        pinned: false,
      } as Record<string, unknown>)
      .select()
      .single();

    if (newNote) {
      setNotes((prev) => [newNote as AnnouncerNote, ...prev]);
      setNewNoteContent("");
      setNewNotePlayerId("");
      setNewNoteGameId("");
    }
  }

  async function handleTogglePin(noteId: string, currentPinned: boolean) {
    await supabase
      .from("announcer_notes")
      .update({ pinned: !currentPinned } as Record<string, unknown>)
      .eq("id", noteId);

    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId ? { ...n, pinned: !currentPinned } : n
      )
    );
  }

  async function handleDeleteNote(noteId: string) {
    await supabase.from("announcer_notes").delete().eq("id", noteId);
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-text-muted text-sm">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Notes</h1>
        <p className="text-text-muted text-sm mt-0.5">
          Your personal notebook. Notes tagged to players or games show up in
          Game Mode.
        </p>
      </div>

      {/* Create new note */}
      <div className="bg-surface border border-border rounded-lg p-4 space-y-3">
        <textarea
          value={newNoteContent}
          onChange={(e) => setNewNoteContent(e.target.value)}
          placeholder="Add a note — pregame intel, coach conversations, things to mention on air..."
          className="w-full min-h-[80px] bg-transparent text-sm text-[#CCC] placeholder:text-[#555] resize-none outline-none leading-relaxed"
        />
        <div className="flex items-end gap-3">
          <div className="flex-1 grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] uppercase tracking-wider text-[#666] block mb-1">
                Tag Player (optional)
              </label>
              <select
                value={newNotePlayerId}
                onChange={(e) => setNewNotePlayerId(e.target.value)}
                className="w-full rounded-md bg-elevated border border-border px-2 py-1.5 text-xs text-text focus:outline-none focus:ring-2 focus:ring-accent/50"
              >
                <option value="">No player</option>
                {allPlayers.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.jersey_number} {p.last_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-wider text-[#666] block mb-1">
                Tag Game (optional)
              </label>
              <select
                value={newNoteGameId}
                onChange={(e) => setNewNoteGameId(e.target.value)}
                className="w-full rounded-md bg-elevated border border-border px-2 py-1.5 text-xs text-text focus:outline-none focus:ring-2 focus:ring-accent/50"
              >
                <option value="">No game</option>
                {allGames.map((g) => {
                  const h = teams[g.home_team_id];
                  const a = teams[g.away_team_id];
                  return (
                    <option key={g.id} value={g.id}>
                      {a?.abbreviation || "?"} @ {h?.abbreviation || "?"} —{" "}
                      {g.date}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
          <button
            onClick={handleCreateNote}
            disabled={!newNoteContent.trim()}
            className="px-4 py-1.5 bg-accent text-black text-xs font-semibold rounded-md hover:bg-accent-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Add Note
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1">
        {(
          [
            { key: "all", label: "All" },
            { key: "pinned", label: "Pinned" },
            { key: "players", label: "Player Notes" },
            { key: "games", label: "Game Notes" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-3 py-1 text-xs rounded-md transition-colors cursor-pointer ${
              filter === tab.key
                ? "bg-accent/15 text-accent"
                : "text-[#666] hover:text-[#888] hover:bg-elevated"
            }`}
          >
            {tab.label}
            {tab.key === "pinned" && (
              <span className="ml-1 text-[10px]">
                ({notes.filter((n) => n.pinned).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notes list */}
      <div className="space-y-2">
        {filteredNotes.length > 0 ? (
          filteredNotes.map((note) => {
            const player = note.player_id ? players[note.player_id] : null;
            const game = note.game_id ? games[note.game_id] : null;

            return (
              <div
                key={note.id}
                className={`bg-surface border rounded-lg p-4 ${
                  note.pinned
                    ? "border-accent/30 bg-accent/5"
                    : "border-border"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <p className="text-sm text-[#CCC] leading-relaxed">
                      {note.content}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      {player && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-teal/10 text-teal">
                          #{player.jersey_number} {player.last_name}
                        </span>
                      )}
                      {game && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-purple/10 text-purple">
                          {teams[game.away_team_id]?.abbreviation} @{" "}
                          {teams[game.home_team_id]?.abbreviation} · {game.date}
                        </span>
                      )}
                      <span className="text-[10px] text-[#555]">
                        {new Date(note.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleTogglePin(note.id, note.pinned)}
                      className={`p-1 rounded transition-colors cursor-pointer ${
                        note.pinned
                          ? "text-accent"
                          : "text-[#555] hover:text-accent"
                      }`}
                      title={note.pinned ? "Unpin" : "Pin"}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill={note.pinned ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M9.5 1.5L14.5 6.5L10 11L8 14L5 11L1.5 7.5L5 6L9.5 1.5Z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDeleteNote(note.id)}
                      className="p-1 text-[#555] hover:text-red transition-colors cursor-pointer"
                      title="Delete"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M4 4l8 8M12 4l-8 8" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-12">
            <p className="text-text-muted text-sm">
              {filter === "all"
                ? "No notes yet. Start adding notes above."
                : `No ${filter} notes.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

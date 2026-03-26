"use client";

import { useState, useEffect } from "react";
import type { Player, PlayerStats } from "@/types/database";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";

interface PlayerProfileProps {
  player: Player;
  stats: PlayerStats[];
  onClose: () => void;
}

export function PlayerProfile({ player, stats, onClose }: PlayerProfileProps) {
  const playerStats = stats.filter((s) => s.player_id === player.id);
  const [pronunciation, setPronunciation] = useState(player.pronunciation_guide || "");
  const [editingPronunciation, setEditingPronunciation] = useState(false);
  const [noteContent, setNoteContent] = useState("");
  const [playerNotes, setPlayerNotes] = useState<{ id: string; content: string; pinned: boolean }[]>([]);

  const supabase = createClient();

  useEffect(() => {
    // Load announcer notes for this player
    async function loadNotes() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from("announcer_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      const announcerId = (profile as { id?: string } | null)?.id;
      if (!announcerId) return;

      const { data: notes } = await supabase
        .from("announcer_notes")
        .select("id, content, pinned")
        .eq("announcer_id", announcerId)
        .eq("player_id", player.id)
        .order("created_at", { ascending: false });

      if (notes) setPlayerNotes(notes as { id: string; content: string; pinned: boolean }[]);
    }
    loadNotes();
  }, [player.id]);

  async function savePronunciation() {
    await supabase
      .from("players")
      .update({ pronunciation_guide: pronunciation } as Record<string, unknown>)
      .eq("id", player.id);
    setEditingPronunciation(false);
  }

  async function addNote() {
    if (!noteContent.trim()) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from("announcer_profiles")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    const announcerId = (profile as { id?: string } | null)?.id;
    if (!announcerId) return;

    const { data: newNote } = await supabase
      .from("announcer_notes")
      .insert({
        announcer_id: announcerId,
        player_id: player.id,
        content: noteContent.trim(),
        pinned: false,
      } as Record<string, unknown>)
      .select("id, content, pinned")
      .single();

    if (newNote) {
      setPlayerNotes((prev) => [newNote as { id: string; content: string; pinned: boolean }, ...prev]);
      setNoteContent("");
    }
  }

  return (
    <div className="rounded-lg border border-border bg-surface overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-border flex items-start justify-between">
        <div className="flex items-start gap-4">
          {player.headshot_url ? (
            <img
              src={player.headshot_url}
              alt={`${player.first_name} ${player.last_name}`}
              className="w-16 h-16 rounded-full object-cover shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-elevated flex items-center justify-center text-2xl font-bold text-text-muted shrink-0">
              {player.jersey_number || "?"}
            </div>
          )}
          <div>
            <h3 className="text-lg font-semibold">
              {player.first_name} {player.last_name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="gold">#{player.jersey_number}</Badge>
              <Badge variant="teal">{player.position}</Badge>
              <span className="text-sm text-text-muted">{player.year}</span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm text-text-muted">
              {player.bats && player.throws && (
                <span>B/T: {player.bats}/{player.throws}</span>
              )}
              {player.height && <span>Ht: {player.height}</span>}
              {player.weight && <span>Wt: {player.weight}</span>}
              {player.hometown && (
                <span>
                  {player.hometown}
                  {player.home_state ? `, ${player.home_state}` : ""}
                </span>
              )}
              {player.high_school && <span>HS: {player.high_school}</span>}
              {player.previous_college && (
                <span>Prev: {player.previous_college}</span>
              )}
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-text-muted hover:text-text p-1 cursor-pointer"
        >
          <svg className="w-5 h-5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>

      {/* Stats */}
      {playerStats.length > 0 && (
        <div className="p-5 border-b border-border">
          <h4 className="text-sm font-medium text-text-muted mb-3">
            {playerStats[0].stat_type === "pitching" ? "Pitching" : "Batting"} Stats — {playerStats[0].season}
          </h4>
          {playerStats.map((s) =>
            s.stat_type === "pitching" ? (
              <PitchingStatLine key={s.id} stats={s} />
            ) : (
              <BattingStatLine key={s.id} stats={s} />
            )
          )}
        </div>
      )}

      {/* Bio */}
      {player.bio_text && (
        <div className="p-5 border-b border-border">
          <h4 className="text-sm font-medium text-text-muted mb-2">Bio</h4>
          <p className="text-sm leading-relaxed">{player.bio_text}</p>
        </div>
      )}

      {/* Pronunciation guide — editable */}
      <div className="p-5 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-medium text-text-muted">
            Pronunciation Guide
          </h4>
          {editingPronunciation ? (
            <div className="flex gap-1.5">
              <button
                onClick={savePronunciation}
                className="text-[10px] text-accent hover:text-accent-hover cursor-pointer"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setPronunciation(player.pronunciation_guide || "");
                  setEditingPronunciation(false);
                }}
                className="text-[10px] text-text-muted hover:text-text cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setEditingPronunciation(true)}
              className="text-[10px] text-text-muted hover:text-accent cursor-pointer"
            >
              Edit
            </button>
          )}
        </div>
        {editingPronunciation ? (
          <input
            type="text"
            value={pronunciation}
            onChange={(e) => setPronunciation(e.target.value)}
            placeholder="e.g. mar-TEE-nez"
            className="w-full rounded-md bg-elevated border border-border px-3 py-1.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50"
          />
        ) : (
          <p className="text-sm text-text-muted">
            {pronunciation || "Not set — click Edit to add"}
          </p>
        )}
      </div>

      {/* Announcer Notes — functional */}
      <div className="p-5">
        <h4 className="text-sm font-medium text-text-muted mb-2">
          Announcer Notes
        </h4>

        {/* Add new note */}
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addNote()}
            placeholder="Add a note about this player..."
            className="flex-1 rounded-md bg-elevated border border-border px-3 py-1.5 text-sm text-text placeholder:text-text-muted/40 focus:outline-none focus:ring-2 focus:ring-accent/50"
          />
          <button
            onClick={addNote}
            disabled={!noteContent.trim()}
            className="px-3 py-1.5 text-xs bg-accent text-black font-medium rounded-md hover:bg-accent-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Add
          </button>
        </div>

        {/* Notes list */}
        {playerNotes.length > 0 ? (
          <div className="space-y-1.5">
            {playerNotes.map((note) => (
              <div
                key={note.id}
                className="flex items-start gap-2 text-sm text-text-muted bg-elevated rounded-md px-3 py-2"
              >
                <span className="flex-1">{note.content}</span>
                {note.pinned && (
                  <span className="text-accent text-[10px] shrink-0">pinned</span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-muted/60">
            No notes yet. Notes you add here will appear in Game Mode.
          </p>
        )}
      </div>
    </div>
  );
}

function BattingStatLine({ stats: s }: { stats: PlayerStats }) {
  const cells = [
    { label: "G", value: s.games_played },
    { label: "AB", value: s.at_bats },
    { label: "R", value: s.runs },
    { label: "H", value: s.hits },
    { label: "2B", value: s.doubles },
    { label: "3B", value: s.triples },
    { label: "HR", value: s.home_runs },
    { label: "RBI", value: s.rbi },
    { label: "BB", value: s.walks },
    { label: "SO", value: s.strikeouts },
    { label: "SB", value: s.stolen_bases },
    { label: "AVG", value: s.batting_avg?.toFixed(3) },
    { label: "OBP", value: s.on_base_pct?.toFixed(3) },
    { label: "SLG", value: s.slugging_pct?.toFixed(3) },
    { label: "OPS", value: s.ops?.toFixed(3) },
  ];

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2">
      {cells.map((c) => (
        <div key={c.label} className="text-center">
          <div className="text-[10px] text-text-muted">{c.label}</div>
          <div className="text-sm font-mono">{c.value ?? "—"}</div>
        </div>
      ))}
    </div>
  );
}

function PitchingStatLine({ stats: s }: { stats: PlayerStats }) {
  const cells = [
    { label: "W", value: s.wins },
    { label: "L", value: s.losses },
    { label: "ERA", value: s.era?.toFixed(2) },
    { label: "APP", value: s.appearances },
    { label: "GS", value: s.starts },
    { label: "CG", value: s.complete_games },
    { label: "SV", value: s.saves },
    { label: "IP", value: s.innings_pitched?.toFixed(1) },
    { label: "H", value: s.hits_allowed },
    { label: "ER", value: s.earned_runs },
    { label: "BB", value: s.walks_allowed },
    { label: "SO", value: s.strikeouts_pitched },
    { label: "WHIP", value: s.whip?.toFixed(2) },
  ];

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2">
      {cells.map((c) => (
        <div key={c.label} className="text-center">
          <div className="text-[10px] text-text-muted">{c.label}</div>
          <div className="text-sm font-mono">{c.value ?? "—"}</div>
        </div>
      ))}
    </div>
  );
}

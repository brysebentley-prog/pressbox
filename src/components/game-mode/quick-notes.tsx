"use client";

import { useState, useCallback, useRef } from "react";
import { useGameModeStore } from "@/stores/game-mode-store";
import { PanelWrapper } from "./panel-wrapper";
import { createClient } from "@/lib/supabase/client";

export function QuickNotes({ editMode }: { editMode?: boolean }) {
  const { quickNotes, setQuickNotes, gameId, announcerNotes, pinnedNoteIds, togglePinNote } =
    useGameModeStore();

  const [localNotes, setLocalNotes] = useState(quickNotes);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChange = useCallback(
    (value: string) => {
      setLocalNotes(value);
      // Debounced save to store
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        setQuickNotes(value);
      }, 500);
    },
    [setQuickNotes]
  );

  // Separate pinned vs unpinned announcer notes
  const pinnedNotes = announcerNotes.filter((n) => n.pinned || pinnedNoteIds.has(n.id));
  const unpinnedNotes = announcerNotes.filter(
    (n) => !n.pinned && !pinnedNoteIds.has(n.id)
  );

  return (
    <PanelWrapper title="Quick Notes" editMode={editMode}>
      <div className="flex flex-col h-full">
        {/* Textarea */}
        <div className="flex-1 min-h-0 p-2">
          <textarea
            value={localNotes}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Live notes — wind conditions, coach comments, player family in stands..."
            className="w-full h-full min-h-[80px] bg-transparent text-xs text-[#CCC] placeholder:text-[#555] resize-none outline-none leading-relaxed"
          />
        </div>

        {/* Pinned Notes */}
        {pinnedNotes.length > 0 && (
          <div className="border-t border-white/[0.06]">
            <div className="px-3 py-1.5">
              <span className="text-[10px] uppercase tracking-wider text-[#666]">
                Pinned
              </span>
            </div>
            {pinnedNotes.map((note) => (
              <div
                key={note.id}
                className="flex items-start gap-2 px-3 py-1 border-t border-white/[0.04]"
              >
                <button
                  onClick={() => togglePinNote(note.id)}
                  className="text-accent text-[10px] shrink-0 mt-0.5 cursor-pointer"
                  title="Unpin"
                >
                  📌
                </button>
                <p className="text-xs text-[#CCC] leading-relaxed">
                  {note.content}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Saved notes from Supabase */}
        {unpinnedNotes.length > 0 && (
          <div className="border-t border-white/[0.06] max-h-24 overflow-y-auto">
            {unpinnedNotes.map((note) => (
              <div
                key={note.id}
                className="flex items-start gap-2 px-3 py-1 border-t border-white/[0.04]"
              >
                <button
                  onClick={() => togglePinNote(note.id)}
                  className="text-[#555] hover:text-accent text-[10px] shrink-0 mt-0.5 cursor-pointer"
                  title="Pin"
                >
                  📌
                </button>
                <p className="text-xs text-[#888] leading-relaxed">
                  {note.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </PanelWrapper>
  );
}

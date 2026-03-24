"use client";

import { useState } from "react";
import type { GameOverviewContent } from "@/types/prep-report";

interface GameOverviewSectionProps {
  content: GameOverviewContent;
  onChange: (content: GameOverviewContent) => void;
}

export function GameOverviewSection({ content, onChange }: GameOverviewSectionProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  function handleBlur(index: number, text: string) {
    const paragraphs = [...content.paragraphs];
    paragraphs[index] = text;
    onChange({ paragraphs });
    setEditingIndex(null);
  }

  return (
    <div className="space-y-3">
      {content.paragraphs.map((p, i) => (
        <div key={i}>
          {editingIndex === i ? (
            <textarea
              className="w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-text leading-relaxed focus:outline-none focus:ring-2 focus:ring-accent/50 resize-y"
              defaultValue={p}
              rows={4}
              autoFocus
              onBlur={(e) => handleBlur(i, e.target.value)}
            />
          ) : (
            <p
              className="text-sm leading-relaxed text-text cursor-text hover:bg-elevated/30 rounded px-1 py-0.5 -mx-1 transition-colors"
              onClick={() => setEditingIndex(i)}
            >
              {p}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

"use client";

import { useState } from "react";
import type { TopStorylinesContent, StorylineCategory } from "@/types/prep-report";
import { Badge } from "@/components/ui/badge";

interface TopStorylinesSectionProps {
  content: TopStorylinesContent;
  onChange: (content: TopStorylinesContent) => void;
}

const categoryStyles: Record<StorylineCategory, { label: string; variant: "gold" | "teal" | "red" | "purple" | "default" }> = {
  hot_streak: { label: "Hot Streak", variant: "red" },
  cold_slump: { label: "Cold Slump", variant: "default" },
  milestone: { label: "Milestone Watch", variant: "gold" },
  transfer: { label: "Transfer Story", variant: "purple" },
  local_connection: { label: "Local Connection", variant: "teal" },
  rivalry: { label: "Rivalry", variant: "red" },
  stakes: { label: "Stakes", variant: "gold" },
  injury_return: { label: "Injury Return", variant: "teal" },
  first_start: { label: "First Start", variant: "purple" },
  senior_day: { label: "Senior Day", variant: "gold" },
  draft_prospect: { label: "Draft Prospect", variant: "teal" },
};

export function TopStorylinesSection({ content, onChange }: TopStorylinesSectionProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  function handleUpdate(index: number, field: "title" | "body", value: string) {
    const storylines = [...content.storylines];
    storylines[index] = { ...storylines[index], [field]: value };
    onChange({ storylines });
  }

  return (
    <div className="space-y-3">
      {content.storylines.map((storyline, i) => {
        const style = categoryStyles[storyline.category] ?? categoryStyles.stakes;

        return (
          <div
            key={i}
            className="rounded-md border border-border/50 bg-elevated/30 p-3"
          >
            <div className="flex items-center gap-2 mb-2">
              <Badge variant={style.variant}>{style.label}</Badge>
              {editingIndex === i ? (
                <input
                  className="flex-1 bg-transparent border-b border-border text-sm font-medium text-text focus:outline-none focus:border-accent"
                  defaultValue={storyline.title}
                  autoFocus
                  onBlur={(e) => {
                    handleUpdate(i, "title", e.target.value);
                    setEditingIndex(null);
                  }}
                />
              ) : (
                <span
                  className="text-sm font-medium text-text cursor-text"
                  onClick={() => setEditingIndex(i)}
                >
                  {storyline.title}
                </span>
              )}
            </div>
            {editingIndex === i ? (
              <textarea
                className="w-full bg-transparent border border-border rounded px-2 py-1 text-sm text-text/90 leading-relaxed focus:outline-none focus:ring-1 focus:ring-accent/50 resize-y"
                defaultValue={storyline.body}
                rows={3}
                onBlur={(e) => handleUpdate(i, "body", e.target.value)}
              />
            ) : (
              <p
                className="text-sm text-text/90 leading-relaxed cursor-text"
                onClick={() => setEditingIndex(i)}
              >
                {storyline.body}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

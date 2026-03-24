"use client";

import { useState, useMemo } from "react";
import { useGameState } from "@/lib/game-state";
import { Badge } from "@/components/ui/badge";

const FILTER_TABS = [
  "All",
  "Player Facts",
  "Team History",
  "Stadium",
  "Conference",
  "Coaching",
] as const;

type FilterTab = (typeof FILTER_TABS)[number];

// Map category names to filter tabs (approximate matching from filler bank categories)
function matchesFilter(
  text: string,
  categoryName: string,
  filter: FilterTab
): boolean {
  if (filter === "All") return true;
  const lower = categoryName.toLowerCase();
  switch (filter) {
    case "Player Facts":
      return lower.includes("player") || lower.includes("roster") || lower.includes("bio");
    case "Team History":
      return lower.includes("team") || lower.includes("history") || lower.includes("record");
    case "Stadium":
      return lower.includes("stadium") || lower.includes("venue") || lower.includes("facility");
    case "Conference":
      return lower.includes("conference") || lower.includes("league") || lower.includes("division");
    case "Coaching":
      return lower.includes("coach") || lower.includes("staff");
    default:
      return true;
  }
}

// Simple shuffle using Fisher-Yates
function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

interface FillerEntry {
  id: string;
  text: string;
  used: boolean;
  categoryName: string;
  isTip: boolean; // true if from allTips, false if from fillerItems
}

export function FillerPanel() {
  const { state, dispatch } = useGameState();
  const [activeFilter, setActiveFilter] = useState<FilterTab>("All");
  const [shuffled, setShuffled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  // Combine filler items from both sources
  const allFillers = useMemo(() => {
    const entries: FillerEntry[] = [];

    // From fillerItems in state
    for (const item of state.fillerItems) {
      entries.push({
        id: item.id,
        text: item.text,
        used: item.used,
        categoryName: "general",
        isTip: false,
      });
    }

    // From allTips with category "filler"
    for (const tip of state.allTips) {
      if (tip.category === "filler") {
        entries.push({
          id: tip.id,
          text: tip.text,
          used: tip.used,
          categoryName: tip.source,
          isTip: true,
        });
      }
    }

    return entries;
  }, [state.fillerItems, state.allTips]);

  // Filter
  const filtered = useMemo(() => {
    return allFillers.filter((f) =>
      matchesFilter(f.text, f.categoryName, activeFilter)
    );
  }, [allFillers, activeFilter]);

  // Sort or shuffle
  const display = useMemo(() => {
    let items = [...filtered].sort((a, b) => {
      if (a.used === b.used) return 0;
      return a.used ? 1 : -1;
    });
    if (shuffled) {
      items = shuffle(items);
    }
    return items;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, shuffled, shuffleSeed]);

  return (
    <div
      style={{
        background: "#111111",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: 8,
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "10px 14px 6px",
          fontSize: 11,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          color: "#666",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span>Filler Bank</span>
        <button
          onClick={() => {
            setShuffled(true);
            setShuffleSeed((s) => s + 1);
          }}
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 4,
            padding: "3px 8px",
            fontSize: 10,
            color: "#888",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
          title="Shuffle order"
        >
          {/* Shuffle icon */}
          <svg width={10} height={10} viewBox="0 0 10 10" fill="none">
            <path d="M1 8l3-3L1 2M6 8l3-3-3-3" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Shuffle
        </button>
      </div>

      {/* Filter tabs */}
      <div
        style={{
          display: "flex",
          gap: 0,
          padding: "0 14px",
          overflowX: "auto",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        {FILTER_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveFilter(tab);
              setShuffled(false);
            }}
            style={{
              padding: "6px 8px",
              fontSize: 10,
              fontWeight: 500,
              color: activeFilter === tab ? "#F5F5F5" : "#555",
              background: "transparent",
              border: "none",
              borderBottom:
                activeFilter === tab
                  ? "2px solid #A78BFA"
                  : "2px solid transparent",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 14px 14px" }}>
        {display.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "24px 16px",
              color: "#555",
              fontSize: 13,
            }}
          >
            No filler content available.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {display.map((item) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  padding: "6px 8px",
                  borderRadius: 6,
                  background: "rgba(255,255,255,0.02)",
                  opacity: item.used ? 0.3 : 1,
                  transition: "opacity 0.2s",
                }}
              >
                {/* Purple dot */}
                <div
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "#A78BFA",
                    flexShrink: 0,
                    marginTop: 5,
                  }}
                />

                {/* Text */}
                <span
                  style={{
                    color: "#CCC",
                    fontSize: 13,
                    lineHeight: 1.4,
                    flex: 1,
                  }}
                >
                  {item.text}
                </span>

                {/* Checkmark button */}
                <button
                  onClick={() => {
                    if (item.isTip) {
                      dispatch({
                        type: "MARK_TIP_USED",
                        payload: { tipId: item.id },
                      });
                    }
                  }}
                  style={{
                    flexShrink: 0,
                    background: item.used
                      ? "rgba(167,139,250,0.15)"
                      : "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 4,
                    width: 24,
                    height: 24,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    padding: 0,
                  }}
                  title={item.used ? "Already used" : "Mark as used"}
                >
                  <svg
                    width={12}
                    height={12}
                    viewBox="0 0 12 12"
                    fill="none"
                  >
                    <path
                      d="M2 6l3 3 5-5"
                      stroke={item.used ? "#A78BFA" : "#666"}
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useGameState } from "@/lib/game-state";
import { Badge } from "@/components/ui/badge";

const DOT_COLORS: Record<string, string> = {
  spotlight: "#D4A843",
  stat: "#4ECDC4",
  situational: "#FF6B6B",
  filler: "#A78BFA",
};

export function InsightsPanel() {
  const { state, dispatch } = useGameState();

  // Filter to non-player-specific tips and situational tips
  const insightTips = state.allTips.filter(
    (t) => t.playerId === null || t.category === "situational"
  );

  // Sort unused first
  const sorted = [...insightTips].sort((a, b) => {
    if (a.used === b.used) return 0;
    return a.used ? 1 : -1;
  });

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
        }}
      >
        Insights
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 14px 14px" }}>
        {sorted.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "32px 16px",
              color: "#555",
              fontSize: 13,
            }}
          >
            No game insights available. Generate a prep report to populate.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {sorted.map((tip) => (
              <div
                key={tip.id}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  padding: "6px 8px",
                  borderRadius: 6,
                  background: "rgba(255,255,255,0.02)",
                  opacity: tip.used ? 0.3 : 1,
                  transition: "opacity 0.2s",
                }}
              >
                {/* Category dot */}
                <div
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: DOT_COLORS[tip.category] ?? "#888",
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
                  {tip.text}
                </span>

                {/* Used badge */}
                {tip.used && tip.usedInGame != null && (
                  <Badge variant="default">G{tip.usedInGame}</Badge>
                )}

                {/* Checkmark button */}
                <button
                  onClick={() =>
                    dispatch({
                      type: "MARK_TIP_USED",
                      payload: { tipId: tip.id },
                    })
                  }
                  style={{
                    flexShrink: 0,
                    background: tip.used
                      ? "rgba(78,205,196,0.15)"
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
                  title={tip.used ? "Already used" : "Mark as used"}
                >
                  <svg
                    width={12}
                    height={12}
                    viewBox="0 0 12 12"
                    fill="none"
                  >
                    <path
                      d="M2 6l3 3 5-5"
                      stroke={tip.used ? "#4ECDC4" : "#666"}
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

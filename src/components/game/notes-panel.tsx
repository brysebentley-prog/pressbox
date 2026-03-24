"use client";

import { useGameState } from "@/lib/game-state";
import { Badge } from "@/components/ui/badge";

const DOT_COLORS: Record<string, string> = {
  spotlight: "#D4A843",
  stat: "#4ECDC4",
  situational: "#FF6B6B",
  filler: "#A78BFA",
};

export function NotesPanel() {
  const { state, dispatch, selectedPlayerTips } = useGameState();
  const { highlightedTip, allTips, selectedPlayerId } = state;

  // Find selected player name for the header
  const allPlayers = [
    ...state.homePlayers,
    ...state.awayPlayers,
    ...state.homeLineup.map((l) => l.player),
    ...state.awayLineup.map((l) => l.player),
  ];
  const selectedPlayer = selectedPlayerId
    ? allPlayers.find((p) => p.id === selectedPlayerId) ?? null
    : null;

  // Sort: unused first, used last
  const sortedTips = [...selectedPlayerTips].sort((a, b) => {
    if (a.used === b.used) return 0;
    return a.used ? 1 : -1;
  });

  // If highlightedTip exists and belongs to a different player, show it at top
  const showHighlight =
    highlightedTip &&
    !selectedPlayerTips.some((t) => t.id === highlightedTip.id);

  const hasTips = sortedTips.length > 0 || showHighlight;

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
        <span>Batter Notes</span>
        {selectedPlayer && (
          <span style={{ color: "#CCC", textTransform: "none", letterSpacing: 0, fontSize: 12 }}>
            {selectedPlayer.first_name} {selectedPlayer.last_name}
          </span>
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 14px 14px" }}>
        {!hasTips ? (
          <div
            style={{
              textAlign: "center",
              padding: "32px 16px",
              color: "#666",
              fontSize: 13,
            }}
          >
            <p style={{ marginBottom: 8 }}>
              No prep report generated for this game.
            </p>
            <a
              href="/prep"
              style={{
                color: "#D4A843",
                textDecoration: "underline",
                fontSize: 12,
              }}
            >
              Go to Prep Report
            </a>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {/* Highlighted tip from FILL TIME */}
            {highlightedTip && (
              <div
                key={`highlight-${highlightedTip.id}`}
                style={{
                  borderLeft: "3px solid #D4A843",
                  padding: "8px 10px",
                  background: "rgba(212,168,67,0.06)",
                  borderRadius: "0 6px 6px 0",
                  animation: "glow-pulse 1.5s ease-out",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      background: DOT_COLORS[highlightedTip.category] ?? "#888",
                      flexShrink: 0,
                      marginTop: 4,
                    }}
                  />
                  <span style={{ color: "#F5F5F5", fontSize: 13, flex: 1 }}>
                    {highlightedTip.text}
                  </span>
                </div>
              </div>
            )}

            {/* Player tips */}
            {sortedTips.map((tip) => (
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

      {/* FILL TIME button */}
      <div style={{ padding: "10px 14px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <button
          onClick={() => dispatch({ type: "FILL_TIME" })}
          style={{
            width: "100%",
            padding: "10px 0",
            background: "rgba(212,168,67,0.08)",
            border: "1px solid rgba(212,168,67,0.4)",
            borderRadius: 6,
            color: "#D4A843",
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            cursor: "pointer",
            animation: "fill-pulse 2s ease-in-out infinite",
          }}
        >
          {/* Clock icon */}
          <svg
            width={14}
            height={14}
            viewBox="0 0 14 14"
            fill="none"
            style={{ marginRight: 6, verticalAlign: "middle" }}
          >
            <circle cx={7} cy={7} r={6} stroke="currentColor" strokeWidth={1.2} />
            <path d="M7 3.5V7l2.5 1.5" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" />
          </svg>
          Fill Time
        </button>
      </div>

      {/* Animations */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes fill-pulse {
              0%, 100% { box-shadow: 0 0 0 0 rgba(212,168,67,0); }
              50% { box-shadow: 0 0 12px 2px rgba(212,168,67,0.15); }
            }
            @keyframes glow-pulse {
              0% { background: rgba(212,168,67,0.2); }
              100% { background: rgba(212,168,67,0.06); }
            }
          `,
        }}
      />
    </div>
  );
}

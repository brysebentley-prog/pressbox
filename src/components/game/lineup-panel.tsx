"use client";

import { useState } from "react";
import { useGameState } from "@/lib/game-state";

export function LineupPanel() {
  const { state, dispatch, currentBatter } = useGameState();
  const { homeTeam, awayTeam, homeLineup, awayLineup, currentPitcher, currentPitcherStats, selectedPlayerId } = state;

  const [tab, setTab] = useState<"home" | "away">("away");

  const lineup = tab === "home" ? homeLineup : awayLineup;
  const teamName = tab === "home"
    ? homeTeam?.name ?? "Home"
    : awayTeam?.name ?? "Away";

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
          padding: "10px 14px 0",
          fontSize: 11,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          color: "#666",
        }}
      >
        Lineup Card
      </div>

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          gap: 0,
          padding: "8px 14px 0",
        }}
      >
        {(["away", "home"] as const).map((t) => {
          const label = t === "home"
            ? homeTeam?.abbreviation ?? "HOME"
            : awayTeam?.abbreviation ?? "AWAY";
          const isActive = tab === t;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1,
                padding: "6px 0",
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                color: isActive ? "#F5F5F5" : "#555",
                background: isActive
                  ? "rgba(255,255,255,0.05)"
                  : "transparent",
                border: "none",
                borderBottom: isActive
                  ? "2px solid #D4A843"
                  : "2px solid transparent",
                cursor: "pointer",
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 14px 14px" }}>
        {lineup.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "24px 16px",
              color: "#555",
              fontSize: 13,
            }}
          >
            No lineup set for {teamName}.
          </div>
        ) : (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 12,
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: "left",
                    padding: "4px 4px",
                    color: "#555",
                    fontWeight: 500,
                    fontSize: 10,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    width: 24,
                  }}
                >
                  #
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "4px 4px",
                    color: "#555",
                    fontWeight: 500,
                    fontSize: 10,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >
                  Name
                </th>
                <th
                  style={{
                    textAlign: "center",
                    padding: "4px 4px",
                    color: "#555",
                    fontWeight: 500,
                    fontSize: 10,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    width: 40,
                  }}
                >
                  Pos
                </th>
                <th
                  style={{
                    textAlign: "right",
                    padding: "4px 4px",
                    color: "#555",
                    fontWeight: 500,
                    fontSize: 10,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    width: 48,
                  }}
                >
                  AVG
                </th>
              </tr>
            </thead>
            <tbody>
              {lineup.map((entry) => {
                const isCurrent = currentBatter?.id === entry.player.id;
                const isSelected = selectedPlayerId === entry.player.id;

                return (
                  <tr
                    key={entry.player.id}
                    onClick={() =>
                      dispatch({
                        type: "SELECT_PLAYER",
                        payload: entry.player.id,
                      })
                    }
                    style={{
                      cursor: "pointer",
                      background: isSelected
                        ? "rgba(212,168,67,0.08)"
                        : "transparent",
                    }}
                  >
                    <td
                      style={{
                        padding: "5px 4px",
                        fontFamily: "monospace",
                        color: "#888",
                        position: "relative",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        {isCurrent && (
                          <div
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: "50%",
                              background: "#D4A843",
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <span>{entry.battingOrder}</span>
                      </div>
                    </td>
                    <td
                      style={{
                        padding: "5px 4px",
                        color: isSelected ? "#F5F5F5" : "#CCC",
                        fontWeight: isSelected ? 600 : 400,
                      }}
                    >
                      {entry.player.last_name}
                    </td>
                    <td
                      style={{
                        padding: "5px 4px",
                        textAlign: "center",
                        color: "#888",
                        fontFamily: "monospace",
                        fontSize: 11,
                      }}
                    >
                      {entry.position}
                    </td>
                    <td
                      style={{
                        padding: "5px 4px",
                        textAlign: "right",
                        color: "#888",
                        fontFamily: "monospace",
                        fontSize: 11,
                      }}
                    >
                      {entry.stats?.batting_avg != null
                        ? entry.stats.batting_avg.toFixed(3)
                        : "---"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* Current pitcher section */}
        {currentPitcher && (
          <>
            <div
              style={{
                height: 1,
                background: "rgba(255,255,255,0.06)",
                margin: "10px 0",
              }}
            />
            <div
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#666",
                marginBottom: 6,
              }}
            >
              On the Mound
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "4px 0",
              }}
            >
              <div>
                <span style={{ color: "#F5F5F5", fontSize: 13, fontWeight: 600 }}>
                  #{currentPitcher.jersey_number ?? "?"}{" "}
                  {currentPitcher.last_name}
                </span>
                <span style={{ color: "#888", fontSize: 11, marginLeft: 6 }}>
                  {currentPitcher.throws ? `${currentPitcher.throws}HP` : "P"}
                </span>
              </div>
              {currentPitcherStats?.era != null && (
                <span
                  style={{
                    color: "#888",
                    fontFamily: "monospace",
                    fontSize: 11,
                  }}
                >
                  {currentPitcherStats.era.toFixed(2)} ERA
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

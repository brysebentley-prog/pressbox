"use client";

import { useGameState } from "@/lib/game-state";

const ORDINALS = ["1ST", "2ND", "3RD", "4TH", "5TH", "6TH", "7TH", "8TH", "9TH"];

function formatOrdinal(n: number): string {
  return ORDINALS[n - 1] ?? `${n}TH`;
}

export function LiveFieldPanel() {
  const { state, dispatch, currentBatter, currentBatterStats, totalScore } =
    useGameState();

  const {
    homeTeam,
    awayTeam,
    inning,
    inningHalf,
    balls,
    strikes,
    outs,
    runners,
    score,
    currentPitcher,
    currentPitcherStats,
  } = state;

  const awayTotal = totalScore("away");
  const homeTotal = totalScore("home");
  const awayAbbr = awayTeam?.abbreviation ?? "AWAY";
  const homeAbbr = homeTeam?.abbreviation ?? "HOME";
  const awayColor = awayTeam?.primary_color ?? "#CCC";
  const homeColor = homeTeam?.primary_color ?? "#CCC";

  // Current inning column index (0-based)
  const currentInningIdx = inning - 1;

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
        Live Field
      </div>

      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 14px 14px" }}>
        {/* ── Linescore ── */}
        <div style={{ overflowX: "auto", marginBottom: 16 }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 12,
              fontFamily: "monospace",
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: "left",
                    padding: "4px 8px",
                    color: "#666",
                    fontWeight: 500,
                    width: 60,
                  }}
                />
                {Array.from({ length: 9 }, (_, i) => (
                  <th
                    key={i}
                    style={{
                      padding: "4px 6px",
                      color: currentInningIdx === i ? "#111" : "#666",
                      fontWeight: 500,
                      width: 28,
                      textAlign: "center",
                      background:
                        currentInningIdx === i
                          ? "#D4A843"
                          : "transparent",
                      borderRadius: currentInningIdx === i ? 4 : 0,
                    }}
                  >
                    {i + 1}
                  </th>
                ))}
                <th
                  style={{
                    padding: "4px 6px",
                    color: "#F5F5F5",
                    fontWeight: 700,
                    textAlign: "center",
                  }}
                >
                  R
                </th>
                <th
                  style={{
                    padding: "4px 6px",
                    color: "#888",
                    fontWeight: 500,
                    textAlign: "center",
                  }}
                >
                  H
                </th>
                <th
                  style={{
                    padding: "4px 6px",
                    color: "#888",
                    fontWeight: 500,
                    textAlign: "center",
                  }}
                >
                  E
                </th>
              </tr>
            </thead>
            <tbody>
              {/* Away row */}
              <tr>
                <td
                  style={{
                    padding: "4px 8px",
                    color: awayColor,
                    fontWeight: 700,
                  }}
                >
                  {awayAbbr}
                </td>
                {score.away.slice(0, 9).map((runs, i) => (
                  <td
                    key={i}
                    style={{
                      padding: "4px 6px",
                      textAlign: "center",
                      color:
                        currentInningIdx === i ? "#111" : "#CCC",
                      background:
                        currentInningIdx === i
                          ? "#D4A843"
                          : "transparent",
                      borderRadius: currentInningIdx === i ? 4 : 0,
                    }}
                  >
                    {runs}
                  </td>
                ))}
                <td
                  style={{
                    padding: "4px 6px",
                    textAlign: "center",
                    color: "#F5F5F5",
                    fontWeight: 700,
                  }}
                >
                  {awayTotal}
                </td>
                <td
                  style={{
                    padding: "4px 6px",
                    textAlign: "center",
                    color: "#888",
                  }}
                >
                  {score.awayHits}
                </td>
                <td
                  style={{
                    padding: "4px 6px",
                    textAlign: "center",
                    color: "#888",
                  }}
                >
                  {score.awayErrors}
                </td>
              </tr>
              {/* Home row */}
              <tr>
                <td
                  style={{
                    padding: "4px 8px",
                    color: homeColor,
                    fontWeight: 700,
                  }}
                >
                  {homeAbbr}
                </td>
                {score.home.slice(0, 9).map((runs, i) => (
                  <td
                    key={i}
                    style={{
                      padding: "4px 6px",
                      textAlign: "center",
                      color:
                        currentInningIdx === i ? "#111" : "#CCC",
                      background:
                        currentInningIdx === i
                          ? "#D4A843"
                          : "transparent",
                      borderRadius: currentInningIdx === i ? 4 : 0,
                    }}
                  >
                    {runs}
                  </td>
                ))}
                <td
                  style={{
                    padding: "4px 6px",
                    textAlign: "center",
                    color: "#F5F5F5",
                    fontWeight: 700,
                  }}
                >
                  {homeTotal}
                </td>
                <td
                  style={{
                    padding: "4px 6px",
                    textAlign: "center",
                    color: "#888",
                  }}
                >
                  {score.homeHits}
                </td>
                <td
                  style={{
                    padding: "4px 6px",
                    textAlign: "center",
                    color: "#888",
                  }}
                >
                  {score.homeErrors}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* ── Baseball Diamond SVG ── */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: 16,
          }}
        >
          <svg
            viewBox="0 0 200 200"
            width={200}
            height={200}
            style={{ maxWidth: "100%" }}
          >
            {/* Infield grass */}
            <polygon
              points="100,30 170,100 100,170 30,100"
              fill="rgba(34,80,34,0.25)"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth={1}
            />
            {/* Basepaths */}
            <line x1={100} y1={170} x2={170} y2={100} stroke="rgba(255,255,255,0.15)" strokeWidth={1} />
            <line x1={170} y1={100} x2={100} y2={30} stroke="rgba(255,255,255,0.15)" strokeWidth={1} />
            <line x1={100} y1={30} x2={30} y2={100} stroke="rgba(255,255,255,0.15)" strokeWidth={1} />
            <line x1={30} y1={100} x2={100} y2={170} stroke="rgba(255,255,255,0.15)" strokeWidth={1} />

            {/* Home plate */}
            <polygon
              points="96,170 100,176 104,170 100,164"
              fill="#888"
            />

            {/* 1st base – clickable */}
            <rect
              x={162}
              y={92}
              width={16}
              height={16}
              rx={2}
              transform="rotate(45 170 100)"
              fill={runners[0] ? "#D4A843" : "rgba(255,255,255,0.12)"}
              stroke={runners[0] ? "#D4A843" : "rgba(255,255,255,0.2)"}
              strokeWidth={1}
              style={{ cursor: "pointer", filter: runners[0] ? "drop-shadow(0 0 6px rgba(212,168,67,0.5))" : "none" }}
              onClick={() => dispatch({ type: "TOGGLE_RUNNER", payload: 0 })}
            />

            {/* 2nd base – clickable */}
            <rect
              x={92}
              y={22}
              width={16}
              height={16}
              rx={2}
              transform="rotate(45 100 30)"
              fill={runners[1] ? "#D4A843" : "rgba(255,255,255,0.12)"}
              stroke={runners[1] ? "#D4A843" : "rgba(255,255,255,0.2)"}
              strokeWidth={1}
              style={{ cursor: "pointer", filter: runners[1] ? "drop-shadow(0 0 6px rgba(212,168,67,0.5))" : "none" }}
              onClick={() => dispatch({ type: "TOGGLE_RUNNER", payload: 1 })}
            />

            {/* 3rd base – clickable */}
            <rect
              x={22}
              y={92}
              width={16}
              height={16}
              rx={2}
              transform="rotate(45 30 100)"
              fill={runners[2] ? "#D4A843" : "rgba(255,255,255,0.12)"}
              stroke={runners[2] ? "#D4A843" : "rgba(255,255,255,0.2)"}
              strokeWidth={1}
              style={{ cursor: "pointer", filter: runners[2] ? "drop-shadow(0 0 6px rgba(212,168,67,0.5))" : "none" }}
              onClick={() => dispatch({ type: "TOGGLE_RUNNER", payload: 2 })}
            />

            {/* Position labels */}
            <text x={100} y={108} textAnchor="middle" fill="#666" fontSize={8} fontFamily="monospace">P</text>
            <text x={100} y={158} textAnchor="middle" fill="#666" fontSize={8} fontFamily="monospace">C</text>
            <text x={170} y={88} textAnchor="middle" fill="#666" fontSize={8} fontFamily="monospace">1B</text>
            <text x={135} y={55} textAnchor="middle" fill="#666" fontSize={8} fontFamily="monospace">2B</text>
            <text x={65} y={55} textAnchor="middle" fill="#666" fontSize={8} fontFamily="monospace">SS</text>
            <text x={30} y={88} textAnchor="middle" fill="#666" fontSize={8} fontFamily="monospace">3B</text>
            <text x={45} y={25} textAnchor="middle" fill="#666" fontSize={8} fontFamily="monospace">LF</text>
            <text x={100} y={12} textAnchor="middle" fill="#666" fontSize={8} fontFamily="monospace">CF</text>
            <text x={155} y={25} textAnchor="middle" fill="#666" fontSize={8} fontFamily="monospace">RF</text>
          </svg>
        </div>

        {/* ── Count Display ── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            marginBottom: 12,
          }}
        >
          {/* Balls */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "#888",
                fontFamily: "monospace",
              }}
            >
              B
            </span>
            {Array.from({ length: 4 }, (_, i) => (
              <div
                key={i}
                onClick={() => dispatch({ type: "ADVANCE_COUNT", payload: "ball" })}
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: i < balls ? "#4CAF50" : "rgba(255,255,255,0.1)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  cursor: "pointer",
                }}
              />
            ))}
          </div>

          {/* Strikes */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "#888",
                fontFamily: "monospace",
              }}
            >
              S
            </span>
            {Array.from({ length: 3 }, (_, i) => (
              <div
                key={i}
                onClick={() => dispatch({ type: "ADVANCE_COUNT", payload: "strike" })}
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: i < strikes ? "#FFC107" : "rgba(255,255,255,0.1)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  cursor: "pointer",
                }}
              />
            ))}
          </div>

          {/* Outs */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "#888",
                fontFamily: "monospace",
              }}
            >
              O
            </span>
            {Array.from({ length: 3 }, (_, i) => (
              <div
                key={i}
                onClick={() => dispatch({ type: "ADVANCE_COUNT", payload: "out" })}
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: i < outs ? "#FF5252" : "rgba(255,255,255,0.1)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  cursor: "pointer",
                }}
              />
            ))}
          </div>
        </div>

        {/* Inning label – clickable */}
        <div
          style={{
            textAlign: "center",
            marginBottom: 14,
          }}
        >
          <button
            onClick={() => dispatch({ type: "ADVANCE_INNING" })}
            style={{
              background: "none",
              border: "none",
              color: "#D4A843",
              fontSize: 13,
              fontWeight: 700,
              fontFamily: "monospace",
              letterSpacing: "0.05em",
              cursor: "pointer",
              padding: "4px 10px",
            }}
          >
            {inningHalf === "top" ? "\u25B2" : "\u25BC"} {formatOrdinal(inning)}
          </button>
        </div>

        {/* ── Matchup Bar ── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "rgba(255,255,255,0.03)",
            borderRadius: 6,
            padding: "8px 12px",
            gap: 8,
          }}
        >
          {/* Batter */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#666",
                marginBottom: 2,
              }}
            >
              At Bat
            </div>
            <div
              style={{
                fontSize: 13,
                color: "#F5F5F5",
                fontWeight: 600,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {currentBatter
                ? `#${currentBatter.jersey_number ?? ""} ${currentBatter.last_name}`
                : "---"}
            </div>
            {currentBatterStats?.batting_avg != null && (
              <div
                style={{
                  fontSize: 11,
                  color: "#888",
                  fontFamily: "monospace",
                }}
              >
                {currentBatterStats.batting_avg.toFixed(3)} AVG
              </div>
            )}
          </div>

          {/* VS */}
          <div
            style={{
              fontSize: 10,
              color: "#555",
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            VS
          </div>

          {/* Pitcher */}
          <div style={{ flex: 1, minWidth: 0, textAlign: "right" }}>
            <div
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#666",
                marginBottom: 2,
              }}
            >
              Pitching
            </div>
            <div
              style={{
                fontSize: 13,
                color: "#F5F5F5",
                fontWeight: 600,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {currentPitcher
                ? `#${currentPitcher.jersey_number ?? ""} ${currentPitcher.last_name}`
                : "---"}
            </div>
            {currentPitcherStats?.era != null && (
              <div
                style={{
                  fontSize: 11,
                  color: "#888",
                  fontFamily: "monospace",
                }}
              >
                {currentPitcherStats.era.toFixed(2)} ERA
              </div>
            )}
          </div>

          {/* Next Batter button */}
          <button
            onClick={() => dispatch({ type: "NEXT_BATTER" })}
            style={{
              flexShrink: 0,
              background: "rgba(212,168,67,0.12)",
              border: "1px solid rgba(212,168,67,0.3)",
              borderRadius: 6,
              color: "#D4A843",
              fontSize: 11,
              fontWeight: 600,
              padding: "6px 10px",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Next
            {/* Arrow right icon */}
            <svg
              width={10}
              height={10}
              viewBox="0 0 10 10"
              fill="none"
              style={{ marginLeft: 4, verticalAlign: "middle" }}
            >
              <path
                d="M3 1l4 4-4 4"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

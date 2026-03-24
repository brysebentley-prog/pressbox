"use client";

import { useGameState } from "@/lib/game-state";

function fmt(val: number | null | undefined, decimals: number = 3): string {
  if (val == null) return "---";
  return val.toFixed(decimals);
}

function fmtInt(val: number | null | undefined): string {
  if (val == null) return "---";
  return String(val);
}

export function StatsPanel() {
  const { state, currentBatter, currentBatterStats } = useGameState();
  const { currentPitcher, currentPitcherStats, selectedPlayerId } = state;

  // If a player is selected that isn't the current batter, find them
  let displayBatter = currentBatter;
  let displayBatterStats = currentBatterStats;

  if (selectedPlayerId && selectedPlayerId !== currentBatter?.id) {
    const allLineup = [...state.homeLineup, ...state.awayLineup];
    const entry = allLineup.find((l) => l.player.id === selectedPlayerId);
    if (entry) {
      displayBatter = entry.player;
      displayBatterStats = entry.stats;
    }
  }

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
        Stats
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 14px 14px" }}>
        {/* ── AT BAT section ── */}
        <div style={{ marginBottom: 20 }}>
          <div
            style={{
              fontSize: 10,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "#D4A843",
              fontWeight: 600,
              marginBottom: 8,
            }}
          >
            At Bat
          </div>

          {displayBatter ? (
            <>
              <div style={{ marginBottom: 10 }}>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#F5F5F5",
                  }}
                >
                  {displayBatter.first_name} {displayBatter.last_name}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "#888",
                    fontFamily: "monospace",
                  }}
                >
                  #{displayBatter.jersey_number ?? "?"} {displayBatter.position}
                  {displayBatter.bats ? ` \u00B7 Bats ${displayBatter.bats}` : ""}
                  {displayBatter.year ? ` \u00B7 ${displayBatter.year}` : ""}
                </div>
              </div>

              {/* Big stat line */}
              {displayBatterStats && (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 16,
                    marginBottom: 12,
                  }}
                >
                  <StatBlock
                    label="AVG"
                    value={fmt(displayBatterStats.batting_avg)}
                  />
                  <StatBlock
                    label="OBP"
                    value={fmt(displayBatterStats.on_base_pct)}
                  />
                  <StatBlock
                    label="SLG"
                    value={fmt(displayBatterStats.slugging_pct)}
                  />
                </div>
              )}

              {/* Secondary stats */}
              {displayBatterStats && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 8,
                  }}
                >
                  <MiniStat label="HR" value={fmtInt(displayBatterStats.home_runs)} />
                  <MiniStat label="RBI" value={fmtInt(displayBatterStats.rbi)} />
                  <MiniStat label="H" value={fmtInt(displayBatterStats.hits)} />
                  <MiniStat label="R" value={fmtInt(displayBatterStats.runs)} />
                  <MiniStat label="SB" value={fmtInt(displayBatterStats.stolen_bases)} />
                  <MiniStat label="BB" value={fmtInt(displayBatterStats.walks)} />
                  <MiniStat label="K" value={fmtInt(displayBatterStats.strikeouts)} />
                  <MiniStat label="AB" value={fmtInt(displayBatterStats.at_bats)} />
                </div>
              )}
            </>
          ) : (
            <div style={{ color: "#555", fontSize: 13 }}>
              No batter selected
            </div>
          )}
        </div>

        {/* Divider */}
        <div
          style={{
            height: 1,
            background: "rgba(255,255,255,0.06)",
            marginBottom: 16,
          }}
        />

        {/* ── PITCHING section ── */}
        <div>
          <div
            style={{
              fontSize: 10,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "#FF6B6B",
              fontWeight: 600,
              marginBottom: 8,
            }}
          >
            Pitching
          </div>

          {currentPitcher ? (
            <>
              <div style={{ marginBottom: 10 }}>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#F5F5F5",
                  }}
                >
                  {currentPitcher.first_name} {currentPitcher.last_name}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "#888",
                    fontFamily: "monospace",
                  }}
                >
                  #{currentPitcher.jersey_number ?? "?"}{" "}
                  {currentPitcher.throws ? `${currentPitcher.throws}HP` : ""}
                  {currentPitcher.year ? ` \u00B7 ${currentPitcher.year}` : ""}
                </div>
              </div>

              {currentPitcherStats && (
                <>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 16,
                      marginBottom: 12,
                    }}
                  >
                    <StatBlock
                      label="ERA"
                      value={fmt(currentPitcherStats.era, 2)}
                    />
                    <StatBlock
                      label="W-L"
                      value={`${fmtInt(currentPitcherStats.wins)}-${fmtInt(currentPitcherStats.losses)}`}
                    />
                    <StatBlock
                      label="WHIP"
                      value={fmt(currentPitcherStats.whip, 2)}
                    />
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, 1fr)",
                      gap: 8,
                    }}
                  >
                    <MiniStat label="IP" value={fmt(currentPitcherStats.innings_pitched, 1)} />
                    <MiniStat label="K" value={fmtInt(currentPitcherStats.strikeouts_pitched)} />
                    <MiniStat label="BB" value={fmtInt(currentPitcherStats.walks_allowed)} />
                    <MiniStat label="SV" value={fmtInt(currentPitcherStats.saves)} />
                    <MiniStat label="APP" value={fmtInt(currentPitcherStats.appearances)} />
                    <MiniStat label="GS" value={fmtInt(currentPitcherStats.starts)} />
                  </div>
                </>
              )}
            </>
          ) : (
            <div style={{ color: "#555", fontSize: 13 }}>
              No pitcher set
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div
        style={{
          fontSize: 22,
          fontWeight: 700,
          color: "#F5F5F5",
          fontFamily: "monospace",
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: 10,
          color: "#666",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          marginTop: 2,
        }}
      >
        {label}
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.03)",
        borderRadius: 4,
        padding: "6px 8px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontSize: 14,
          fontWeight: 600,
          color: "#CCC",
          fontFamily: "monospace",
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: 9,
          color: "#666",
          textTransform: "uppercase",
          letterSpacing: "0.05em",
        }}
      >
        {label}
      </div>
    </div>
  );
}

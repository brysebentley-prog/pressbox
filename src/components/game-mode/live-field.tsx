"use client";

import { useGameModeStore } from "@/stores/game-mode-store";
import { PanelWrapper } from "./panel-wrapper";

function Linescore() {
  const {
    homeTeam,
    awayTeam,
    inningScores,
    homeScore,
    awayScore,
    homeHits,
    awayHits,
    homeErrors,
    awayErrors,
    inning,
    isTopInning,
  } = useGameModeStore();

  const maxInnings = Math.max(9, inning);
  const innings = Array.from({ length: maxInnings }, (_, i) => i);

  return (
    <div className="px-3 pb-2">
      <table className="w-full text-xs">
        <thead>
          <tr className="text-[#666]">
            <th className="text-left w-16 py-1 font-normal">Team</th>
            {innings.map((i) => (
              <th
                key={i}
                className={`w-6 text-center font-mono font-normal py-1 ${
                  i + 1 === inning
                    ? "bg-accent/10 text-accent rounded"
                    : ""
                }`}
              >
                {i + 1}
              </th>
            ))}
            <th className="w-6 text-center font-mono font-normal pl-2">R</th>
            <th className="w-6 text-center font-mono font-normal">H</th>
            <th className="w-6 text-center font-mono font-normal">E</th>
          </tr>
        </thead>
        <tbody>
          {/* Away team */}
          <tr>
            <td className="py-1 font-semibold text-sm" style={{ color: awayTeam?.primary_color || "#CCC" }}>
              {awayTeam?.abbreviation || "AWAY"}
            </td>
            {innings.map((i) => (
              <td
                key={i}
                className={`text-center font-mono py-1 ${
                  i + 1 === inning && isTopInning
                    ? "bg-accent/10 text-accent font-semibold"
                    : i + 1 === inning
                    ? "bg-accent/5"
                    : ""
                } ${
                  inningScores.away[i] !== null
                    ? "text-[#CCC]"
                    : "text-[#444]"
                }`}
              >
                {inningScores.away[i] !== null
                  ? inningScores.away[i]
                  : "–"}
              </td>
            ))}
            <td className="text-center font-mono font-bold text-sm pl-2">{awayScore}</td>
            <td className="text-center font-mono text-[#CCC]">{awayHits}</td>
            <td className="text-center font-mono text-[#CCC]">{awayErrors}</td>
          </tr>
          {/* Home team */}
          <tr>
            <td className="py-1 font-semibold text-sm" style={{ color: homeTeam?.primary_color || "#CCC" }}>
              {homeTeam?.abbreviation || "HOME"}
            </td>
            {innings.map((i) => (
              <td
                key={i}
                className={`text-center font-mono py-1 ${
                  i + 1 === inning && !isTopInning
                    ? "bg-accent/10 text-accent font-semibold"
                    : i + 1 === inning
                    ? "bg-accent/5"
                    : ""
                } ${
                  inningScores.home[i] !== null
                    ? "text-[#CCC]"
                    : "text-[#444]"
                }`}
              >
                {inningScores.home[i] !== null
                  ? inningScores.home[i]
                  : "–"}
              </td>
            ))}
            <td className="text-center font-mono font-bold text-sm pl-2">{homeScore}</td>
            <td className="text-center font-mono text-[#CCC]">{homeHits}</td>
            <td className="text-center font-mono text-[#CCC]">{homeErrors}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function BaseballDiamond() {
  const { runners, toggleRunner, players, homeLineup, awayLineup, isTopInning, homePitcherId, awayPitcherId } =
    useGameModeStore();

  // Defensive team lineup (home fields when away bats in top, away fields when home bats in bottom)
  const fieldingLineup = isTopInning ? homeLineup : awayLineup;
  const pitcherId = isTopInning ? homePitcherId : awayPitcherId;

  const getFielderName = (pos: string): string => {
    const entry = fieldingLineup.find((e) => e.position === pos);
    if (entry) {
      const player = players[entry.playerId];
      return player ? player.last_name : pos;
    }
    return pos;
  };

  const getPitcherName = (): string => {
    if (pitcherId && players[pitcherId]) return players[pitcherId].last_name;
    return "P";
  };

  const getCatcherName = (): string => {
    const entry = fieldingLineup.find((e) => e.position === "C");
    if (entry && players[entry.playerId]) return players[entry.playerId].last_name;
    return "C";
  };

  return (
    <div className="relative w-full" style={{ paddingBottom: "75%" }}>
      <svg
        viewBox="0 0 400 300"
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outfield grass */}
        <ellipse cx="200" cy="240" rx="180" ry="140" fill="#1a3a1a" opacity="0.3" />

        {/* Infield diamond */}
        <polygon
          points="200,80 290,170 200,260 110,170"
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="1"
        />

        {/* Infield dirt */}
        <polygon
          points="200,80 290,170 200,260 110,170"
          fill="#2a1f10"
          opacity="0.3"
        />

        {/* Base paths */}
        <line x1="200" y1="80" x2="290" y2="170" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
        <line x1="290" y1="170" x2="200" y2="260" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
        <line x1="200" y1="260" x2="110" y2="170" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
        <line x1="110" y1="170" x2="200" y2="80" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />

        {/* Pitcher's mound */}
        <circle cx="200" cy="175" r="6" fill="#2a1f10" opacity="0.5" />

        {/* Home plate */}
        <polygon points="200,262 195,257 200,252 205,257" fill="white" opacity="0.6" />

        {/* Bases */}
        {/* First base */}
        <g
          onClick={() => toggleRunner("first")}
          className="cursor-pointer"
        >
          <rect
            x="283"
            y="163"
            width="14"
            height="14"
            transform="rotate(45 290 170)"
            fill={runners.first ? "#D4A843" : "#444"}
            opacity={runners.first ? 1 : 0.5}
            className={runners.first ? "game-mode-base-glow" : ""}
          />
          {runners.first && (
            <circle cx="290" cy="170" r="18" fill="none" stroke="#D4A843" strokeWidth="1" opacity="0.4" className="game-mode-pulse" />
          )}
        </g>

        {/* Second base */}
        <g
          onClick={() => toggleRunner("second")}
          className="cursor-pointer"
        >
          <rect
            x="193"
            y="73"
            width="14"
            height="14"
            transform="rotate(45 200 80)"
            fill={runners.second ? "#D4A843" : "#444"}
            opacity={runners.second ? 1 : 0.5}
            className={runners.second ? "game-mode-base-glow" : ""}
          />
          {runners.second && (
            <circle cx="200" cy="80" r="18" fill="none" stroke="#D4A843" strokeWidth="1" opacity="0.4" className="game-mode-pulse" />
          )}
        </g>

        {/* Third base */}
        <g
          onClick={() => toggleRunner("third")}
          className="cursor-pointer"
        >
          <rect
            x="103"
            y="163"
            width="14"
            height="14"
            transform="rotate(45 110 170)"
            fill={runners.third ? "#D4A843" : "#444"}
            opacity={runners.third ? 1 : 0.5}
            className={runners.third ? "game-mode-base-glow" : ""}
          />
          {runners.third && (
            <circle cx="110" cy="170" r="18" fill="none" stroke="#D4A843" strokeWidth="1" opacity="0.4" className="game-mode-pulse" />
          )}
        </g>

        {/* Position labels */}
        {/* Pitcher */}
        <text x="200" y="172" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8" fontFamily="Inter, sans-serif">
          {getPitcherName()}
        </text>

        {/* Catcher */}
        <text x="200" y="285" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8" fontFamily="Inter, sans-serif">
          {getCatcherName()}
        </text>

        {/* 1B */}
        <text x="310" y="185" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8" fontFamily="Inter, sans-serif">
          {getFielderName("1B")}
        </text>

        {/* 2B */}
        <text x="255" y="120" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8" fontFamily="Inter, sans-serif">
          {getFielderName("2B")}
        </text>

        {/* SS */}
        <text x="145" y="120" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8" fontFamily="Inter, sans-serif">
          {getFielderName("SS")}
        </text>

        {/* 3B */}
        <text x="90" y="185" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8" fontFamily="Inter, sans-serif">
          {getFielderName("3B")}
        </text>

        {/* LF */}
        <text x="70" y="100" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="8" fontFamily="Inter, sans-serif">
          {getFielderName("LF")}
        </text>

        {/* CF */}
        <text x="200" y="40" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="8" fontFamily="Inter, sans-serif">
          {getFielderName("CF")}
        </text>

        {/* RF */}
        <text x="330" y="100" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="8" fontFamily="Inter, sans-serif">
          {getFielderName("RF")}
        </text>
      </svg>
    </div>
  );
}

function CountDisplay() {
  const { balls, strikes, outs, inning, isTopInning, advanceBalls, advanceStrikes, advanceOuts, advanceInning } =
    useGameModeStore();

  const renderCircles = (
    count: number,
    max: number,
    activeColor: string,
    onClick: () => void
  ) => (
    <div className="flex gap-1 cursor-pointer" onClick={onClick}>
      {Array.from({ length: max }, (_, i) => (
        <div
          key={i}
          className="w-4 h-4 rounded-full transition-colors"
          style={{
            backgroundColor: i < count ? activeColor : "#333",
          }}
        />
      ))}
    </div>
  );

  return (
    <div className="flex items-center gap-5 px-3 py-2">
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-[#666] font-mono w-3">B</span>
        {renderCircles(balls, 4, "#4ADE80", advanceBalls)}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-[#666] font-mono w-3">S</span>
        {renderCircles(strikes, 3, "#EAB308", advanceStrikes)}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-[#666] font-mono w-3">O</span>
        {renderCircles(outs, 3, "#EF4444", advanceOuts)}
      </div>
      <button
        onClick={advanceInning}
        className="text-accent text-xs font-semibold hover:text-accent-hover transition-colors ml-auto cursor-pointer"
      >
        {isTopInning ? "TOP" : "BOT"} {inning}
        {inning === 1 ? "ST" : inning === 2 ? "ND" : inning === 3 ? "RD" : "TH"}
      </button>
    </div>
  );
}

function MatchupBar() {
  const {
    selectedPlayerId,
    players,
    stats,
    isTopInning,
    homePitcherId,
    awayPitcherId,
    advanceBatter,
    homeLineup,
    awayLineup,
    currentBatterIndex,
  } = useGameModeStore();

  const battingLineup = isTopInning ? awayLineup : homeLineup;
  const pitcherId = isTopInning ? homePitcherId : awayPitcherId;

  const batterId = selectedPlayerId || battingLineup[currentBatterIndex]?.playerId;
  const batter = batterId ? players[batterId] : null;
  const pitcher = pitcherId ? players[pitcherId] : null;

  const batterStats = batterId ? stats[batterId]?.find((s) => s.stat_type === "batting") : null;
  const pitcherStats = pitcherId ? stats[pitcherId]?.find((s) => s.stat_type === "pitching") : null;

  const formatAvg = (n: number | null) => (n !== null ? n.toFixed(3).replace(/^0/, "") : "---");
  const formatEra = (n: number | null) => (n !== null ? n.toFixed(2) : "-.--");

  return (
    <div className="flex items-center justify-between px-3 py-2 border-t border-white/[0.06] text-xs">
      <div className="text-[#CCC] truncate">
        <span className="text-[#666]">AB: </span>
        {batter ? (
          <>
            <span className="text-text-muted">#{batter.jersey_number}</span>{" "}
            <span className="font-medium text-[#CCC]">{batter.last_name}</span>{" "}
            <span className="text-text-muted">{batter.position}</span>{" "}
            <span className="text-accent">({formatAvg(batterStats?.batting_avg ?? null)})</span>
          </>
        ) : (
          <span className="text-text-muted">—</span>
        )}
        <span className="text-[#444] mx-2">|</span>
        <span className="text-[#666]">P: </span>
        {pitcher ? (
          <>
            <span className="text-text-muted">#{pitcher.jersey_number}</span>{" "}
            <span className="font-medium text-[#CCC]">{pitcher.last_name}</span>{" "}
            <span className="text-text-muted">{pitcher.throws === "R" ? "RHP" : "LHP"}</span>{" "}
            <span className="text-accent">({formatEra(pitcherStats?.era ?? null)} ERA)</span>
          </>
        ) : (
          <span className="text-text-muted">—</span>
        )}
      </div>
      <button
        onClick={advanceBatter}
        className="px-2.5 py-1 bg-elevated hover:bg-border text-[#CCC] rounded text-xs transition-colors shrink-0 ml-2 cursor-pointer"
      >
        Next Batter →
      </button>
    </div>
  );
}

export function LiveField({ editMode }: { editMode?: boolean }) {
  return (
    <PanelWrapper title="Live Field" editMode={editMode}>
      <Linescore />
      <BaseballDiamond />
      <CountDisplay />
      <MatchupBar />
    </PanelWrapper>
  );
}

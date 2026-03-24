"use client";

import { useGameState } from "@/lib/game-state";

export function QuickNotesPanel() {
  const { state, dispatch } = useGameState();
  const { quickNotes, pinnedNotes } = state;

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
        Quick Notes
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 14px 14px", display: "flex", flexDirection: "column", gap: 12 }}>
        {/* Textarea */}
        <textarea
          value={quickNotes}
          onChange={(e) =>
            dispatch({ type: "SET_QUICK_NOTES", payload: e.target.value })
          }
          placeholder="Type notes here... auto-saves as you type."
          style={{
            width: "100%",
            minHeight: 120,
            resize: "vertical",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 6,
            padding: "10px 12px",
            color: "#CCC",
            fontSize: 13,
            lineHeight: 1.5,
            fontFamily: "inherit",
            outline: "none",
          }}
        />

        {/* Pin current note button */}
        <button
          onClick={() => {
            const text = quickNotes.trim();
            if (text) {
              dispatch({ type: "PIN_NOTE", payload: text });
              dispatch({ type: "SET_QUICK_NOTES", payload: "" });
            }
          }}
          disabled={!quickNotes.trim()}
          style={{
            alignSelf: "flex-start",
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: "6px 12px",
            background: quickNotes.trim()
              ? "rgba(212,168,67,0.1)"
              : "rgba(255,255,255,0.03)",
            border: `1px solid ${quickNotes.trim() ? "rgba(212,168,67,0.3)" : "rgba(255,255,255,0.06)"}`,
            borderRadius: 5,
            color: quickNotes.trim() ? "#D4A843" : "#555",
            fontSize: 11,
            fontWeight: 600,
            cursor: quickNotes.trim() ? "pointer" : "default",
          }}
        >
          {/* Pin icon */}
          <svg width={11} height={11} viewBox="0 0 11 11" fill="none">
            <path
              d="M7 1L10 4M4.5 6.5L1 10M3 5L6 2l2.5 2.5L6 8z"
              stroke="currentColor"
              strokeWidth={1}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Pin Note
        </button>

        {/* Pinned notes */}
        {pinnedNotes.length > 0 && (
          <div>
            <div
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#666",
                fontWeight: 600,
                marginBottom: 6,
              }}
            >
              Pinned
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              {pinnedNotes.map((note, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 8,
                    padding: "6px 8px",
                    borderRadius: 6,
                    background: "rgba(212,168,67,0.04)",
                    borderLeft: "2px solid rgba(212,168,67,0.3)",
                  }}
                >
                  {/* Pin icon */}
                  <svg
                    width={10}
                    height={10}
                    viewBox="0 0 11 11"
                    fill="none"
                    style={{ flexShrink: 0, marginTop: 3 }}
                  >
                    <path
                      d="M7 1L10 4M4.5 6.5L1 10M3 5L6 2l2.5 2.5L6 8z"
                      stroke="#D4A843"
                      strokeWidth={1}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <span
                    style={{
                      color: "#CCC",
                      fontSize: 13,
                      lineHeight: 1.4,
                      flex: 1,
                    }}
                  >
                    {note}
                  </span>

                  {/* Unpin button */}
                  <button
                    onClick={() =>
                      dispatch({ type: "UNPIN_NOTE", payload: idx })
                    }
                    style={{
                      flexShrink: 0,
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: 4,
                      width: 22,
                      height: 22,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      padding: 0,
                    }}
                    title="Unpin"
                  >
                    {/* X icon */}
                    <svg
                      width={10}
                      height={10}
                      viewBox="0 0 10 10"
                      fill="none"
                    >
                      <path
                        d="M2 2l6 6M8 2l-6 6"
                        stroke="#888"
                        strokeWidth={1.2}
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

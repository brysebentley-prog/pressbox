"use client";

import { useState } from "react";

interface PanelWrapperProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  editMode?: boolean;
  onMinimize?: () => void;
  onRemove?: () => void;
}

export function PanelWrapper({
  title,
  children,
  className = "",
  editMode = false,
  onMinimize,
  onRemove,
}: PanelWrapperProps) {
  const [minimized, setMinimized] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div
      className={`flex flex-col bg-[#111111] border border-white/[0.06] rounded-lg overflow-hidden ${
        editMode ? "border-dashed border-white/20" : ""
      } ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 shrink-0">
        <div className="flex items-center gap-2">
          {editMode && (
            <span className="cursor-grab text-text-muted/40 hover:text-text-muted">
              ⠿
            </span>
          )}
          <span className="text-[11px] uppercase tracking-[0.1em] text-[#666] font-medium select-none">
            {title}
          </span>
        </div>
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="text-[#666] hover:text-text-muted p-0.5 rounded transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <circle cx="8" cy="3" r="1.5" />
              <circle cx="8" cy="8" r="1.5" />
              <circle cx="8" cy="13" r="1.5" />
            </svg>
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-6 z-50 bg-elevated border border-border rounded-md py-1 min-w-[120px] shadow-lg">
              <button
                onClick={() => {
                  setMinimized(!minimized);
                  setMenuOpen(false);
                  onMinimize?.();
                }}
                className="w-full px-3 py-1 text-xs text-left text-text-muted hover:text-text hover:bg-surface transition-colors"
              >
                {minimized ? "Expand" : "Minimize"}
              </button>
              {onRemove && (
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onRemove();
                  }}
                  className="w-full px-3 py-1 text-xs text-left text-red hover:bg-surface transition-colors"
                >
                  Remove
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      {!minimized && (
        <div className="flex-1 overflow-y-auto min-h-0">{children}</div>
      )}
    </div>
  );
}

"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import type { Team } from "@/types/database";

interface TeamSelectorProps {
  teams: Team[];
  selectedTeamId: string | null;
  onSelect: (teamId: string) => void;
}

export function TeamSelector({ teams, selectedTeamId, onSelect }: TeamSelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = teams.find((t) => t.id === selectedTeamId);

  // Group teams by conference and filter by search
  const groupedTeams = useMemo(() => {
    const filtered = search
      ? teams.filter(
          (t) =>
            `${t.name} ${t.mascot}`.toLowerCase().includes(search.toLowerCase()) ||
            t.conference.toLowerCase().includes(search.toLowerCase())
        )
      : teams;

    const groups: Record<string, Team[]> = {};
    for (const team of filtered) {
      if (!groups[team.conference]) groups[team.conference] = [];
      groups[team.conference].push(team);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [teams, search]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (open && searchRef.current) searchRef.current.focus();
  }, [open]);

  return (
    <div ref={ref} className="relative w-72">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          setSearch("");
        }}
        className={`w-full flex items-center justify-between rounded-md bg-[#111] border px-3.5 py-2.5 text-[13px] text-left transition-all duration-200 cursor-pointer ${
          open
            ? "border-accent/40"
            : "border-white/[0.06] hover:border-white/[0.1]"
        }`}
      >
        <span className={selected ? "text-[#eee]" : "text-[#444]"}>
          {selected ? (
            <span className="flex items-center gap-2">
              {selected.primary_color && (
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: selected.primary_color }}
                />
              )}
              <span>
                {selected.name} <span className="text-[#666]">{selected.mascot}</span>
              </span>
            </span>
          ) : (
            "Select a team..."
          )}
        </span>
        <svg
          className={`w-3.5 h-3.5 text-[#555] transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 w-full mt-1 bg-[#141414] border border-white/[0.08] rounded-lg shadow-xl shadow-black/40 overflow-hidden">
          {/* Search */}
          <div className="p-2 border-b border-white/[0.05]">
            <div className="flex items-center gap-2 px-2">
              <svg className="w-3.5 h-3.5 text-[#444] shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="7" cy="7" r="4.5" />
                <path d="M10.5 10.5L14 14" />
              </svg>
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search teams or conferences..."
                className="w-full py-1 text-[12px] text-[#eee] bg-transparent placeholder:text-[#444] outline-none"
              />
            </div>
          </div>

          {/* Grouped options */}
          <div className="max-h-[340px] overflow-y-auto py-1">
            {groupedTeams.length > 0 ? (
              groupedTeams.map(([conference, confTeams]) => (
                <div key={conference}>
                  <div className="px-3 pt-3 pb-1">
                    <span className="text-[10px] uppercase tracking-widest text-[#555] font-medium">
                      {conference}
                    </span>
                  </div>
                  {confTeams.map((team) => (
                    <button
                      key={team.id}
                      type="button"
                      onClick={() => {
                        onSelect(team.id);
                        setOpen(false);
                        setSearch("");
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-left transition-colors duration-150 cursor-pointer ${
                        team.id === selectedTeamId
                          ? "text-accent bg-accent/[0.06]"
                          : "text-[#ccc] hover:bg-white/[0.04]"
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: team.primary_color || "#555" }}
                      />
                      <span className="flex-1 truncate">
                        {team.name}{" "}
                        <span className="text-[#666]">{team.mascot}</span>
                      </span>
                      {team.id === selectedTeamId && (
                        <svg
                          className="w-3 h-3 text-accent shrink-0"
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M3 8l4 4 6-7" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              ))
            ) : (
              <div className="px-3 py-4 text-[12px] text-[#555] text-center">
                No teams found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

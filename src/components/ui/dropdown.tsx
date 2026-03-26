"use client";

import { useState, useRef, useEffect } from "react";

export interface DropdownOption {
  value: string;
  label: string;
  detail?: string;
  color?: string;
}

interface DropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  searchable?: boolean;
}

export function Dropdown({
  options,
  value,
  onChange,
  placeholder = "Select...",
  disabled = false,
  searchable = false,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = options.find((o) => o.value === value);

  const filtered = search
    ? options.filter((o) =>
        o.label.toLowerCase().includes(search.toLowerCase())
      )
    : options;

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
    if (open && searchable && searchRef.current) {
      searchRef.current.focus();
    }
  }, [open, searchable]);

  return (
    <div ref={ref} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => {
          if (!disabled) {
            setOpen(!open);
            setSearch("");
          }
        }}
        disabled={disabled}
        className={`w-full flex items-center justify-between rounded-md bg-[#111] border px-3.5 py-2.5 text-[13px] text-left transition-all duration-200 cursor-pointer ${
          open
            ? "border-accent/40"
            : "border-white/[0.06] hover:border-white/[0.1]"
        } ${
          disabled
            ? "opacity-30 cursor-not-allowed"
            : ""
        }`}
      >
        <span className={selected ? "text-[#eee]" : "text-[#444]"}>
          {selected ? (
            <span className="flex items-center gap-2">
              {selected.color && (
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: selected.color }}
                />
              )}
              {selected.label}
            </span>
          ) : (
            placeholder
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

      {/* Menu */}
      {open && (
        <div className="absolute z-50 w-full mt-1 bg-[#141414] border border-white/[0.08] rounded-lg shadow-xl shadow-black/40 overflow-hidden">
          {/* Search */}
          {searchable && (
            <div className="p-1.5 border-b border-white/[0.05]">
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="w-full px-2.5 py-1.5 text-[12px] text-[#eee] bg-transparent placeholder:text-[#444] outline-none"
              />
            </div>
          )}

          {/* Options */}
          <div className="max-h-[240px] overflow-y-auto py-1">
            {filtered.length > 0 ? (
              filtered.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                    setSearch("");
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-left transition-colors duration-150 cursor-pointer ${
                    option.value === value
                      ? "text-accent bg-accent/[0.06]"
                      : "text-[#ccc] hover:bg-white/[0.04]"
                  }`}
                >
                  {option.color && (
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: option.color }}
                    />
                  )}
                  <span className="flex-1 truncate">{option.label}</span>
                  {option.detail && (
                    <span className="text-[10px] text-[#555] shrink-0">
                      {option.detail}
                    </span>
                  )}
                  {option.value === value && (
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
              ))
            ) : (
              <div className="px-3 py-4 text-[12px] text-[#555] text-center">
                No results
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

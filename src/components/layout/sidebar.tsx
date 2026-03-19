"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/roster", label: "Roster", icon: UsersIcon },
  { href: "/dashboard", label: "Dashboard", icon: LayoutIcon, disabled: true },
  { href: "/prep", label: "Prep Reports", icon: FileTextIcon, disabled: true },
  { href: "/game", label: "Game Mode", icon: RadioIcon, disabled: true },
  { href: "/tips", label: "Tips", icon: LightbulbIcon, disabled: true },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-[220px] flex-col border-r border-border bg-surface">
      {/* Wordmark */}
      <div className="flex items-center gap-2 px-4 py-4">
        <span className="text-accent font-bold text-lg tracking-tight">PressBox</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-2 space-y-0.5">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.disabled ? "#" : item.href}
              className={`flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                item.disabled
                  ? "text-text-muted/40 cursor-not-allowed"
                  : isActive
                  ? "bg-elevated text-text"
                  : "text-text-muted hover:text-text hover:bg-elevated"
              }`}
              onClick={item.disabled ? (e) => e.preventDefault() : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
              {item.disabled && (
                <span className="ml-auto text-[10px] text-text-muted/40">Soon</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User area */}
      <div className="border-t border-border px-3 py-3">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-elevated flex items-center justify-center text-xs text-text-muted">
            A
          </div>
          <span className="text-sm text-text-muted">Announcer</span>
        </div>
      </div>
    </aside>
  );
}

// Inline SVG icons (minimal, Linear-style)
function UsersIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 14v-1a3.5 3.5 0 0 1 7 0v1" />
      <path d="M10.5 5.5a2 2 0 1 1 0 4M14.5 14v-1a3 3 0 0 0-2-2.83" />
    </svg>
  );
}

function LayoutIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1.5" y="2.5" width="13" height="11" rx="1.5" />
      <path d="M1.5 6h13M6 6v7.5" />
    </svg>
  );
}

function FileTextIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 1.5H4a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 4 14.5h8a1.5 1.5 0 0 0 1.5-1.5V5.5L9.5 1.5Z" />
      <path d="M5.5 8h5M5.5 10.5h5M9.5 1.5V5.5h4" />
    </svg>
  );
}

function RadioIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="8" r="2" />
      <path d="M5 5a4.24 4.24 0 0 0 0 6M11 5a4.24 4.24 0 0 1 0 6M3 3a7.07 7.07 0 0 0 0 10M13 3a7.07 7.07 0 0 1 0 10" />
    </svg>
  );
}

function LightbulbIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 12.5h4M6.5 14h3M8 1.5a4.5 4.5 0 0 0-2.5 8.2V11.5h5V9.7A4.5 4.5 0 0 0 8 1.5Z" />
    </svg>
  );
}

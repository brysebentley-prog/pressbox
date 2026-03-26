"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Team } from "@/types/database";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: DashboardIcon },
  { href: "/roster", label: "Roster", icon: RosterIcon },
  { href: "/prep", label: "Prep Reports", icon: PrepIcon },
  { href: "/game-mode", label: "Game Mode", icon: GameModeIcon, live: true },
  { href: "/notes", label: "Notes", icon: NotesIcon },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [team, setTeam] = useState<Team | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      setUserEmail(user.email ?? null);

      const { data: profile } = await supabase
        .from("announcer_profiles")
        .select("favorite_teams")
        .eq("user_id", user.id)
        .maybeSingle();

      const favTeams = (profile as { favorite_teams?: string[] } | null)?.favorite_teams;
      if (favTeams?.[0]) {
        const { data: teamData } = await supabase
          .from("teams")
          .select("*")
          .eq("id", favTeams[0])
          .single();
        if (teamData) setTeam(teamData as Team);
      }
    });
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const userName = userEmail ? userEmail.split("@")[0] : "Announcer";

  return (
    <aside className="flex h-full w-[200px] flex-col bg-[#0D0D0D] border-r border-white/[0.05]">
      {/* Wordmark */}
      <div className="px-5 pt-5 pb-2">
        <Link
          href="/dashboard"
          className="text-accent font-semibold text-[15px] tracking-tight hover:text-accent-hover transition-colors duration-200"
        >
          PressBox
        </Link>
        {team && (
          <div className="flex items-center gap-2 mt-2">
            {team.logo_url && (
              <img
                src={team.logo_url}
                alt={team.name}
                className="w-5 h-5 object-contain"
              />
            )}
            <span className="text-[11px] text-[#888] truncate">
              {team.name}
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 rounded-md px-2.5 py-[7px] text-[13px] transition-all duration-200 ${
                isActive
                  ? "text-[#eee] bg-white/[0.04] border-l-[2px] border-accent -ml-[2px] pl-[calc(0.625rem+2px)]"
                  : "text-[#888] hover:text-[#ccc] hover:bg-white/[0.02]"
              }`}
            >
              <Icon className="w-[15px] h-[15px] shrink-0 opacity-60" />
              {item.label}
              {"live" in item && item.live && isActive && (
                <span className="ml-auto">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red" />
                  </span>
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User area */}
      <div className="px-4 py-4 border-t border-white/[0.05]">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <div className="text-[12px] text-[#999] truncate">{userName}</div>
          </div>
          <button
            onClick={handleLogout}
            className="text-[#444] hover:text-[#888] transition-colors duration-200 cursor-pointer p-1"
            title="Log out"
          >
            <LogoutIcon className="w-[14px] h-[14px]" />
          </button>
        </div>
      </div>
    </aside>
  );
}

function DashboardIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="5" height="5" rx="1" />
      <rect x="9" y="2" width="5" height="5" rx="1" />
      <rect x="2" y="9" width="5" height="5" rx="1" />
      <rect x="9" y="9" width="5" height="5" rx="1" />
    </svg>
  );
}

function RosterIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 14v-1a3.5 3.5 0 0 1 7 0v1" />
      <path d="M10.5 5.5a2 2 0 1 1 0 4M14.5 14v-1a3 3 0 0 0-2-2.83" />
    </svg>
  );
}

function PrepIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 1.5H4a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 4 14.5h8a1.5 1.5 0 0 0 1.5-1.5V5.5L9.5 1.5Z" />
      <path d="M5.5 8h5M5.5 10.5h5M9.5 1.5V5.5h4" />
    </svg>
  );
}

function GameModeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="8" r="2" />
      <path d="M5 5a4.24 4.24 0 0 0 0 6M11 5a4.24 4.24 0 0 1 0 6M3 3a7.07 7.07 0 0 0 0 10M13 3a7.07 7.07 0 0 1 0 10" />
    </svg>
  );
}

function NotesIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h12M2 6.5h8M2 10h10M2 13.5h6" />
    </svg>
  );
}

function SettingsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="8" r="2" />
      <path d="M8 1.5v2M8 12.5v2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M1.5 8h2M12.5 8h2M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41" />
    </svg>
  );
}

function LogoutIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 14H3.5A1.5 1.5 0 0 1 2 12.5v-9A1.5 1.5 0 0 1 3.5 2H6" />
      <path d="M10.5 11.5 14 8l-3.5-3.5M6 8h8" />
    </svg>
  );
}

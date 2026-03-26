"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Team } from "@/types/database";

export default function OnboardingPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("teams").select("*").order("name");
      if (data) setTeams(data as Team[]);
      setLoading(false);
    }
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedTeam = teams.find((t) => t.id === selectedTeamId);

  // Group and filter teams by conference
  const groupedTeams = useMemo(() => {
    const filtered = search
      ? teams.filter(
          (t) =>
            `${t.name} ${t.mascot}`.toLowerCase().includes(search.toLowerCase()) ||
            t.conference.toLowerCase().includes(search.toLowerCase()) ||
            t.city?.toLowerCase().includes(search.toLowerCase()) ||
            t.state?.toLowerCase().includes(search.toLowerCase())
        )
      : teams;

    const groups: Record<string, Team[]> = {};
    for (const team of filtered) {
      if (!groups[team.conference]) groups[team.conference] = [];
      groups[team.conference].push(team);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [teams, search]);

  async function handleContinue() {
    if (!selectedTeamId) return;
    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    await supabase.from("announcer_profiles").upsert(
      {
        user_id: user.id,
        display_name: user.email?.split("@")[0] || "Announcer",
        format_preference: "concise",
        favorite_teams: [selectedTeamId],
      } as Record<string, unknown>,
      { onConflict: "user_id" }
    );

    router.push("/dashboard");
    router.refresh();
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  function getTeamAbbr(team: Team): string {
    // Generate a 2-3 letter abbreviation from the team name
    const words = team.name.split(" ");
    if (words.length === 1) return words[0].substring(0, 3).toUpperCase();
    if (team.name.startsWith("UC ") || team.name.startsWith("CS")) {
      return team.name.substring(0, 2).toUpperCase();
    }
    return words
      .map((w) => w[0])
      .join("")
      .substring(0, 3)
      .toUpperCase();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B]">
        <div className="text-[#555] text-sm">Loading teams...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B]">
      {/* Top bar */}
      <div className="flex items-center justify-between px-8 py-5">
        <Link
          href="/"
          className="text-accent font-semibold text-[15px] tracking-tight"
        >
          PressBox
        </Link>
        <button
          onClick={handleLogout}
          className="text-[11px] text-[#555] hover:text-[#888] transition-colors duration-200 cursor-pointer"
        >
          Log out
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center pt-12 pb-20 px-4">
        <div className="w-full max-w-[640px]">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-[clamp(1.5rem,3vw,2.2rem)] font-semibold text-white tracking-tight">
              Select Your Program
            </h1>
            <p className="text-[14px] text-[#888] mt-2">
              Choose the team you announce for. We&apos;ll load the roster
              automatically.
            </p>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555]"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="7" cy="7" r="4.5" />
              <path d="M10.5 10.5L14 14" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search teams (e.g. Cal Poly, SDSU, Big West)..."
              className="w-full pl-10 pr-4 py-3.5 rounded-lg bg-[#111] border border-white/[0.06] text-[14px] text-[#eee] placeholder:text-[#444] outline-none focus:border-white/[0.12] transition-colors duration-200"
            />
          </div>

          {/* Team list or selected team confirmation */}
          {selectedTeam ? (
            /* Team Confirmation Card */
            <div className="bg-[#111] border border-white/[0.06] rounded-lg overflow-hidden">
              {/* Back button */}
              <button
                onClick={() => setSelectedTeamId(null)}
                className="flex items-center gap-1.5 px-5 pt-4 text-[12px] text-[#666] hover:text-[#aaa] transition-colors duration-200 cursor-pointer"
              >
                <svg
                  className="w-3 h-3"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M10 3L5 8l5 5" />
                </svg>
                Back to search
              </button>

              {/* Team info */}
              <div className="flex items-start gap-5 px-5 pt-4 pb-5">
                {/* Team color block / logo */}
                <div
                  className="w-16 h-16 rounded-lg flex items-center justify-center shrink-0 text-white font-bold text-lg"
                  style={{
                    backgroundColor: selectedTeam.primary_color || "#333",
                  }}
                >
                  {selectedTeam.logo_url ? (
                    <img
                      src={selectedTeam.logo_url}
                      alt={selectedTeam.name}
                      className="w-10 h-10 object-contain"
                    />
                  ) : (
                    getTeamAbbr(selectedTeam)
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="text-[10px] uppercase tracking-wider font-medium px-2 py-0.5 rounded"
                      style={{
                        color: selectedTeam.primary_color || "#D4A843",
                        backgroundColor: `${selectedTeam.primary_color || "#D4A843"}15`,
                      }}
                    >
                      {selectedTeam.conference}
                    </span>
                  </div>
                  <h2 className="text-[22px] font-light text-white tracking-tight">
                    {selectedTeam.name}
                  </h2>
                  <p className="text-[14px] text-[#666]">
                    {selectedTeam.mascot}
                  </p>
                </div>
              </div>

              {/* Details */}
              <div className="border-t border-white/[0.05] px-5 py-4 flex gap-12">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-[#555] mb-1">
                    Head Coach
                  </div>
                  <div className="text-[14px] text-[#ccc]">
                    {selectedTeam.head_coach || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-[#555] mb-1">
                    Stadium
                  </div>
                  <div className="text-[14px] text-[#ccc]">
                    {selectedTeam.stadium || "—"}
                  </div>
                </div>
              </div>

              {/* Continue button */}
              <div className="px-5 pb-5">
                <button
                  onClick={handleContinue}
                  disabled={saving}
                  className="w-full py-3.5 rounded-lg text-[14px] font-medium bg-white text-black hover:bg-white/90 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <svg
                        className="w-4 h-4 animate-spin"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <circle cx="8" cy="8" r="6" opacity="0.25" />
                        <path d="M14 8a6 6 0 0 0-6-6" />
                      </svg>
                      Setting up your team...
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-4 h-4"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M2 8h12M10 4l4 4-4 4" />
                      </svg>
                      Continue to PressBox
                    </>
                  )}
                </button>
                <p className="text-[11px] text-[#444] text-center mt-3">
                  This will import the {selectedTeam.name} roster data from their official athletics site.
                </p>
              </div>
            </div>
          ) : (
            /* Team List */
            <div className="bg-[#111] border border-white/[0.06] rounded-lg overflow-hidden">
              <div className="max-h-[480px] overflow-y-auto">
                {groupedTeams.length > 0 ? (
                  groupedTeams.map(([conference, confTeams]) => (
                    <div key={conference}>
                      {/* Conference header */}
                      <div className="sticky top-0 z-10 bg-[#111] border-b border-white/[0.04] px-5 py-2.5">
                        <span
                          className="text-[11px] uppercase tracking-widest font-semibold"
                          style={{ color: confTeams[0]?.primary_color || "#D4A843" }}
                        >
                          {conference}
                        </span>
                      </div>

                      {/* Teams */}
                      {confTeams.map((team) => (
                        <button
                          key={team.id}
                          onClick={() => setSelectedTeamId(team.id)}
                          className="w-full flex items-center gap-3.5 px-5 py-3 text-left hover:bg-white/[0.03] transition-colors duration-150 cursor-pointer border-b border-white/[0.03] last:border-b-0"
                        >
                          {/* Team color block */}
                          <div
                            className="w-9 h-9 rounded-md flex items-center justify-center shrink-0 text-white text-[11px] font-bold"
                            style={{
                              backgroundColor:
                                team.primary_color || "#333",
                            }}
                          >
                            {team.logo_url ? (
                              <img
                                src={team.logo_url}
                                alt={team.name}
                                className="w-5 h-5 object-contain"
                              />
                            ) : (
                              getTeamAbbr(team)
                            )}
                          </div>

                          {/* Team name */}
                          <div className="flex-1 min-w-0">
                            <span className="text-[14px] text-white">
                              {team.name}
                            </span>{" "}
                            <span className="text-[14px] text-[#666]">
                              {team.mascot}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  ))
                ) : (
                  <div className="px-5 py-12 text-center">
                    <p className="text-[13px] text-[#555]">
                      No teams match &ldquo;{search}&rdquo;
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

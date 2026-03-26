"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Team } from "@/types/database";

export default function OnboardingPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [conferences, setConferences] = useState<string[]>([]);
  const [selectedConference, setSelectedConference] = useState("");
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("teams").select("*").order("name");
      if (data) {
        const teamList = data as Team[];
        setTeams(teamList);
        setConferences([...new Set(teamList.map((t) => t.conference))].sort());
      }
      setLoading(false);
    }
    load();
  }, []);

  const filteredTeams = selectedConference
    ? teams.filter((t) => t.conference === selectedConference)
    : [];

  const selectedTeam = teams.find((t) => t.id === selectedTeamId);

  async function handleContinue() {
    if (!selectedTeamId) return;
    setSaving(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/login"); return; }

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

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B]">
        <div className="text-[#666] text-sm">Loading teams...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B]">
      {/* Top bar */}
      <div className="flex items-center justify-between px-8 py-5">
        <Link href="/" className="text-accent font-semibold text-[15px] tracking-tight">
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
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-[400px] px-6">
          <div className="text-center mb-10">
            <h1 className="text-[clamp(1.3rem,2.5vw,1.8rem)] font-light text-white tracking-tight">
              Select your program
            </h1>
            <p className="text-[13px] text-[#666] mt-2">
              Choose the team you broadcast for.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[11px] text-[#555] uppercase tracking-wider block mb-1.5">
                Conference
              </label>
              <select
                value={selectedConference}
                onChange={(e) => {
                  setSelectedConference(e.target.value);
                  setSelectedTeamId("");
                }}
                className="w-full rounded-md bg-[#111] border border-white/[0.06] px-3.5 py-2.5 text-[13px] text-[#eee] focus:outline-none focus:border-accent/40 transition-colors duration-200"
              >
                <option value="">Select a conference</option>
                {conferences.map((conf) => (
                  <option key={conf} value={conf}>{conf}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] text-[#555] uppercase tracking-wider block mb-1.5">
                Team
              </label>
              <select
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
                disabled={!selectedConference}
                className="w-full rounded-md bg-[#111] border border-white/[0.06] px-3.5 py-2.5 text-[13px] text-[#eee] focus:outline-none focus:border-accent/40 transition-colors duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <option value="">
                  {selectedConference ? "Select a team" : "Select a conference first"}
                </option>
                {filteredTeams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name} {team.mascot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Team confirmation */}
          {selectedTeam && (
            <div className="mt-6 bg-[#111] border border-white/[0.05] rounded-lg overflow-hidden">
              <div
                className="h-[3px]"
                style={{
                  background: `linear-gradient(to right, ${selectedTeam.primary_color}, ${selectedTeam.secondary_color})`,
                }}
              />
              <div className="p-5">
                <h3 className="text-white font-normal text-base">
                  {selectedTeam.name} {selectedTeam.mascot}
                </h3>
                <div className="text-[12px] text-[#666] mt-1.5 space-x-2">
                  <span>{selectedTeam.conference}</span>
                  <span>&middot;</span>
                  <span>{selectedTeam.head_coach}</span>
                  <span>&middot;</span>
                  <span>{selectedTeam.stadium}</span>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={handleContinue}
            disabled={!selectedTeamId || saving}
            className="w-full mt-6 py-2.5 rounded-md text-[13px] font-medium bg-accent text-black hover:bg-accent-hover transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            {saving ? "Setting up..." : "Continue to PressBox"}
          </button>
        </div>
      </div>
    </div>
  );
}

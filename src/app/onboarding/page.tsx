"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Dropdown, type DropdownOption } from "@/components/ui/dropdown";
import type { Team } from "@/types/database";

export default function OnboardingPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [conferenceOptions, setConferenceOptions] = useState<DropdownOption[]>([]);
  const [teamOptions, setTeamOptions] = useState<DropdownOption[]>([]);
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
        const confs = [...new Set(teamList.map((t) => t.conference))].sort();
        setConferenceOptions(
          confs.map((c) => ({
            value: c,
            label: c,
            detail: `${teamList.filter((t) => t.conference === c).length} teams`,
          }))
        );
      }
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    if (selectedConference) {
      const filtered = teams.filter((t) => t.conference === selectedConference);
      setTeamOptions(
        filtered.map((t) => ({
          value: t.id,
          label: `${t.name} ${t.mascot}`,
          color: t.primary_color,
          detail: `${t.wins}-${t.losses}`,
        }))
      );
    } else {
      setTeamOptions([]);
    }
  }, [selectedConference, teams]);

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
        <div className="text-[#555] text-sm">Loading teams...</div>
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
        <div className="w-full max-w-[420px] px-6">
          <div className="text-center mb-12">
            <h1 className="text-[clamp(1.3rem,2.5vw,1.8rem)] font-light text-white tracking-tight">
              Select your program
            </h1>
            <p className="text-[13px] text-[#666] mt-2">
              Choose the team you broadcast for. This personalizes your entire PressBox experience.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="text-[10px] text-[#444] uppercase tracking-wider font-mono block mb-2">
                Conference
              </label>
              <Dropdown
                options={conferenceOptions}
                value={selectedConference}
                onChange={(v) => {
                  setSelectedConference(v);
                  setSelectedTeamId("");
                }}
                placeholder="Select a conference"
                searchable
              />
            </div>

            <div>
              <label className="text-[10px] text-[#444] uppercase tracking-wider font-mono block mb-2">
                Team
              </label>
              <Dropdown
                options={teamOptions}
                value={selectedTeamId}
                onChange={setSelectedTeamId}
                placeholder={selectedConference ? "Select a team" : "Select a conference first"}
                disabled={!selectedConference}
                searchable
              />
            </div>
          </div>

          {/* Team confirmation */}
          {selectedTeam && (
            <div className="mt-8 bg-[#111] border border-white/[0.05] rounded-lg overflow-hidden">
              <div
                className="h-[3px]"
                style={{
                  background: `linear-gradient(to right, ${selectedTeam.primary_color}, ${selectedTeam.secondary_color})`,
                }}
              />
              <div className="p-6">
                <h3 className="text-white font-light text-lg tracking-tight">
                  {selectedTeam.name} {selectedTeam.mascot}
                </h3>
                <div className="text-[12px] text-[#666] mt-2 leading-relaxed">
                  {selectedTeam.conference} &middot; {selectedTeam.head_coach} &middot; {selectedTeam.stadium}
                </div>
                <div className="text-[12px] text-[#555] mt-1">
                  {selectedTeam.city}, {selectedTeam.state}
                </div>
              </div>
            </div>
          )}

          <button
            onClick={handleContinue}
            disabled={!selectedTeamId || saving}
            className="w-full mt-8 py-3 rounded-full text-[13px] font-medium bg-accent text-black hover:bg-accent-hover hover:scale-[1.01] transition-all duration-200 disabled:opacity-25 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
          >
            {saving ? "Setting up your team..." : "Continue to PressBox"}
          </button>
        </div>
      </div>
    </div>
  );
}

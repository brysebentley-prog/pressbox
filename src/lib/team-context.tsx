"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Team } from "@/types/database";

interface TeamContextValue {
  team: Team | null;
  teamId: string | null;
  userId: string | null;
  userEmail: string | null;
  announcerProfileId: string | null;
  loading: boolean;
  refreshTeam: () => Promise<void>;
}

const TeamContext = createContext<TeamContextValue>({
  team: null,
  teamId: null,
  userId: null,
  userEmail: null,
  announcerProfileId: null,
  loading: true,
  refreshTeam: async () => {},
});

export function useTeam() {
  return useContext(TeamContext);
}

export function TeamProvider({ children }: { children: ReactNode }) {
  const [team, setTeam] = useState<Team | null>(null);
  const [teamId, setTeamId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [announcerProfileId, setAnnouncerProfileId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadTeam() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    setUserId(user.id);
    setUserEmail(user.email ?? null);

    const { data: profile } = await supabase
      .from("announcer_profiles")
      .select("id, favorite_teams")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!profile) {
      setLoading(false);
      return;
    }

    const p = profile as { id: string; favorite_teams?: string[] };
    setAnnouncerProfileId(p.id);

    const homeTeamId = p.favorite_teams?.[0] ?? null;
    setTeamId(homeTeamId);

    if (homeTeamId) {
      const { data: teamData } = await supabase
        .from("teams")
        .select("*")
        .eq("id", homeTeamId)
        .single();

      if (teamData) setTeam(teamData as Team);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadTeam();
  }, []);

  return (
    <TeamContext.Provider
      value={{
        team,
        teamId,
        userId,
        userEmail,
        announcerProfileId,
        loading,
        refreshTeam: loadTeam,
      }}
    >
      {children}
    </TeamContext.Provider>
  );
}

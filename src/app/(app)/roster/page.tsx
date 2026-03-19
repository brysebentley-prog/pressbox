"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Team, Player, PlayerStats } from "@/types/database";
import { TeamSelector } from "@/components/roster/team-selector";
import { TeamHeader } from "@/components/roster/team-header";
import { RosterTable } from "@/components/roster/roster-table";
import { RosterCardGrid } from "@/components/roster/roster-card-grid";
import { PlayerProfile } from "@/components/roster/player-profile";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type ViewMode = "table" | "card";

export default function RosterPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [stats, setStats] = useState<PlayerStats[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    async function loadTeams() {
      const { data } = await supabase
        .from("teams")
        .select("*")
        .order("name") as { data: Team[] | null };
      if (data) {
        setTeams(data);
        if (data.length > 0) {
          setSelectedTeamId(data[0].id);
        }
      }
      setLoading(false);
    }
    loadTeams();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selectedTeamId) return;
    async function loadRoster() {
      const { data: playerData } = await supabase
        .from("players")
        .select("*")
        .eq("team_id", selectedTeamId!)
        .order("last_name") as { data: Player[] | null };

      if (playerData) {
        setPlayers(playerData);
        const playerIds = playerData.map((p) => p.id);
        if (playerIds.length > 0) {
          const { data: statsData } = await supabase
            .from("player_stats")
            .select("*")
            .in("player_id", playerIds) as { data: PlayerStats[] | null };
          if (statsData) setStats(statsData);
        }
      }
      setSelectedPlayer(null);
    }
    loadRoster();
  }, [selectedTeamId]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedTeam = teams.find((t) => t.id === selectedTeamId);

  function handleSelectPlayer(player: Player) {
    setSelectedPlayer(selectedPlayer?.id === player.id ? null : player);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-text-muted">
        Loading...
      </div>
    );
  }

  return (
    <div className="max-w-6xl space-y-4">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Roster</h1>
        <TeamSelector
          teams={teams}
          selectedTeamId={selectedTeamId}
          onSelect={setSelectedTeamId}
        />
      </div>

      {/* Team header */}
      {selectedTeam && <TeamHeader team={selectedTeam} />}

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="Search players..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-1 bg-surface rounded-md border border-border p-0.5">
          <Button
            variant={viewMode === "table" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("table")}
          >
            Table
          </Button>
          <Button
            variant={viewMode === "card" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("card")}
          >
            Cards
          </Button>
        </div>
      </div>

      {/* Player profile (when selected) */}
      {selectedPlayer && (
        <PlayerProfile
          player={selectedPlayer}
          stats={stats}
          onClose={() => setSelectedPlayer(null)}
        />
      )}

      {/* Roster view */}
      {viewMode === "table" ? (
        <RosterTable
          players={players}
          stats={stats}
          onSelectPlayer={handleSelectPlayer}
          selectedPlayerId={selectedPlayer?.id ?? null}
          searchQuery={searchQuery}
        />
      ) : (
        <RosterCardGrid
          players={players}
          stats={stats}
          onSelectPlayer={handleSelectPlayer}
          searchQuery={searchQuery}
        />
      )}
    </div>
  );
}

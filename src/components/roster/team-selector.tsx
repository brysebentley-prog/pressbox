"use client";

import { Select } from "@/components/ui/select";
import type { Team } from "@/types/database";

interface TeamSelectorProps {
  teams: Team[];
  selectedTeamId: string | null;
  onSelect: (teamId: string) => void;
}

export function TeamSelector({ teams, selectedTeamId, onSelect }: TeamSelectorProps) {
  return (
    <div className="w-64">
      <Select
        value={selectedTeamId ?? ""}
        onChange={(e) => onSelect(e.target.value)}
      >
        <option value="" disabled>
          Select a team...
        </option>
        {teams.map((team) => (
          <option key={team.id} value={team.id}>
            {team.name} {team.mascot}
          </option>
        ))}
      </Select>
    </div>
  );
}

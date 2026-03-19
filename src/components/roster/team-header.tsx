import type { Team } from "@/types/database";
import { Badge } from "@/components/ui/badge";

interface TeamHeaderProps {
  team: Team;
}

export function TeamHeader({ team }: TeamHeaderProps) {
  return (
    <div className="rounded-lg bg-surface border border-border overflow-hidden">
      {/* Color accent strip */}
      <div
        className="h-1.5"
        style={{
          background: `linear-gradient(to right, ${team.primary_color}, ${team.secondary_color})`,
        }}
      />
      <div className="p-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-text">
            {team.name} {team.mascot}
          </h2>
          <div className="flex items-center gap-3 mt-1 text-sm text-text-muted">
            <span>{team.conference}</span>
            <span>&middot;</span>
            <span>{team.head_coach}</span>
            <span>&middot;</span>
            <span>{team.stadium}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="gold">
            {team.wins}-{team.losses}
          </Badge>
          {team.ranking && (
            <Badge variant="teal">#{team.ranking}</Badge>
          )}
          {team.conference_wins + team.conference_losses > 0 && (
            <Badge variant="default">
              {team.conference_wins}-{team.conference_losses} conf
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}

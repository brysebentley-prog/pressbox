"use client";

import type { Team, PrepReport } from "@/types/database";
import { Badge } from "@/components/ui/badge";

interface SavedReportsProps {
  reports: PrepReport[];
  teams: Team[];
  onLoadReport: (report: PrepReport) => void;
}

export function SavedReports({ reports, teams, onLoadReport }: SavedReportsProps) {
  if (reports.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-surface p-8 text-center">
        <div className="text-text-muted text-sm">No saved reports yet.</div>
        <div className="text-text-muted/60 text-xs mt-1">
          Generate your first prep report to see it here.
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {reports.map((report) => {
        const homeTeam = teams.find((t) => t.id === report.home_team_id);
        const awayTeam = teams.find((t) => t.id === report.away_team_id);
        const date = new Date(report.created_at);

        return (
          <button
            key={report.id}
            onClick={() => onLoadReport(report)}
            className="rounded-lg border border-border bg-surface p-4 text-left hover:bg-elevated transition-colors"
          >
            <div className="font-medium text-sm text-text">{report.title}</div>
            <div className="flex items-center gap-2 mt-2">
              {homeTeam && (
                <span className="text-xs text-text-muted">{homeTeam.abbreviation}</span>
              )}
              {homeTeam && awayTeam && (
                <span className="text-xs text-text-muted">vs</span>
              )}
              {awayTeam && (
                <span className="text-xs text-text-muted">{awayTeam.abbreviation}</span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs text-text-muted">
                {date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <Badge
                variant={
                  report.status === "generated"
                    ? "teal"
                    : report.status === "reviewed"
                    ? "gold"
                    : "default"
                }
              >
                {report.status}
              </Badge>
            </div>
          </button>
        );
      })}
    </div>
  );
}

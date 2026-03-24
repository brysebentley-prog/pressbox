"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function GameModePage() {
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-xl font-semibold">Game Mode</h1>
      <div className="rounded-lg border border-border bg-surface p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-elevated mx-auto flex items-center justify-center">
          <svg className="w-6 h-6 text-accent" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="8" cy="8" r="2" />
            <path d="M5 5a4.24 4.24 0 0 0 0 6M11 5a4.24 4.24 0 0 1 0 6M3 3a7.07 7.07 0 0 0 0 10M13 3a7.07 7.07 0 0 1 0 10" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-text">Live Broadcast Workspace</h2>
          <p className="text-sm text-text-muted mt-1">
            Your real-time companion during games. Quick access to stats, notes, and filler content — all optimized for the broadcast booth.
          </p>
        </div>
        <div className="flex justify-center gap-3">
          <Link href="/prep">
            <Button variant="primary" size="md">Generate a Prep Report First</Button>
          </Link>
          <Link href="/roster">
            <Button variant="secondary" size="md">Browse Roster</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

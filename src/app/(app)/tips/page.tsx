"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function TipsPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-xl font-semibold">Tips</h1>
      <div className="rounded-lg border border-border bg-surface p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-elevated mx-auto flex items-center justify-center">
          <svg className="w-6 h-6 text-accent" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 12.5h4M6.5 14h3M8 1.5a4.5 4.5 0 0 0-2.5 8.2V11.5h5V9.7A4.5 4.5 0 0 0 8 1.5Z" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-text">AI-Powered Broadcast Tips</h2>
          <p className="text-sm text-text-muted mt-1">
            Contextual storylines, stat nuggets, historical facts, and pronunciation guides — generated for each game and organized by category.
          </p>
        </div>
        <div className="flex justify-center gap-3">
          <Link href="/prep">
            <Button variant="primary" size="md">Generate a Prep Report</Button>
          </Link>
          <Link href="/roster">
            <Button variant="secondary" size="md">Browse Roster</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

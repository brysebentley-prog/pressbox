"use client";

import type { PrepReportContent } from "@/types/prep-report";
import { Button } from "@/components/ui/button";

interface ReportActionsProps {
  content: PrepReportContent;
  onSave: () => void;
  onCopyAll: () => void;
  saving: boolean;
  reportId: string | null;
  copyFeedback: boolean;
}

export function ReportActions({
  onSave,
  onCopyAll,
  saving,
  reportId,
  copyFeedback,
}: ReportActionsProps) {
  return (
    <div className="flex items-center gap-2 print:hidden">
      <Button variant="primary" size="sm" onClick={onSave} disabled={saving}>
        {saving ? "Saving..." : reportId ? "Saved" : "Save"}
      </Button>
      <Button variant="secondary" size="sm" onClick={onCopyAll}>
        {copyFeedback ? "Copied!" : "Copy All"}
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => window.print()}
      >
        Export PDF
      </Button>
      <Button variant="ghost" size="sm" disabled title="Coming Soon">
        Share
      </Button>
    </div>
  );
}

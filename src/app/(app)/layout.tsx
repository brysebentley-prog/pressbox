import { AppShell } from "@/components/layout/app-shell";
import { TeamProvider } from "@/lib/team-context";

export const dynamic = "force-dynamic";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <TeamProvider>
      <AppShell>{children}</AppShell>
    </TeamProvider>
  );
}

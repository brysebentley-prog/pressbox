"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useTeam } from "@/lib/team-context";

interface SettingsState {
  tone: string;
  verbosity: string;
  statDensity: string;
  format: string;
  favoritePhrases: string;
  neverSay: string;
}

const OPTIONS = {
  tone: [
    { value: "professional", label: "Professional", desc: "Polished, measured, network-quality" },
    { value: "conversational", label: "Conversational", desc: "Warm, relatable, natural" },
    { value: "energetic", label: "Energetic", desc: "High-energy, excitable, fan-friendly" },
  ],
  verbosity: [
    { value: "concise", label: "Concise", desc: "1-2 sentences per tip" },
    { value: "moderate", label: "Moderate", desc: "2-3 sentences per tip" },
    { value: "detailed", label: "Detailed", desc: "3-5 sentences per tip" },
  ],
  statDensity: [
    { value: "minimal", label: "Minimal", desc: "Key stats only" },
    { value: "moderate", label: "Moderate", desc: "Standard stats with context" },
    { value: "heavy", label: "Heavy", desc: "Deep stats, advanced metrics" },
  ],
  format: [
    { value: "bullets", label: "Bullet Points", desc: "Quick scannable items" },
    { value: "sentences", label: "Flowing Sentences", desc: "Read-on-air ready" },
    { value: "phrases", label: "Short Phrases", desc: "Keyword triggers" },
  ],
};

function OptionRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: string; label: string; desc: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="py-5 border-b border-white/[0.03]">
      <span className="text-[10px] text-[#444] uppercase tracking-wider font-mono block mb-3">
        {label}
      </span>
      <div className="flex gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`flex-1 text-left px-4 py-3 rounded-md border transition-all duration-200 cursor-pointer ${
              value === opt.value
                ? "border-accent/30 bg-accent/[0.04] text-[#eee]"
                : "border-white/[0.05] bg-white/[0.01] text-[#888] hover:border-white/[0.08] hover:text-[#aaa]"
            }`}
          >
            <div className="text-[12px] font-normal">{opt.label}</div>
            <div className="text-[10px] text-[#555] mt-0.5">{opt.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsState>({
    tone: "professional",
    verbosity: "concise",
    statDensity: "moderate",
    format: "bullets",
    favoritePhrases: "",
    neverSay: "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");

  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserEmail(user.email || "");
        const { data: profile } = await supabase
          .from("announcer_profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();
        if (profile) {
          const p = profile as Record<string, unknown>;
          setSettings((s) => ({
            ...s,
            tone: (p.format_preference as string) || "professional",
          }));
        }
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleSave() {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from("announcer_profiles")
        .update({ format_preference: settings.tone } as Record<string, unknown>)
        .eq("user_id", user.id);
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-[#555] text-sm">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-[640px] mx-auto">
      <div className="pt-2 mb-8">
        <h1 className="text-xl font-light text-white tracking-tight">Settings</h1>
        <p className="text-[13px] text-[#666] mt-1">
          Customize how PressBox generates content for you.
        </p>
      </div>

      {/* Account */}
      <div className="py-5 border-b border-white/[0.03]">
        <span className="text-[10px] text-[#444] uppercase tracking-wider font-mono block mb-2">
          Account
        </span>
        <span className="text-[13px] text-[#888]">{userEmail}</span>
      </div>

      {/* Team */}
      <TeamSection />

      {/* AI Preferences */}
      <OptionRow
        label="Broadcast Tone"
        options={OPTIONS.tone}
        value={settings.tone}
        onChange={(v) => setSettings({ ...settings, tone: v })}
      />
      <OptionRow
        label="Verbosity"
        options={OPTIONS.verbosity}
        value={settings.verbosity}
        onChange={(v) => setSettings({ ...settings, verbosity: v })}
      />
      <OptionRow
        label="Stat Density"
        options={OPTIONS.statDensity}
        value={settings.statDensity}
        onChange={(v) => setSettings({ ...settings, statDensity: v })}
      />
      <OptionRow
        label="Output Format"
        options={OPTIONS.format}
        value={settings.format}
        onChange={(v) => setSettings({ ...settings, format: v })}
      />

      {/* Custom phrases */}
      <div className="py-5 border-b border-white/[0.03]">
        <span className="text-[10px] text-[#444] uppercase tracking-wider font-mono block mb-3">
          Favorite Phrases
        </span>
        <textarea
          value={settings.favoritePhrases}
          onChange={(e) => setSettings({ ...settings, favoritePhrases: e.target.value })}
          placeholder="Phrases you like to use on air..."
          className="w-full min-h-[80px] rounded-md bg-[#111] border border-white/[0.06] px-3.5 py-2.5 text-[13px] text-[#ccc] placeholder:text-[#333] resize-y focus:outline-none focus:border-accent/30 transition-colors duration-200"
        />
      </div>

      <div className="py-5 border-b border-white/[0.03]">
        <span className="text-[10px] text-[#444] uppercase tracking-wider font-mono block mb-3">
          Things I Never Say
        </span>
        <textarea
          value={settings.neverSay}
          onChange={(e) => setSettings({ ...settings, neverSay: e.target.value })}
          placeholder="Terms or phrases the AI should avoid..."
          className="w-full min-h-[80px] rounded-md bg-[#111] border border-white/[0.06] px-3.5 py-2.5 text-[13px] text-[#ccc] placeholder:text-[#333] resize-y focus:outline-none focus:border-accent/30 transition-colors duration-200"
        />
      </div>

      {/* Save */}
      <div className="flex items-center gap-3 py-6">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2 text-[13px] font-medium bg-accent text-black rounded-md hover:bg-accent-hover transition-all duration-200 disabled:opacity-50 cursor-pointer"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
        {saved && <span className="text-[12px] text-teal">Saved</span>}
      </div>
    </div>
  );
}

function TeamSection() {
  const { team } = useTeam();

  return (
    <div className="py-5 border-b border-white/[0.03]">
      <span className="text-[10px] text-[#444] uppercase tracking-wider font-mono block mb-2">
        Team
      </span>
      {team ? (
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-[#888]">
            {team.name} {team.mascot}
          </span>
          <Link
            href="/onboarding?change=true"
            className="text-[11px] text-accent hover:text-accent-hover transition-colors duration-200"
          >
            Change team
          </Link>
        </div>
      ) : (
        <span className="text-[13px] text-[#555]">No team selected</span>
      )}
    </div>
  );
}

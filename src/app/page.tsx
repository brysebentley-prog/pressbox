"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

function useFadeIn() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("visible");
          observer.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return ref;
}

function FadeSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useFadeIn();
  return (
    <div ref={ref} className={`fade-in-section ${className}`}>
      {children}
    </div>
  );
}

export default function LandingPage() {
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data: { user } }) => {
        if (user) setAuthed(true);
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#09090B]">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-[1200px] mx-auto">
        <span className="text-accent font-semibold text-lg tracking-tight">
          PressBox
        </span>
        <div className="flex items-center gap-5">
          {authed ? (
            <Link
              href="/dashboard"
              className="px-4 py-1.5 text-sm border border-accent/60 text-accent rounded-full hover:bg-accent/10 transition-all duration-200"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm text-[#888] hover:text-[#ccc] transition-colors duration-200"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="px-4 py-1.5 text-sm border border-accent/60 text-accent rounded-full hover:bg-accent/10 transition-all duration-200"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-[900px] mx-auto px-8 pt-32 pb-24 text-center">
        <h1 className="text-[clamp(2.5rem,5vw,4.5rem)] font-light text-white leading-[1.1] tracking-tight">
          Prep in minutes.
          <br />
          Call the game of your life.
        </h1>
        <p className="text-lg text-[#888] mt-8 max-w-[520px] mx-auto leading-relaxed font-light">
          AI-powered broadcast intelligence for college baseball announcers.
        </p>
        <div className="mt-12">
          <Link
            href={authed ? "/dashboard" : "/signup"}
            className="inline-block px-7 py-2.5 text-sm font-medium bg-accent text-black rounded-full hover:bg-accent-hover hover:scale-[1.02] transition-all duration-200"
          >
            {authed ? "Go to Dashboard" : "Get Started Free"}
          </Link>
        </div>

        {/* Product screenshot mockup */}
        <div className="mt-20 relative">
          <div className="bg-[#111] border border-white/[0.05] rounded-xl overflow-hidden shadow-2xl shadow-black/40">
            {/* Title bar */}
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.05]">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-white/[0.08]" />
                <div className="w-2.5 h-2.5 rounded-full bg-white/[0.08]" />
                <div className="w-2.5 h-2.5 rounded-full bg-white/[0.08]" />
              </div>
              <span className="text-[10px] text-[#555] ml-2 font-mono">pressbox.app/game-mode</span>
            </div>
            {/* App mockup content */}
            <div className="flex">
              {/* Sidebar mock */}
              <div className="w-[160px] border-r border-white/[0.05] p-3 shrink-0">
                <div className="text-accent text-xs font-semibold mb-4">PressBox</div>
                <div className="space-y-1">
                  {["Dashboard", "Roster", "Prep Reports"].map((item) => (
                    <div key={item} className="text-[10px] text-[#555] py-1 px-2">{item}</div>
                  ))}
                  <div className="text-[10px] text-[#ccc] py-1 px-2 bg-white/[0.03] rounded flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red" />
                    Game Mode
                  </div>
                  {["Notes", "Settings"].map((item) => (
                    <div key={item} className="text-[10px] text-[#555] py-1 px-2">{item}</div>
                  ))}
                </div>
              </div>
              {/* Main content mock */}
              <div className="flex-1 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-white text-xs font-semibold">GAME MODE</span>
                  <span className="px-1.5 py-0.5 bg-red/20 text-red text-[8px] rounded-full font-medium">LIVE</span>
                </div>
                {/* Linescore */}
                <div className="text-[10px] font-mono text-[#888] mb-3 space-y-0.5">
                  <div className="flex gap-3"><span className="text-teal w-6">UCD</span><span>0 1 0 2 0 0 1 &mdash; 4</span></div>
                  <div className="flex gap-3"><span className="text-accent w-6">CP</span><span>2 0 1 0 3 0 x &mdash; 6</span></div>
                </div>
                {/* Notes mock */}
                <div className="space-y-1.5 mb-3">
                  <div className="flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0 mt-1" />
                    <span className="text-[9px] text-[#aaa] leading-relaxed">
                      Martinez riding a 12-game hitting streak, longest by a Cal Poly player since 2019.
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal shrink-0 mt-1" />
                    <span className="text-[9px] text-[#aaa] leading-relaxed">
                      Sandoval has struck out 8+ in his last 3 starts, leading the Big West in K rate.
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple shrink-0 mt-1" />
                    <span className="text-[9px] text-[#aaa] leading-relaxed">
                      This is the 50th all-time meeting between these two programs. Cal Poly leads 31-19.
                    </span>
                  </div>
                </div>
                {/* Fill Time */}
                <div className="border border-accent/20 rounded px-2.5 py-1.5 text-center">
                  <span className="text-accent text-[9px] font-medium tracking-wide">FILL TIME</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Statement */}
      <FadeSection>
        <section className="max-w-[800px] mx-auto px-8 py-24">
          <p className="text-[clamp(1.4rem,2.5vw,2rem)] font-light leading-[1.5] tracking-tight">
            <span className="text-white">Announcers spend 15+ hours prepping for a weekend series.</span>{" "}
            <span className="text-[#555]">
              Handwritten spotting boards. Scattered browser tabs. Printed PDFs covered in highlighter.
              PressBox replaces all of it with one AI-powered workspace.
            </span>
          </p>
        </section>
      </FadeSection>

      {/* Three Pillars */}
      <FadeSection>
        <section className="max-w-[1000px] mx-auto px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                fig: "FIG 1.1",
                title: "Automated Rosters",
                desc: "Every D1 baseball roster with player photos, bios, stats, hometowns, and transfer histories. Automatically imported. Zero manual entry.",
              },
              {
                fig: "FIG 1.2",
                title: "AI Prep Reports",
                desc: "One-click prep reports with storylines, key players, pitching matchups, stat comparisons, filler material, and pronunciation guides.",
              },
              {
                fig: "FIG 1.3",
                title: "Live Game Mode",
                desc: "Scoreboard, AI notes, lineup card, fill time button, and insights in one screen. Everything an announcer needs during a live broadcast.",
              },
            ].map((item) => (
              <div key={item.fig}>
                <span className="text-[10px] text-[#444] font-mono tracking-wider">
                  {item.fig}
                </span>
                <h3 className="text-white text-base font-normal mt-2 mb-2">
                  {item.title}
                </h3>
                <p className="text-[#777] text-sm leading-relaxed font-light">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </FadeSection>

      {/* Game Mode Feature */}
      <FadeSection>
        <section className="max-w-[1000px] mx-auto px-8 py-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-[clamp(1.5rem,3vw,2.2rem)] font-light text-white leading-tight tracking-tight">
                See everything at once.
              </h2>
              <p className="text-[#888] text-sm leading-relaxed mt-4 font-light">
                Game Mode puts your scoreboard, AI-generated talking points, lineup card,
                filler bank, and insights all in one screen. Click a batter&apos;s name and
                instantly see their story. Hit Fill Time when you need something to say.
              </p>
              <p className="text-[#555] text-xs mt-6 font-light">
                Live Scoreboard · AI Notes · Fill Time · Lineup Card · Layout Presets
              </p>
            </div>
            <div className="bg-[#111] border border-white/[0.05] rounded-lg p-5 space-y-3">
              <div className="text-[10px] text-[#444] font-mono tracking-wider mb-3">GAME MODE</div>
              {[
                { dot: "bg-accent", text: "Martinez is batting .342 with runners in scoring position this season." },
                { dot: "bg-teal", text: "UC Davis bullpen has allowed just 2 earned runs in 18 innings." },
                { dot: "bg-purple", text: "Last home series for seniors Murray, Kordic, and Hoiland." },
              ].map((note, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${note.dot} shrink-0 mt-1.5`} />
                  <span className="text-xs text-[#999] leading-relaxed">{note.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </FadeSection>

      {/* Prep Reports Feature */}
      <FadeSection>
        <section className="max-w-[1000px] mx-auto px-8 py-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div className="bg-[#111] border border-white/[0.05] rounded-lg p-5 order-2 md:order-1">
              <div className="text-[10px] text-[#444] font-mono tracking-wider mb-4">PREP REPORT</div>
              <div className="space-y-2">
                {[
                  "Game Overview",
                  "Top Storylines",
                  "Key Players — Both Teams",
                  "Pitching Matchup",
                  "Stat Comparison",
                  "Filler Bank",
                  "Pronunciation Guide",
                ].map((section) => (
                  <div
                    key={section}
                    className="flex items-center justify-between py-1.5 px-3 rounded bg-white/[0.02]"
                  >
                    <span className="text-xs text-[#999]">{section}</span>
                    <span className="text-[9px] text-[#444]">Generated</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="order-1 md:order-2">
              <h2 className="text-[clamp(1.5rem,3vw,2.2rem)] font-light text-white leading-tight tracking-tight">
                Prep in minutes, not hours.
              </h2>
              <p className="text-[#888] text-sm leading-relaxed mt-4 font-light">
                Select your opponent and generate a complete prep report. Storylines, key players,
                pitching matchups, stat comparisons, filler material, and pronunciation guides.
                Every section editable. Everything flows into Game Mode.
              </p>
            </div>
          </div>
        </section>
      </FadeSection>

      {/* Quotes */}
      <FadeSection>
        <section className="max-w-[700px] mx-auto px-8 py-24 space-y-16">
          {[
            {
              quote: "There is no such thing as being too prepared.",
              author: "Jeff Waters",
              title: "30-year veteran announcer",
            },
            {
              quote: "Two hours of preparation for every one hour you are on the air.",
              author: "Dave Collins",
              title: "Eagle Communications",
            },
          ].map((q) => (
            <div key={q.author} className="text-center">
              <p className="text-xl text-[#ccc] font-light italic leading-relaxed">
                &ldquo;{q.quote}&rdquo;
              </p>
              <p className="text-xs text-[#555] mt-4">
                {q.author} &mdash; {q.title}
              </p>
            </div>
          ))}
        </section>
      </FadeSection>

      {/* Final CTA */}
      <FadeSection>
        <section className="max-w-[600px] mx-auto px-8 pt-16 pb-32 text-center">
          <h2 className="text-[clamp(1.5rem,3vw,2.2rem)] font-light text-white leading-tight tracking-tight">
            Ready to call the game of your life?
          </h2>
          <div className="mt-8">
            <Link
              href={authed ? "/dashboard" : "/signup"}
              className="inline-block px-7 py-2.5 text-sm font-medium bg-accent text-black rounded-full hover:bg-accent-hover hover:scale-[1.02] transition-all duration-200"
            >
              {authed ? "Go to Dashboard" : "Get Started Free"}
            </Link>
          </div>
          <p className="text-[11px] text-[#555] mt-4">
            Free during beta. No credit card required.
          </p>
        </section>
      </FadeSection>

      {/* Footer */}
      <footer className="border-t border-white/[0.05] px-8 py-6 max-w-[1200px] mx-auto">
        <div className="flex items-center justify-between text-[11px] text-[#444]">
          <span className="text-accent font-medium">PressBox</span>
          <span>&copy; 2026</span>
        </div>
      </footer>
    </div>
  );
}

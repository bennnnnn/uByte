import Link from "next/link";
import type { SupportedLanguage } from "@/lib/languages/types";
import { LANG_ICONS } from "@/lib/languages/icons";
import { LANGUAGES } from "@/lib/languages/registry";
import { getTimeGreeting, xpLevel } from "./hero-helpers";

export interface LoggedInHeroProps {
  name: string;
  leftOff: { href: string; label: string } | null;
  continueLang: SupportedLanguage;
  xp: number;
  streak: number;
  totalStepsCompleted: number;
}

const ARROW = (
  <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
  </svg>
);

export default function LoggedInHero({
  name,
  leftOff,
  continueLang,
  xp,
  streak,
  totalStepsCompleted,
}: LoggedInHeroProps) {
  const firstName = name.split(" ")[0];
  const greeting = getTimeGreeting();
  const { level, label, nextXp } = xpLevel(xp);
  const xpPct = Math.min(100, Math.round((xp / nextXp) * 100));
  const langIcon = LANG_ICONS[continueLang] ?? "📝";
  const langName = LANGUAGES[continueLang]?.name ?? continueLang;

  return (
    <section
      className="relative isolate overflow-hidden border-b border-zinc-100 bg-gradient-to-b from-indigo-50/60 via-white to-white"
      aria-labelledby="logged-in-hero-heading"
    >
      <div aria-hidden className="bg-grid-fade-light pointer-events-none absolute inset-0 -z-10" />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8">
          <p className="text-sm font-semibold text-indigo-600">
            {greeting}, {firstName} 👋
          </p>
          <h1
            id="logged-in-hero-heading"
            className="mt-1 text-3xl font-black tracking-tight text-zinc-900 sm:text-4xl"
          >
            {leftOff ? "Pick up where you left off" : "Ready to level up today?"}
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* ── Continue card ─────────────────────────────────────────── */}
          <div className="lg:col-span-2">
            <div className="relative isolate overflow-hidden rounded-3xl bg-zinc-950 p-7 text-white shadow-2xl shadow-indigo-500/20 sm:p-8">
              <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
                <div
                  className="absolute -right-20 -top-24 h-80 w-80 animate-aurora rounded-full"
                  style={{ background: "radial-gradient(circle, rgba(139,92,246,0.55), transparent 65%)" }}
                />
                <div
                  className="absolute -bottom-32 -left-16 h-80 w-80 animate-aurora-slow rounded-full"
                  style={{ background: "radial-gradient(circle, rgba(34,211,238,0.35), transparent 65%)" }}
                />
                <div className="bg-grid-fade absolute inset-0" />
              </div>

              {leftOff ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-3xl">{langIcon}</span>
                    <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white/80">
                      {langName} track
                    </span>
                  </div>
                  <p className="mt-4 line-clamp-2 text-xl font-bold sm:text-2xl">{leftOff.label}</p>
                  <Link
                    href={leftOff.href}
                    className="group mt-6 inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-zinc-900 shadow-[0_0_40px_-10px_rgba(255,255,255,0.7)] transition-all hover:-translate-y-0.5"
                  >
                    Continue lesson {ARROW}
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-white/70">You haven&apos;t started a tutorial yet.</p>
                  <p className="mt-2 text-xl font-bold sm:text-2xl">
                    Pick a language and write your first line of code — it takes under a minute.
                  </p>
                  <Link
                    href="/tutorial"
                    className="group mt-6 inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-zinc-900 transition-all hover:-translate-y-0.5"
                  >
                    Browse tutorials {ARROW}
                  </Link>
                </>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              {[
                { href: "/tutorial", label: "📚 All tutorials" },
                { href: "/dashboard", label: "📈 Dashboard" },
                { href: "/leaderboard", label: "🏆 Leaderboard" },
              ].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="rounded-2xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-600 hover:shadow-md"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          {/* ── Stats ─────────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <div className="rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Your level</p>
                  <p className="mt-0.5 text-lg font-black text-zinc-900">
                    Lv {level} — {label}
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-lg shadow-lg shadow-indigo-500/30">
                  ⚡
                </span>
              </div>
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-xs text-zinc-400">
                  <span>{xp.toLocaleString()} XP</span>
                  <span>{nextXp.toLocaleString()} XP</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 transition-all"
                    style={{ width: `${xpPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Streak</p>
                  <p className="mt-0.5 text-3xl font-black text-zinc-900">
                    {streak}
                    <span className="ml-1 text-base font-semibold text-zinc-500">days</span>
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-lg shadow-lg shadow-orange-500/30">
                  {streak >= 7 ? "🔥" : streak > 0 ? "✨" : "💤"}
                </span>
              </div>
              <p className="mt-2 text-xs text-zinc-400">
                {streak === 0
                  ? "Complete a lesson today to start your streak."
                  : streak < 7
                    ? `Keep going — ${7 - streak} days to a week streak!`
                    : "You're on fire! Keep it going."}
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Steps done</p>
                  <p className="mt-0.5 text-3xl font-black text-zinc-900">{totalStepsCompleted}</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-lg shadow-lg shadow-emerald-500/30">
                  📚
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-400">across all languages</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

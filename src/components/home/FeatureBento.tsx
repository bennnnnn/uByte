import type { ReactNode } from "react";
import SectionHeading from "./SectionHeading";

function Tile({
  className = "",
  glow,
  eyebrow,
  title,
  desc,
  children,
}: {
  className?: string;
  /** rgba colour for the hover glow */
  glow: string;
  eyebrow: string;
  title: string;
  desc: string;
  children?: ReactNode;
}) {
  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-sm ring-1 ring-transparent transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10 hover:ring-indigo-200 sm:p-7 ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: `radial-gradient(circle, ${glow}, transparent 65%)` }}
      />
      <p className="relative text-xs font-bold uppercase tracking-[0.16em] text-indigo-500">{eyebrow}</p>
      <h3 className="relative mt-2 text-xl font-black tracking-tight text-zinc-900 sm:text-2xl">{title}</h3>
      <p className="relative mt-2 text-sm leading-relaxed text-zinc-500 sm:text-[15px]">{desc}</p>
      {children && <div className="relative mt-6 flex flex-1 flex-col justify-end">{children}</div>}
    </article>
  );
}

export default function FeatureBento() {
  return (
    <section aria-labelledby="features-heading">
      <SectionHeading
        id="features-heading"
        eyebrow="Why uByte"
        title={
          <>
            Everything you need.{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
              Nothing to pay.
            </span>
          </>
        }
        subtitle="A real editor, real feedback and real motivation — every feature is free for everyone, forever."
      />

      <div className="grid auto-rows-[minmax(180px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* A — the editor */}
        <Tile
          className="sm:col-span-2 lg:row-span-2"
          glow="rgba(99,102,241,0.25)"
          eyebrow="Zero setup"
          title="Write and run real code in your browser"
          desc="No installs, no config, no waiting. Open a lesson and start typing — your code compiles and runs in seconds."
        >
          <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 font-mono text-[12.5px] leading-relaxed shadow-2xl shadow-indigo-900/20">
            <div className="flex items-center gap-1.5 border-b border-white/5 px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              <span className="ml-3 text-[11px] text-zinc-400">loops.py</span>
            </div>
            <div className="space-y-0.5 px-4 py-4 text-zinc-300">
              <p><span className="text-fuchsia-400">for</span> i <span className="text-fuchsia-400">in</span> <span className="text-sky-400">range</span>(<span className="text-amber-300">1</span>, <span className="text-amber-300">4</span>):</p>
              <p className="pl-6"><span className="text-sky-400">print</span>(<span className="text-emerald-400">f&quot;Level {"{"}i{"}"} unlocked 🚀&quot;</span>)</p>
            </div>
            <div className="border-t border-white/5 bg-white/[0.02] px-4 py-3 text-emerald-400">
              <p className="text-zinc-400">$ python loops.py</p>
              <p>Level 1 unlocked 🚀</p>
              <p>Level 2 unlocked 🚀</p>
              <p>Level 3 unlocked 🚀</p>
              <p className="mt-2 inline-flex items-center gap-2 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                ✓ All checks passed · +20 XP
              </p>
            </div>
          </div>
        </Tile>

        {/* B — instant feedback */}
        <Tile
          glow="rgba(16,185,129,0.25)"
          eyebrow="Instant feedback"
          title="Know right away"
          desc="Every step checks your output and tells you exactly what's off."
        >
          <ul className="space-y-2 text-sm">
            {[
              { ok: true, t: "Prints the greeting" },
              { ok: true, t: "Uses a for loop" },
              { ok: false, t: "Returns the total" },
            ].map((c) => (
              <li key={c.t} className="flex items-center gap-2">
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                    c.ok ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                  }`}
                >
                  {c.ok ? "✓" : "✕"}
                </span>
                <span className={c.ok ? "text-zinc-700" : "text-zinc-500 line-through decoration-rose-300"}>{c.t}</span>
              </li>
            ))}
          </ul>
        </Tile>

        {/* C — step hints */}
        <Tile
          glow="rgba(217,70,239,0.25)"
          eyebrow="Built-in hints"
          title="Never stay stuck"
          desc="Clear feedback shows what went wrong, and tricky steps include a hand-written hint that nudges you toward the fix."
        >
          <div className="rounded-2xl rounded-tl-sm bg-gradient-to-br from-fuchsia-500 to-indigo-500 p-3 text-xs leading-relaxed text-white shadow-lg shadow-fuchsia-500/20">
            💡 Hint: <code className="rounded bg-white/20 px-1">range(1, 4)</code> stops <em>before</em> 4 — so it counts 1, 2, 3.
          </div>
        </Tile>

        {/* D — gamification */}
        <Tile
          className="sm:col-span-2"
          glow="rgba(245,158,11,0.25)"
          eyebrow="Stay motivated"
          title="XP, streaks & badges that keep you coming back"
          desc="Level up with every lesson, protect your daily streak and collect badges as you master each language."
        >
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-sm font-black text-white shadow-lg shadow-orange-500/25">
              🔥 12-day streak
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2 text-sm font-black text-white shadow-lg shadow-indigo-500/25">
              ⚡ Level 7
            </div>
            <div className="flex -space-x-2">
              {["🏆", "🐍", "🦀", "🐹", "🎯"].map((b) => (
                <span
                  key={b}
                  className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-zinc-100 text-lg shadow-sm"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
        </Tile>

        {/* E — certificates */}
        <Tile
          glow="rgba(14,165,233,0.25)"
          eyebrow="Certificates"
          title="Prove what you know"
          desc="Finish a track and earn a certificate you can download, print and show off."
        />

        {/* F — leaderboard */}
        <Tile
          glow="rgba(244,63,94,0.2)"
          eyebrow="Leaderboard"
          title="Climb the ranks"
          desc="Compete with learners worldwide and see how your weekly XP stacks up."
        />

        {/* G — free forever */}
        <article className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-7 text-white shadow-xl shadow-violet-500/20 sm:col-span-2">
          <div aria-hidden className="bg-grid-fade absolute inset-0 opacity-60" />
          <p className="relative text-xs font-bold uppercase tracking-[0.16em] text-white/70">No paywall. Ever.</p>
          <h3 className="relative mt-2 text-2xl font-black tracking-tight sm:text-3xl">
            Every lesson, every track, every feature — free.
          </h3>
          <p className="relative mt-2 max-w-md text-sm leading-relaxed text-white/80 sm:text-[15px]">
            No trials, no premium tier, no locked content. Just sign up (or don&apos;t) and start learning.
          </p>
        </article>
      </div>
    </section>
  );
}

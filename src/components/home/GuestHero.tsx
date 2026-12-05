import Link from "next/link";
import HeroIDEDeferred from "./HeroIDEDeferred";
import MobileCodePreview from "./MobileCodePreview";
import RotatingWord from "./RotatingWord";

const ROTATING_LANGS = ["Python", "JavaScript", "Go", "TypeScript", "SQL", "Rust", "Java", "C++", "C#"];

export default function GuestHero({ totalLessons }: { totalLessons: number }) {
  const stats = [
    { value: "9", label: "Languages" },
    { value: `${totalLessons}+`, label: "Hands-on lessons" },
    { value: "$0", label: "Forever" },
    { value: "0", label: "Installs needed" },
  ];

  return (
    // `dark` scopes Tailwind dark: variants to this section so the IDE preview
    // renders in its dark theme on the immersive hero background.
    <section
      aria-labelledby="hero-heading"
      className="dark relative isolate overflow-hidden bg-zinc-950 text-white"
    >
      {/* ── Background: aurora + grid + bottom fade ─────────────────────── */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div
          className="absolute -left-[20%] -top-[30%] h-[70vmax] w-[70vmax] animate-aurora rounded-full opacity-70"
          style={{ background: "radial-gradient(circle at center, rgba(99,102,241,0.45), transparent 60%)" }}
        />
        <div
          className="absolute -right-[25%] top-[-10%] h-[60vmax] w-[60vmax] animate-aurora-slow rounded-full opacity-60"
          style={{ background: "radial-gradient(circle at center, rgba(217,70,239,0.35), transparent 60%)" }}
        />
        <div
          className="absolute bottom-[-40%] left-[20%] h-[55vmax] w-[55vmax] animate-aurora rounded-full opacity-50"
          style={{ background: "radial-gradient(circle at center, rgba(34,211,238,0.28), transparent 60%)" }}
        />
        <div className="bg-grid-fade absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-zinc-950" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pb-28 lg:pt-28">
        <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          {/* ── Copy ─────────────────────────────────────────────────────── */}
          <div className="text-center lg:text-left">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping-slow rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              100% free. No credit card. No catch.
            </p>

            <h1
              id="hero-heading"
              className="mt-7 text-5xl font-black leading-[1.02] tracking-tighter sm:text-6xl lg:text-7xl"
            >
              Learn to code by{" "}
              <span className="animate-gradient-x bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-cyan-300 bg-[length:200%_auto] bg-clip-text text-transparent">
                writing real code.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-zinc-300 sm:text-xl lg:mx-0">
              Bite-sized, interactive lessons that run right in your browser. Instant feedback, AI hints,
              streaks and XP&nbsp;— all free.
            </p>
            <p className="mt-4 text-base font-semibold text-zinc-400 sm:text-lg">
              Start with{" "}
              <RotatingWord
                words={ROTATING_LANGS}
                className="justify-items-start font-black"
                wordClassName="bg-gradient-to-r from-cyan-300 to-indigo-300 bg-clip-text text-transparent"
              />
            </p>

            <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link
                href="/tutorial/python"
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-7 py-4 text-base font-bold text-white shadow-[0_0_40px_-8px_rgba(139,92,246,0.8)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_60px_-6px_rgba(168,85,247,0.95)]"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                />
                Start coding free
                <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <Link
                href="/tutorial"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-7 py-4 text-base font-semibold text-white backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/10"
              >
                Explore all tracks
              </Link>
            </div>

            <dl className="mx-auto mt-12 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4 lg:mx-0">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="flex flex-col-reverse justify-end rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center backdrop-blur lg:text-left"
                >
                  {/* DOM order dt→dd (valid <dl>); flex-col-reverse shows the value on top */}
                  <dt className="mt-0.5 text-xs font-medium text-zinc-400">{s.label}</dt>
                  <dd className="text-2xl font-black tracking-tight text-white">{s.value}</dd>
                </div>
              ))}
            </dl>

            <MobileCodePreview />
          </div>

          {/* ── Live IDE preview (desktop) ───────────────────────────────── */}
          <div className="relative hidden lg:block">
            <div
              aria-hidden
              className="absolute -inset-8 -z-10 rounded-[2.5rem] opacity-80 blur-2xl"
              style={{ background: "conic-gradient(from 180deg at 50% 50%, rgba(99,102,241,0.45), rgba(217,70,239,0.35), rgba(34,211,238,0.35), rgba(99,102,241,0.45))" }}
            />
            <div className="min-h-[440px] animate-float">
              <HeroIDEDeferred />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";

export default function FinalCta() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative isolate overflow-hidden rounded-[2.5rem] bg-zinc-950 px-6 py-16 text-center text-white sm:px-12 sm:py-24"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div
          className="absolute -left-1/4 -top-1/2 h-[140%] w-[80%] animate-aurora rounded-full"
          style={{ background: "radial-gradient(circle, rgba(99,102,241,0.5), transparent 60%)" }}
        />
        <div
          className="absolute -bottom-1/2 -right-1/4 h-[140%] w-[80%] animate-aurora-slow rounded-full"
          style={{ background: "radial-gradient(circle, rgba(217,70,239,0.4), transparent 60%)" }}
        />
        <div className="bg-grid-fade absolute inset-0" />
      </div>

      <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-medium text-zinc-200 backdrop-blur">
        ✨ Free forever · No credit card
      </p>
      <h2
        id="final-cta-heading"
        className="mx-auto mt-6 max-w-3xl text-4xl font-black leading-[1.05] tracking-tighter sm:text-5xl lg:text-6xl"
      >
        Your first line of code is{" "}
        <span className="animate-gradient-x bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-cyan-200 bg-[length:200%_auto] bg-clip-text text-transparent">
          one click away.
        </span>
      </h2>
      <p className="mx-auto mt-5 max-w-xl text-lg text-zinc-300">
        Join learners building real skills in Python, JavaScript, Go, Rust and more — at their own pace, completely free.
      </p>
      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          href="/signup"
          className="inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-base font-bold text-zinc-900 shadow-[0_0_50px_-10px_rgba(255,255,255,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_70px_-8px_rgba(255,255,255,0.8)]"
        >
          Create free account
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
        <Link
          href="/tutorial/python"
          className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-8 py-4 text-base font-semibold text-white backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10"
        >
          Try a lesson first
        </Link>
      </div>
    </section>
  );
}

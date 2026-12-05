import SectionHeading from "./SectionHeading";

const STEPS = [
  {
    number: "01",
    label: "Pick a language",
    desc: "Python, JavaScript, Go, Rust and more. Each track goes from first line to real fluency.",
    emoji: "🧭",
  },
  {
    number: "02",
    label: "Write real code",
    desc: "Every lesson is a live editor. Change the code, hit Run and see what happens instantly.",
    emoji: "⌨️",
  },
  {
    number: "03",
    label: "Pass the checks",
    desc: "Short exercises with automatic checks and free AI hints whenever you get stuck.",
    emoji: "✅",
  },
  {
    number: "04",
    label: "Level up daily",
    desc: "Earn XP, keep your streak alive and pick up exactly where you left off — on any device.",
    emoji: "🚀",
  },
];

export default function StepsSection() {
  return (
    <section aria-labelledby="how-heading">
      <SectionHeading
        id="how-heading"
        eyebrow="How it works"
        title="From zero to coding in 60 seconds."
        subtitle="No videos to sit through, no environment to set up. Just a guided path that keeps you building."
      />

      <div className="relative">
      <div
        aria-hidden
        className="absolute left-0 right-0 top-12 hidden h-px bg-gradient-to-r from-transparent via-indigo-300 to-transparent lg:block"
      />
      <ol className="relative grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s) => (
          <li
            key={s.label}
            className="group relative rounded-3xl border border-zinc-200/80 bg-white/80 p-6 shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/10"
          >
            <div className="flex items-center justify-between">
              <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-2xl shadow-lg shadow-violet-500/30 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                {s.emoji}
              </span>
              <span className="bg-gradient-to-b from-zinc-200 to-zinc-50 bg-clip-text text-5xl font-black text-transparent">
                {s.number}
              </span>
            </div>
            <h3 className="mt-5 text-lg font-black tracking-tight text-zinc-900">{s.label}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-500">{s.desc}</p>
          </li>
        ))}
      </ol>
      </div>
    </section>
  );
}

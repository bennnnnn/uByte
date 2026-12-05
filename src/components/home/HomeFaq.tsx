import SectionHeading from "./SectionHeading";

/** Shared with the homepage FAQPage JSON-LD so markup and content never drift. */
export const HOME_FAQ: { question: string; answer: string }[] = [
  {
    question: "Is uByte really free?",
    answer:
      "Yes — 100%. Every tutorial, lesson, exercise, certificate and feature on uByte is free. There is no paid plan, no trial and no credit card required.",
  },
  {
    question: "Do I need to install anything?",
    answer:
      "No. Your code runs right in the browser, so you can start writing Python, JavaScript, Go, Rust, Java, C++, C#, TypeScript or SQL in seconds on any computer.",
  },
  {
    question: "Which programming language should I learn first?",
    answer:
      "Python is the most beginner-friendly choice. If you want to build websites, start with JavaScript. For backend services pick Go, and for data work start with SQL. You can switch tracks at any time.",
  },
  {
    question: "Do I need an account to start?",
    answer:
      "No — you can jump straight into a lesson. Creating a free account saves your progress across devices and unlocks XP, streaks, badges, the leaderboard and certificates.",
  },
  {
    question: "How long does each lesson take?",
    answer:
      "Most lessons take 2–5 minutes. Each tutorial is split into small steps with automatic checks, so you can make real progress even with just a few minutes a day.",
  },
  {
    question: "What happens when I get stuck?",
    answer:
      "Every step checks your code instantly and tells you what's off. Tricky steps also include a built-in hint that points you in the right direction without giving away the answer.",
  },
];

export default function HomeFaq() {
  return (
    <section aria-labelledby="faq-heading" className="mx-auto max-w-3xl">
      <SectionHeading
        id="faq-heading"
        eyebrow="FAQ"
        title="Questions? Answered."
        subtitle="Everything you need to know before writing your first line of code."
      />
      <div className="space-y-3">
        {HOME_FAQ.map((item, i) => (
          <details
            key={item.question}
            open={i === 0}
            className="group rounded-2xl border border-zinc-200/80 bg-white px-6 py-1 shadow-sm transition-all open:border-indigo-200 open:shadow-lg open:shadow-indigo-500/5"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-base font-bold text-zinc-900 [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <span
                aria-hidden
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-lg text-zinc-500 transition-all duration-300 group-open:rotate-45 group-open:bg-gradient-to-br group-open:from-indigo-500 group-open:to-fuchsia-500 group-open:text-white"
              >
                +
              </span>
            </summary>
            <p className="pb-5 text-[15px] leading-relaxed text-zinc-500">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

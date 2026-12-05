import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, buildFaqJsonLd, SITE_KEYWORDS } from "@/lib/seo";
import { APP_NAME } from "@/lib/constants";

const FAQ_ITEMS = [
  {
    question: "Do I need to install anything to use uByte?",
    answer:
      "No. Tutorials run directly in your browser, so there is nothing to download, install, or configure.",
  },
  {
    question: "Which programming languages are supported?",
    answer:
      "uByte currently supports Go, Python, JavaScript, TypeScript, Java, C++, Rust, C#, and SQL. Each language has its own tutorial track.",
  },
  {
    question: "Is uByte free?",
    answer:
      "Yes — completely. Every tutorial, every language, saved progress, bookmarks, and streaks are free for everyone. There are no paid plans, no upgrades, and no credit card required.",
  },
  {
    question: "Do I need an account?",
    answer:
      "You can browse tutorials without an account. Create one if you want saved progress, bookmarks, streaks, and synced history across devices.",
  },
  {
    question: "How do tutorials work?",
    answer:
      "Each tutorial is broken into small interactive steps with a live code editor. You edit the code, run it, and get immediate feedback as you move through the lesson.",
  },
  {
    question: "Can I save my progress across devices?",
    answer:
      "Yes. Signed-in users automatically sync completed steps, bookmarks, and active progress across devices.",
  },
  {
    question: "What are bookmarks for?",
    answer:
      "Bookmarks let you save useful snippets and notes from a tutorial so you can revisit them later from your dashboard.",
  },
  {
    question: "What does the Reset button do?",
    answer:
      "Reset restores the starter code for the current step. It does not delete your saved bookmarks or account progress.",
  },
  {
    question: "What if I get stuck on a step?",
    answer:
      "When a step check fails, the output panel tells you what's off. After a couple of tries, steps that include a hint will offer it, and signed-in learners can also ask questions in the lesson's Ask tab.",
  },
  {
    question: "Is there a paid or Pro version?",
    answer:
      "No. uByte has no paid tiers, subscriptions, or billing. Everything on the site is available to every learner for free.",
  },
  {
    question: "How do I sign up or sign in?",
    answer:
      "uByte uses Google sign-in only — click Continue with Google on the sign-up or sign-in page. There is no separate uByte password and no email to verify. If you created an account with email and password before, continue with a Google account that uses the same email address and your existing progress will be there. If that email isn't a Google account yet, you can create one for it, or contact support.",
  },
  {
    question: "How do I delete my account?",
    answer:
      "Go to your dashboard settings and use the Delete Account option in the danger zone. If you need help, contact support.",
  },
];

export const metadata: Metadata = {
  title: "Help Center",
  description:
    "Answers to common questions about uByte tutorials, accounts, and progress tracking.",
  keywords: [
    ...SITE_KEYWORDS,
    "uByte help",
    "uByte faq",
    "coding tutorials faq",
    "learn to code help center",
    "free coding tutorials",
    "uByte account support",
  ],
  alternates: { canonical: absoluteUrl("/help") },
  openGraph: {
    siteName: APP_NAME,
    locale: "en_US",
    type: "website",
    title: "uByte Help Center",
    description: "Support articles and answers for tutorials, accounts, and progress.",
    url: absoluteUrl("/help"),
    images: [{ url: absoluteUrl("/api/og?title=Help+Center&description=FAQs+for+tutorials+accounts+and+progress"), width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "uByte Help Center",
    description: "Support articles and answers for tutorials, accounts, and progress.",
    images: [absoluteUrl("/api/og?title=Help+Center&description=FAQs+for+tutorials+accounts+and+progress")],
  },
};

export default function HelpPage() {
  const faqJsonLd = buildFaqJsonLd(FAQ_ITEMS);

  return (
    <div className="min-h-full overflow-y-auto">
      <script
        async
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mx-auto max-w-4xl px-6 py-14">
        <section className="mb-10 rounded-3xl border border-zinc-200 bg-surface-card p-8 shadow-sm dark:border-zinc-800">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
            Help Center
          </p>
          <h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-5xl">
            Answers for learners.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-zinc-600 dark:text-zinc-400">
            Quick guidance for tutorials, saved progress, and account setup.
          </p>
        </section>

        <section className="mb-10 grid gap-3 sm:grid-cols-3">
          {[
            { href: "/tutorial", label: "Tutorials", hint: "Interactive lessons in 9 languages" },
            { href: "/dashboard", label: "Dashboard", hint: "Progress, bookmarks, and streaks" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-2xl border border-zinc-200 bg-surface-card p-5 shadow-sm transition-colors hover:border-indigo-300 dark:border-zinc-700 dark:hover:border-indigo-700"
            >
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">{item.label}</h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{item.hint}</p>
            </Link>
          ))}
        </section>

        <section className="mb-6 rounded-3xl border border-zinc-200 bg-surface-card p-6 dark:border-zinc-800">
          <h2 className="mb-4 text-xl font-bold text-zinc-900 dark:text-zinc-100">Frequently asked questions</h2>
          <div className="space-y-3">
            {FAQ_ITEMS.map((faq) => (
              <details key={faq.question} className="rounded-xl border border-zinc-200 px-4 py-3 dark:border-zinc-800">
                <summary className="cursor-pointer text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {faq.question}
                </summary>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-indigo-100 bg-indigo-50/60 p-6 dark:border-indigo-900/40 dark:bg-indigo-950/30">
          <h2 className="mb-1 text-base font-bold text-zinc-900 dark:text-zinc-100">Still have a question?</h2>
          <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
            Can&apos;t find what you&apos;re looking for? Our support team usually replies within one business day.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
          >
            Contact support
          </Link>
        </section>
      </div>
    </div>
  );
}

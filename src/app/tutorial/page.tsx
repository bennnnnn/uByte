import { courseLessons } from "@/lib/course-lessons";
import type { Metadata } from "next";
import Link from "next/link";
import { ALL_LANGUAGE_KEYS, LANGUAGES } from "@/lib/languages/registry";
import { getLangIcon } from "@/lib/languages/icons";
import { getTotalLessonCount } from "@/lib/tutorial-steps/index";
import { getAllTutorials } from "@/lib/tutorials";
import { FEATURED_LANG_ORDER, LANG_ACCENTS } from "@/components/home/lang-accents";
import { APP_NAME, BASE_URL } from "@/lib/constants";
import { absoluteUrl, buildOrganizationJsonLd } from "@/lib/seo";
import type { SupportedLanguage } from "@/lib/languages/types";

export const metadata: Metadata = {
  title: "Coding Tutorials — Learn HTML, Python, JavaScript & More",
  description:
    "Free interactive coding tutorials for HTML, Python, JavaScript, Go, TypeScript, SQL, Java, Rust, C++ and C#. Step-by-step lessons with real code running in your browser — no installs.",
  alternates: { canonical: absoluteUrl("/tutorial") },
  openGraph: {
    siteName: APP_NAME,
    locale: "en_US",
    type: "website",
    url: absoluteUrl("/tutorial"),
    title: "Interactive Coding Tutorials",
    description:
      "Learn HTML, Go, Python, JavaScript, TypeScript, Java, Rust, C++, C# and SQL with hands-on tutorials. Write real code in your browser — no setup required.",
    images: [{ url: absoluteUrl("/api/og?title=Coding+Tutorials&description=Interactive+lessons+right+in+your+browser"), width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Interactive Coding Tutorials",
    description: "Step-by-step HTML and programming tutorials. Write real code in your browser — no installs needed.",
    images: [absoluteUrl("/api/og?title=Coding+Tutorials&description=Interactive+lessons+right+in+your+browser")],
  },
};

// Difficulty grouping + one-line pitch per language.
const LANG_META: Record<SupportedLanguage, { level: "beginner" | "intermediate" | "advanced"; tagline: string }> = {
  python:     { level: "beginner",     tagline: "Automation, data and backend — the friendliest first language" },
  javascript: { level: "beginner",     tagline: "The language of the web, in the browser and on the server" },
  go:         { level: "beginner",     tagline: "Simple, fast and built for backend services and concurrency" },
  sql:        { level: "beginner",     tagline: "Query, join and summarise data in any database" },
  typescript: { level: "intermediate", tagline: "JavaScript with types for apps that grow" },
  java:       { level: "intermediate", tagline: "Classic OOP for enterprise software and Android" },
  csharp:     { level: "intermediate", tagline: ".NET apps, games with Unity, and desktop software" },
  rust:       { level: "advanced",     tagline: "Memory safety and raw speed, no garbage collector" },
  cpp:        { level: "advanced",     tagline: "Performance-critical code, games and embedded systems" },
};

const GROUPS = [
  { level: "beginner", title: "Great first languages", subtitle: "No experience needed — start from your very first line of code." },
  { level: "intermediate", title: "Level up", subtitle: "Comfortable with the basics? Add types, objects and bigger programs." },
  { level: "advanced", title: "Go deeper", subtitle: "Systems languages that reward a bit of patience." },
] as const;

export default function TutorialsPage() {
  // Recommended order (beginner-friendliest first), same as the homepage.
  const ordered = [...ALL_LANGUAGE_KEYS].sort(
    (a, b) => FEATURED_LANG_ORDER.indexOf(a) - FEATURED_LANG_ORDER.indexOf(b),
  );
  const langs = ordered.map((lang) => {
    const config = LANGUAGES[lang];
    const tutorials = getAllTutorials(lang);
    const minutes = tutorials.reduce((sum, t) => sum + t.estimatedMinutes, 0);
    return {
      lang,
      name: config.name,
      lessons: getTotalLessonCount(lang),
      topicCount: tutorials.length,
      hours: Math.max(1, Math.round(minutes / 60)),
      ...LANG_META[lang],
    };
  });

  const courses = [
    { lang: "html", name: "HTML", tagline: "Build a web page and see your changes as you go." },
    { lang: "fastapi", name: "FastAPI", tagline: "Learn to build a REST API with Python." },
  ] as const;
  const extra = courses.reduce((sum, course) => sum + courseLessons[course.lang].length, 0);
  const totals = {
    topics: langs.reduce((s, l) => s + l.topicCount, extra),
    lessons: langs.reduce((s, l) => s + l.lessons, extra),
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${APP_NAME} Coding Tutorials`,
    description: "Free interactive coding tutorials including HTML and FastAPI with live code, instant feedback, and saved progress.",
    url: absoluteUrl("/tutorial"),
    isPartOf: { "@type": "WebSite", name: APP_NAME, url: BASE_URL },
    about: buildOrganizationJsonLd(),
    mainEntity: {
      "@type": "ItemList",
      itemListElement: [...courses, ...langs].map((entry, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `${entry.name} Tutorials`,
        description: entry.tagline,
        url: absoluteUrl(`/tutorial/${entry.lang}`),
      })),
    },
  };

  return (
    <div className="min-h-screen bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <header className="relative isolate overflow-hidden border-b border-zinc-100">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="bg-grid-fade-light absolute inset-0" />
          <div className="absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(99,102,241,0.14),transparent)]" />
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20">
          <p className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-gradient-to-r from-indigo-50 to-fuchsia-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">
            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500" />
            All tutorials · 100% free
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-black tracking-tight text-zinc-900 sm:text-5xl">
            Pick a course.{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
              Start coding in seconds.
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
            Build web pages with HTML, write programs and create APIs with FastAPI. Practice in your browser with instant
            feedback, and your progress is saved when you sign in.
          </p>
          <dl className="mt-8 grid max-w-xl grid-cols-3 gap-3">
            {[
              { label: "Courses", value: String(langs.length + courses.length) },
              { label: "Topics", value: String(totals.topics) },
              { label: "Lessons", value: `${totals.lessons}+` },
            ].map((s) => (
              <div key={s.label} className="flex flex-col-reverse justify-end rounded-2xl border border-zinc-200/80 bg-white/80 px-4 py-3 shadow-sm backdrop-blur">
                <dt className="text-xs font-medium text-zinc-500">{s.label}</dt>
                <dd className="text-2xl font-black tracking-tight text-zinc-900">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {/* ── Language groups ──────────────────────────────────────────────── */}
      <div className="mx-auto max-w-6xl space-y-14 px-4 py-14 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {courses.map(course => (
            <Link key={course.lang} href={`/tutorial/${course.lang}`} className="rounded-2xl border border-teal-200 bg-teal-50 p-6 text-teal-950 hover:bg-teal-100">
              <h2 className="text-xl font-bold">{course.name} Tutorial →</h2>
              <p className="mt-1 text-sm">{course.tagline}</p>
            </Link>
          ))}
        </div>
        {GROUPS.map((group) => {
          const items = langs.filter((l) => l.level === group.level);
          if (items.length === 0) return null;
          return (
            <section key={group.level} aria-labelledby={`group-${group.level}`}>
              <h2 id={`group-${group.level}`} className="text-2xl font-black tracking-tight text-zinc-900">
                {group.title}
              </h2>
              <p className="mt-1 text-sm text-zinc-600">{group.subtitle}</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((l) => (
                  <LanguageCard key={l.lang} {...l} />
                ))}
              </div>
            </section>
          );
        })}

        {/* ── Not sure? ─────────────────────────────────────────────────── */}
        <section className="relative isolate overflow-hidden rounded-3xl bg-zinc-950 px-6 py-10 text-center text-white sm:px-10">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -left-1/4 -top-1/2 h-[140%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(99,102,241,0.45),transparent)]" />
            <div className="absolute -bottom-1/2 -right-1/4 h-[140%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(217,70,239,0.35),transparent)]" />
            <div className="bg-grid-fade absolute inset-0" />
          </div>
          <h2 className="text-2xl font-black tracking-tight sm:text-3xl">Not sure where to start?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-zinc-300 sm:text-base">
            Python is the friendliest first language. Pick JavaScript if you want to build for the web, or Go for
            backend services. You can switch any time — your progress in each track is kept.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/tutorial/python"
              className="rounded-2xl bg-white px-6 py-3 text-sm font-bold text-zinc-900 shadow-[0_0_40px_-10px_rgba(255,255,255,0.7)] transition-all hover:-translate-y-0.5"
            >
              Start with Python →
            </Link>
            <Link
              href="/tutorial/javascript"
              className="rounded-2xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white/10"
            >
              JavaScript
            </Link>
            <Link
              href="/tutorial/go"
              className="rounded-2xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white/10"
            >
              Go
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

function LanguageCard({
  lang,
  name,
  tagline,
  topicCount,
  lessons,
  hours,
}: {
  lang: SupportedLanguage;
  name: string;
  tagline: string;
  topicCount: number;
  lessons: number;
  hours: number;
}) {
  const accent = LANG_ACCENTS[lang];
  return (
    <Link
      href={`/tutorial/${lang}`}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-300/50"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-40 transition-all duration-500 group-hover:scale-125 group-hover:opacity-80"
        style={{ background: `radial-gradient(circle, ${accent.glow}, transparent 70%)` }}
      />
      <span
        className={`relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${accent.gradient} text-3xl shadow-lg transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110`}
      >
        <span className="drop-shadow-sm">{getLangIcon(lang)}</span>
      </span>
      <h3 className="relative mt-5 text-xl font-black tracking-tight text-zinc-900">{name}</h3>
      <p className="relative mt-1 text-sm leading-relaxed text-zinc-600">{tagline}</p>
      <div className="relative mt-6 flex items-center justify-between border-t border-zinc-100 pt-4">
        <span className="text-xs font-semibold text-zinc-600">
          {topicCount} topics · {lessons} lessons · ~{hours}h
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 transition-all duration-300 group-hover:bg-zinc-900 group-hover:text-white">
          <span aria-hidden>→</span>
          <span className="sr-only">Start {name}</span>
        </span>
      </div>
    </Link>
  );
}

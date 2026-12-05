import Link from "next/link";
import { getLangIcon, LANGUAGE_TAGLINES } from "@/lib/languages/icons";
import { getTotalLessonCount } from "@/lib/tutorial-steps";
import { tutorialLangUrl } from "@/lib/urls";
import { getAllTutorials } from "@/lib/tutorials";
import type { PopularLanguage } from "@/lib/db/home-popular";
import type { SupportedLanguage } from "@/lib/languages/types";
import SectionHeading from "./SectionHeading";
import { FEATURED_LANG_ORDER, LANG_ACCENTS, STARTER_LABELS } from "./lang-accents";

interface Props {
  languages: PopularLanguage[];
  /** compact=true shows 3 cards — used on the logged-in homepage */
  compact?: boolean;
}

export default function TrendingSection({ languages, compact = false }: Props) {
  if (languages.length === 0) return null;

  const rank = (slug: string) => {
    const i = FEATURED_LANG_ORDER.indexOf(slug as SupportedLanguage);
    return i === -1 ? 99 : i;
  };
  const sorted = [...languages].sort((a, b) => rank(a.slug) - rank(b.slug));
  const shown = sorted.slice(0, compact ? 3 : 9);

  return (
    <section aria-labelledby="tutorials-heading">
      {compact ? (
        <h2 id="tutorials-heading" className="mb-5 text-2xl font-black tracking-tight text-zinc-900">
          More tracks to explore
        </h2>
      ) : (
        <SectionHeading
          id="tutorials-heading"
          eyebrow="Choose your track"
          title="9 languages. One playground."
          subtitle="Every track is a structured path of short, hands-on lessons. Start anywhere — switch anytime."
        />
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((lang, idx) => {
          const slug = lang.slug as SupportedLanguage;
          const accent = LANG_ACCENTS[slug] ?? LANG_ACCENTS.python;
          const tutorials = getAllTutorials(slug);
          const lessons = getTotalLessonCount(slug);
          const hours = Math.max(1, Math.round(tutorials.reduce((s, t) => s + t.estimatedMinutes, 0) / 60));
          const isTopPick = !compact && idx === 0;

          return (
            <Link
              key={lang.slug}
              href={tutorialLangUrl(lang.slug)}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-2xl hover:shadow-zinc-300/50"
            >
              {/* Gradient border on hover */}
              <span
                aria-hidden
                className={`pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br ${accent.gradient} opacity-0 transition-opacity duration-300 [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] p-[1.5px] group-hover:opacity-100`}
              />
              {/* Soft colour glow */}
              <span
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-40 transition-all duration-500 group-hover:scale-125 group-hover:opacity-80"
                style={{ background: `radial-gradient(circle, ${accent.glow}, transparent 70%)` }}
              />

              <div className="relative flex items-start justify-between gap-3">
                <span
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${accent.gradient} text-3xl shadow-lg transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110`}
                >
                  <span className="drop-shadow-sm">{getLangIcon(lang.slug)}</span>
                </span>
                {isTopPick && (
                  <span className="rounded-full bg-zinc-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                    Top pick
                  </span>
                )}
              </div>

              <h3 className="relative mt-5 text-xl font-black tracking-tight text-zinc-900">
                {lang.name}
              </h3>
              <p className={`relative mt-1 text-xs font-bold uppercase tracking-[0.14em] ${accent.text}`}>
                {STARTER_LABELS[slug] ?? "Structured track"}
              </p>
              <p className="relative mt-3 text-sm leading-relaxed text-zinc-500">
                {LANGUAGE_TAGLINES[slug]}
              </p>

              <div className="relative mt-6 flex items-center justify-between border-t border-zinc-100 pt-4">
                <span className="text-xs font-semibold text-zinc-500">
                  {tutorials.length} topics · {lessons} lessons · ~{hours}h
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 transition-all duration-300 group-hover:bg-zinc-900 group-hover:text-white">
                  <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {!compact && (
        <div className="mt-10 text-center">
          <Link
            href="/tutorial"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-6 py-3 text-sm font-bold text-zinc-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md"
          >
            See every tutorial
            <span aria-hidden>→</span>
          </Link>
        </div>
      )}
    </section>
  );
}

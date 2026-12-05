import Link from "next/link";
import { LANGUAGES } from "@/lib/languages/registry";
import { LANG_ICONS, LANGUAGE_TAGLINES } from "@/lib/languages/icons";
import { tutorialLangUrl } from "@/lib/urls";
import { FEATURED_LANG_ORDER } from "./lang-accents";

/**
 * Infinite, pausable ribbon of language chips. The first copy is real links
 * (crawlable internal links to every track); the second copy exists only to
 * make the loop seamless and is hidden from assistive tech and tab order.
 */
export default function LanguageMarquee() {
  const items = FEATURED_LANG_ORDER.map((slug) => ({
    slug,
    name: LANGUAGES[slug].name,
    icon: LANG_ICONS[slug],
    tagline: LANGUAGE_TAGLINES[slug],
  }));

  const chip = (item: (typeof items)[number], hidden: boolean) => (
    <Link
      key={`${item.slug}-${hidden ? "b" : "a"}`}
      href={tutorialLangUrl(item.slug)}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className="group flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3 text-white transition-colors hover:border-white/25 hover:bg-white/[0.08]"
    >
      <span className="text-2xl transition-transform duration-300 group-hover:scale-125">{item.icon}</span>
      <span className="flex flex-col leading-tight">
        <span className="text-sm font-bold">{item.name}</span>
        <span className="text-xs text-zinc-400">{item.tagline}</span>
      </span>
    </Link>
  );

  return (
    <nav aria-label="Programming languages" className="relative border-y border-white/5 bg-zinc-950 py-6">
      <div
        className="group/marquee flex overflow-hidden"
        style={{
          maskImage: "linear-gradient(to right, transparent, #000 10%, #000 90%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, #000 10%, #000 90%, transparent)",
        }}
      >
        <div className="flex w-max animate-marquee gap-4 pr-4 group-hover/marquee:[animation-play-state:paused] group-focus-within/marquee:[animation-play-state:paused]">
          {items.map((i) => chip(i, false))}
          {items.map((i) => chip(i, true))}
        </div>
      </div>
    </nav>
  );
}

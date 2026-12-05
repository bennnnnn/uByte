import type { Metadata } from "next";
import { Suspense } from "react";
import { unstable_rethrow } from "next/navigation";
import { getTotalLessonCount } from "@/lib/tutorial-steps";
import { ALL_LANGUAGE_KEYS } from "@/lib/languages/registry";
import { getPopularLanguages, getFallbackPopularLanguages } from "@/lib/db/home-popular";
import { resolveHomeContinue } from "@/lib/retention-home";
import {
  absoluteUrl,
  SITE_KEYWORDS,
  SITE_DESCRIPTION,
  buildSiteSearchJsonLd,
  buildOrganizationJsonLd,
  buildFaqJsonLd,
  buildCourseListJsonLd,
} from "@/lib/seo";
import { tutorialLangUrl } from "@/lib/urls";
import { getCurrentUser } from "@/lib/auth";
import { APP_NAME } from "@/lib/constants";
import type { SupportedLanguage } from "@/lib/languages/types";
import HomeHero from "@/components/home/HomeHero";
import LanguageMarquee from "@/components/home/LanguageMarquee";
import FeatureBento from "@/components/home/FeatureBento";
import StepsSection from "@/components/home/StepsSection";
import TrendingSection from "@/components/home/TrendingSection";
import HomeFaq, { HOME_FAQ } from "@/components/home/HomeFaq";
import FinalCta from "@/components/home/FinalCta";
import ContinueBanner from "@/components/ContinueBanner";
import StrugglePracticeSection from "@/components/home/StrugglePracticeSection";
import GoogleOAuthError from "@/components/GoogleOAuthError";
import FadeInSection from "@/components/home/FadeInSection";

const HOME_TITLE = "uByte — Learn to Code Free with Interactive Tutorials";
const HOME_SHARE_DESCRIPTION =
  "Free, interactive coding tutorials in 9 languages. Write and run real code in your browser — no setup, instant feedback, 100% free.";

export const metadata: Metadata = {
  // `absolute` bypasses the "%s | uByte" template so the brand isn't repeated.
  title: { absolute: HOME_TITLE },
  description: SITE_DESCRIPTION,
  keywords: [...SITE_KEYWORDS],
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_SHARE_DESCRIPTION,
    type: "website",
    siteName: APP_NAME,
    locale: "en_US",
    url: absoluteUrl("/"),
    images: [
      {
        url: absoluteUrl("/opengraph-image"),
        width: 1200,
        height: 630,
        alt: "uByte — Learn to code for free with interactive tutorials",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_SHARE_DESCRIPTION,
    images: [absoluteUrl("/opengraph-image")],
  },
};

export default async function Home() {
  const [user, popularLanguages] = await Promise.all([
    // getCurrentUser() hits the DB for signed-in visitors (token-version check).
    // If the DB is down, render the guest homepage instead of a 500.
    getCurrentUser().catch((err) => {
      unstable_rethrow(err); // never swallow Next.js dynamic-rendering signals (cookies())
      console.error("[home] getCurrentUser failed; rendering guest view", err);
      return null;
    }),
    // Learner counts only affect ordering — never let a DB hiccup take down the homepage.
    getPopularLanguages().catch(() => []),
  ]);

  let leftOff: { href: string; label: string } | null = null;
  let continueLang: SupportedLanguage = "go";
  let continueTutorialList: { slug: string; title: string }[] = [];
  let struggleCards: { href: string; langLabel: string; line1: string }[] = [];

  if (user) {
    try {
      const resolved = await resolveHomeContinue(user.userId);
      leftOff = resolved.leftOff;
      continueLang = resolved.continueLang;
      continueTutorialList = resolved.continueTutorialList;
      struggleCards = resolved.struggleCards;
    } catch (err) {
      unstable_rethrow(err);
      // "Continue where you left off" is a nicety — skip it if the DB is unavailable.
      console.error("[home] resolveHomeContinue failed; omitting continue section", err);
    }
  }

  const totalLessonCount = ALL_LANGUAGE_KEYS.reduce(
    (sum, lang) => sum + getTotalLessonCount(lang),
    0
  );

  const popularLangs = getFallbackPopularLanguages()
    .map((lang) => popularLanguages.find((p) => p.slug === lang.slug) ?? lang)
    .sort((a, b) => b.learnerCount - a.learnerCount);

  const jsonLd = [
    buildSiteSearchJsonLd(),
    buildOrganizationJsonLd(),
    buildCourseListJsonLd("Free programming courses", ALL_LANGUAGE_KEYS.map(tutorialLangUrl)),
    // FAQ is only rendered for guests — keep markup in sync with visible content.
    ...(user ? [] : [buildFaqJsonLd(HOME_FAQ)]),
  ];

  return (
    <div className="min-h-0 flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Suspense>
        <GoogleOAuthError />
      </Suspense>

      <HomeHero
        totalLessons={totalLessonCount}
        leftOff={leftOff}
        continueLang={continueLang}
        serverUserName={user?.name ?? null}
      />

      {user ? (
        <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
          {struggleCards.length > 0 && <StrugglePracticeSection cards={struggleCards} />}

          {leftOff && continueTutorialList.length > 0 && (
            <section>
              <div className="mb-4">
                <p className="mb-0.5 text-xs font-bold uppercase tracking-widest text-indigo-600">
                  Your active track
                </p>
                <h2 className="text-2xl font-black tracking-tight text-zinc-900">
                  Keep the momentum going
                </h2>
              </div>
              <ContinueBanner lang={continueLang} tutorials={continueTutorialList} />
            </section>
          )}

          <TrendingSection languages={popularLangs} compact />
        </div>
      ) : (
        <>
          <LanguageMarquee />

          <div className="relative isolate overflow-hidden">
            {/* soft ambient colour behind the light sections */}
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
              <div className="absolute left-1/2 top-[8%] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(99,102,241,0.10),transparent)]" />
              <div className="absolute right-0 top-[45%] h-[500px] w-[700px] rounded-full bg-[radial-gradient(closest-side,rgba(217,70,239,0.08),transparent)]" />
              <div className="absolute left-0 top-[70%] h-[500px] w-[700px] rounded-full bg-[radial-gradient(closest-side,rgba(34,211,238,0.08),transparent)]" />
            </div>

            <div className="mx-auto max-w-6xl space-y-28 px-4 py-24 sm:px-6 lg:px-8">
              <FadeInSection>
                <FeatureBento />
              </FadeInSection>

              <FadeInSection>
                <StepsSection />
              </FadeInSection>

              <FadeInSection>
                <TrendingSection languages={popularLangs} />
              </FadeInSection>

              <FadeInSection>
                <HomeFaq />
              </FadeInSection>

              <FadeInSection>
                <FinalCta />
              </FadeInSection>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

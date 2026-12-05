import { APP_NAME, BASE_URL } from "./constants";

type BreadcrumbItem = { name: string; path: string };
type FaqItem = { question: string; answer: string };

const baseUrl = BASE_URL.replace(/\/$/, "");

/**
 * Concise, deduplicated keywords for `<meta name="keywords">`.
 * Avoids repetitive or “comparison spam” phrases that add no crawl value.
 */
export const SITE_KEYWORDS = [
  "uByte",
  "interactive coding tutorials",
  "learn to code online",
  "learn programming free",
  "programming tutorials",
  "coding tutorials",
  "browser code editor",
  "run code in browser",
  "Go programming tutorial",
  "Python tutorial online",
  "JavaScript tutorial",
  "TypeScript tutorial",
  "Java tutorial",
  "Rust tutorial",
  "C++ tutorial",
  "C# tutorial",
  "SQL tutorial",
  "interactive programming lessons",
  "free coding lessons",
  "free coding course",
  "learn to code for free",
  "coding for beginners",
  "online programming course",
  "online code playground",
];

/** Short, keyword-rich default description used across metadata + JSON-LD. */
export const SITE_DESCRIPTION =
  "Learn to code for free with interactive tutorials in Python, JavaScript, Go, TypeScript, SQL, Java, Rust, C++ and C#. Write and run real code in your browser — no setup, instant feedback, free AI hints.";

/** Logo used in structured data (PNG, square, crawlable). */
export const SITE_LOGO_PATH = "/api/pwa-icon?size=512";

export function absoluteUrl(path = "/"): string {
  if (!path || path === "/") return baseUrl;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Canonical site origin (no trailing slash), safe for `metadataBase`. */
export function siteOrigin(): string {
  return baseUrl;
}

/** Hostname only (e.g. `www.ubyte.dev`) for `robots.txt` `Host:` when supported. */
export function siteHost(): string {
  try {
    return new URL(baseUrl).host;
  } catch {
    return "www.ubyte.dev";
  }
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildFaqJsonLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildSiteSearchJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: APP_NAME,
    url: absoluteUrl("/"),
    potentialAction: {
      "@type": "SearchAction",
      target: `${absoluteUrl("/search")}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: APP_NAME,
    url: absoluteUrl("/"),
    logo: absoluteUrl(SITE_LOGO_PATH),
    sameAs: [],
    description: SITE_DESCRIPTION,
  };
}

export function buildCourseJsonLd({
  name,
  description,
  url,
  lessonCount,
}: {
  name: string;
  description: string;
  url: string;
  lessonCount?: number;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name,
    description,
    url: absoluteUrl(url),
    inLanguage: "en",
    isAccessibleForFree: true,
    educationalLevel: "Beginner",
    provider: {
      "@type": "Organization",
      name: APP_NAME,
      url: absoluteUrl("/"),
      sameAs: absoluteUrl("/"),
    },
    offers: {
      "@type": "Offer",
      category: "Free",
      price: 0,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      ...(lessonCount !== undefined && { courseWorkload: `PT${Math.ceil(lessonCount * 5)}M` }),
    },
  };
}

export function buildArticleJsonLd({
  headline,
  description,
  url,
  datePublished,
  dateModified,
  image,
}: {
  headline: string;
  description: string;
  url: string;
  datePublished?: string;
  dateModified?: string;
  image?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    url: absoluteUrl(url),
    ...(datePublished && { datePublished }),
    ...(dateModified && { dateModified }),
    ...(image && { image }),
    author: {
      "@type": "Organization",
      name: APP_NAME,
      url: absoluteUrl("/"),
    },
    publisher: {
      "@type": "Organization",
      name: APP_NAME,
      url: absoluteUrl("/"),
      logo: { "@type": "ImageObject", url: absoluteUrl(SITE_LOGO_PATH) },
    },
  };
}

/** ItemList of courses — lets search engines understand the catalog on a hub page. */
export function buildCourseListJsonLd(
  courses: { name: string; description: string; url: string; lessonCount?: number }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: courses.map((c, i) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { ["@context"]: _ctx, ...course } = buildCourseJsonLd(c);
      return { "@type": "ListItem", position: i + 1, item: course };
    }),
  };
}

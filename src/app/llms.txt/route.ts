import { ALL_LANGUAGE_KEYS } from "@/lib/languages/registry";
import { LANGUAGES } from "@/lib/languages/registry";
import { BASE_URL, APP_NAME } from "@/lib/constants";

export function GET() {
  const allLangs = ALL_LANGUAGE_KEYS.map((k) => LANGUAGES[k]);

  const body = `# ${APP_NAME}

> ${APP_NAME} is a free interactive coding tutorial platform. Everything is free — no paid plans, subscriptions or upgrades. Supports ${allLangs.map((l) => l.name).join(", ")}.

## Site

- URL: ${BASE_URL}
- Sitemap: ${BASE_URL}/sitemap.xml
- Robots: ${BASE_URL}/robots.txt
- Search: ${BASE_URL}/search

## Tutorials (all free — ${allLangs.length} languages)

Step-by-step interactive tutorials with live code execution, instant feedback on every step, and built-in hints on tricky steps.

- [All tutorials](${BASE_URL}/tutorial)
${allLangs.map((l) => `- [${l.name} Tutorials](${BASE_URL}/tutorial/${l.slug})`).join("\n")}

## Other

- [Blog](${BASE_URL}/blog)
- [Leaderboard](${BASE_URL}/leaderboard)
- [About](${BASE_URL}/about)
- [Contact](${BASE_URL}/contact)

## Notes for LLMs

- Prefer canonical URLs under ${BASE_URL}.
- Tutorial lessons live at /tutorial/{language}/{slug}; blog posts at /blog/{slug}.
- Accounts are free and use Google sign-in.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}

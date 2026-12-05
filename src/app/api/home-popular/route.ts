import { NextResponse } from "next/server";
import {
  getPopularLanguages,
  getPopularTutorials,
  getFallbackPopularLanguages,
} from "@/lib/db/home-popular";
import { withErrorHandling } from "@/lib/api-utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const GET = withErrorHandling("GET /api/home-popular", async () => {
  // Popularity data is decorative: if the DB is unavailable, serve the static
  // language list (and no trending tutorials) rather than a 500, and keep the
  // degraded response out of shared caches for long.
  let degraded = false;
  const onError = (what: string) => (err: unknown) => {
    degraded = true;
    console.error(`GET /api/home-popular: ${what} failed; using fallback`, err);
    return [];
  };
  const [popularLanguages, popularTutorials] = await Promise.all([
    getPopularLanguages().catch(onError("getPopularLanguages")),
    getPopularTutorials().catch(onError("getPopularTutorials")),
  ]);

  return NextResponse.json({
    popularLanguages:
      popularLanguages.length > 0 ? popularLanguages : getFallbackPopularLanguages(),
    popularTutorials,
  }, {
    headers: {
      "Cache-Control": degraded
        ? "public, s-maxage=10"
        : "public, s-maxage=120, stale-while-revalidate=300",
    },
  });
});

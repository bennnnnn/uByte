/**
 * Public stats endpoint — lightweight social-proof numbers for marketing surfaces.
 * Returns user count, rounded to nearest hundred for a cleaner display.
 * No auth required; cached for 10 minutes on the CDN.
 */
import { NextResponse } from "next/server";
import { getTotalUserCount } from "@/lib/db";
import { withErrorHandling } from "@/lib/api-utils";

export const revalidate = 600; // 10-min CDN cache

export const GET = withErrorHandling("GET /api/stats/public", async () => {
  try {
    const count = await getTotalUserCount();
    // Round down to nearest 100 so the number never oversells
    const rounded = Math.max(Math.floor(count / 100) * 100, 100);
    return NextResponse.json({ userCount: rounded }, {
      headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" },
    });
  } catch {
    // Return a safe fallback rather than a 500 — this is non-critical social proof data
    return NextResponse.json({ userCount: 0 });
  }
});

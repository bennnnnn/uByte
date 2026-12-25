import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getProgress, markComplete, markIncomplete, addXp, logActivity, updateStreak, getUserById, addStreakFreeze } from "@/lib/db";
import { createNotification } from "@/lib/db/notifications";
import { checkBadges, BADGE_MAP } from "@/lib/badges";
import { withErrorHandling, protectedRoute, parseJsonBody } from "@/lib/api-utils";
import { progressBodySchema } from "@/lib/api-schemas";
import { getAllTutorials } from "@/lib/tutorials";
import { getAllStepsForLanguage } from "@/lib/tutorial-steps";
import { courseLessons } from "@/lib/course-lessons";
import { isCourse } from "@/lib/courses";
import { resolveLanguage } from "@/lib/languages/registry";

/**
 * Returns true when the given slug corresponds to a real tutorial for the language.
 *
 * Tries MDX file scan first (getAllTutorials). If that returns empty — e.g. because
 * content/ is not accessible in this serverless invocation — falls back to the
 * TS-defined step map so legitimate saves are never silently blocked.
 */
function isKnownTutorial(slug: string, language: string): boolean {
  if (isCourse(language)) return courseLessons[language].some(lesson => lesson.slug === slug);
  const mdxTutorials = getAllTutorials(language as Parameters<typeof getAllTutorials>[0]);
  if (mdxTutorials.length > 0) {
    return mdxTutorials.some((t) => t.slug === slug);
  }
  // MDX scan returned nothing — fall back to TS step definitions
  const stepsMap = getAllStepsForLanguage(language as Parameters<typeof getAllStepsForLanguage>[0]);
  return slug in stepsMap;
}

export const GET = withErrorHandling("GET /api/progress", async (request: NextRequest) => {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ progress: [] });
  }
  const lang = request.nextUrl.searchParams.get("lang") ?? "go";
  const progress = await getProgress(user.userId, lang);
  return NextResponse.json({ progress });
});

export const POST = withErrorHandling(
  "POST /api/progress",
  protectedRoute({ rateLimitKey: "progress:post", rateLimitMax: 60 }, async (request, user) => {
  const parsed = await parseJsonBody(request, progressBodySchema);
  if (parsed.error) return parsed.error;

  const { slug, completed, lang = "go" } = parsed.data;
  const language = isCourse(lang) ? lang : resolveLanguage(lang);

  // Validate that the slug corresponds to a real tutorial.
  // Falls back to TS step definitions when MDX files aren't accessible (serverless cold start).
  if (!isKnownTutorial(slug, language)) {
    return NextResponse.json({ error: "Unknown tutorial" }, { status: 400 });
  }

  const events: { type: string; message: string }[] = [];

  if (isCourse(language) && !completed) {
    return NextResponse.json({ error: "Course completions are permanent" }, { status: 400 });
  }

  if (completed) {
    // Award XP only to the request that inserted the completion.
    const inserted = await markComplete(user.userId, slug, language);
    if (inserted) {
      const today = new Date().toISOString().slice(0, 10);
      const [, , dbUserBefore, streakResult] = await Promise.all([
        addXp(user.userId, 10),
        logActivity(user.userId, "complete", slug),
        getUserById(user.userId),
        updateStreak(user.userId),
      ]);
      const { streak_days, freeze_used } = streakResult;
      const isSpeedster = dbUserBefore?.created_at?.startsWith(today) ?? false;

      if (freeze_used) {
        events.push({ type: "freeze_used", message: "Streak freeze used — your streak is safe! 🛡️" });
        createNotification(user.userId, "info", "Streak Freeze Used 🛡️", "You missed a day but your streak freeze saved you! Keep going.").catch(() => {});
      }

      const newBadges = await checkBadges(user.userId, {
        streakDays: streak_days,
        justCompletedSlug: slug,
        speedster: isSpeedster,
        language: isCourse(language) ? undefined : language,
      });
      for (const key of newBadges) {
        const badge = BADGE_MAP[key];
        if (badge) await addXp(user.userId, badge.xpReward);
      }

      if (streak_days > 0 && streak_days % 7 === 0) {
        await addStreakFreeze(user.userId);
        events.push({ type: "freeze_earned", message: `🛡️ Streak freeze earned! ${streak_days}-day streak milestone reached.` });
        createNotification(user.userId, "success", `Streak Freeze Earned! 🛡️`, `You hit a ${streak_days}-day streak — a freeze shield has been added to your account.`).catch(() => {});
      }
    }
  } else {
    await markIncomplete(user.userId, slug, language);
  }

  const progress = await getProgress(user.userId, language);
  return NextResponse.json({ progress, events });
  }),
);

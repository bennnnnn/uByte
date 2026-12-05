import { NextRequest, NextResponse } from "next/server";
import {
  getUserByEmail,
  getUserByGoogleId,
  createUserWithGoogle,
  linkGoogleId,
  logActivity,
  markEmailVerified,
  updateStreak,
} from "@/lib/db";
import { signToken, setAuthCookie } from "@/lib/auth";
import { setCsrfCookie } from "@/lib/csrf";
import { withErrorHandling } from "@/lib/api-utils";
import { sendGoogleLinkedEmail, sendWelcomeEmail } from "@/lib/email";
import { createNotification } from "@/lib/db/notifications";
import { isFeatureEnabled } from "@/lib/db/site-settings";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;

/** POST: sign in or sign up with a Google ID token (from One Tap or Sign in with Google button). */
export const POST = withErrorHandling("POST /api/auth/google-id-token", async (request: NextRequest) => {
  const ip = getClientIp(request.headers);
  const { limited, retryAfter } = await checkRateLimit(`google-auth:${ip}`, 10, 60_000);
  if (limited) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  if (!GOOGLE_CLIENT_ID) {
    return NextResponse.json({ error: "Google sign-in is not configured" }, { status: 503 });
  }

  let body: { credential?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const credential = body.credential?.trim();
  if (!credential) {
    return NextResponse.json({ error: "Missing credential" }, { status: 400 });
  }

  const tokenRes = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
  );
  if (!tokenRes.ok) {
    return NextResponse.json({ error: "Invalid or expired Google sign-in. Try again." }, { status: 401 });
  }

  let payload: { aud?: string; sub?: string; email?: string; name?: string; email_verified?: string };
  try {
    payload = (await tokenRes.json()) as { aud?: string; sub?: string; email?: string; name?: string; email_verified?: string };
  } catch {
    return NextResponse.json({ error: "Invalid Google response" }, { status: 401 });
  }

  if (payload.aud !== GOOGLE_CLIENT_ID) {
    return NextResponse.json({ error: "Invalid client" }, { status: 401 });
  }

  if (payload.email_verified !== "true") {
    return NextResponse.json({ error: "Google email is not verified. Please verify your Google account email first." }, { status: 400 });
  }

  const googleId = payload.sub;
  const email = payload.email;
  const name = payload.name ?? email?.split("@")[0] ?? "User";

  if (!googleId || !email) {
    return NextResponse.json({ error: "Google did not provide email. Try again." }, { status: 400 });
  }

  let user = await getUserByGoogleId(googleId);
  let isNewUser = false;
  if (!user) {
    const existing = await getUserByEmail(email);
    if (existing) {
      const link = await linkGoogleId(existing.id, googleId);
      if (link === "conflict") {
        return NextResponse.json(
          {
            error:
              "This Google account is already linked to another uByte profile, or your profile is linked to a different Google account. Contact support if you need help.",
          },
          { status: 409 },
        );
      }
      user = existing;
      try {
        if (link === "linked") {
          await sendGoogleLinkedEmail(user.email, user.name);
        }
      } catch {
        /* non-critical */
      }
    } else {
      // Admin "Registration open" switch: Google is the only way to sign up.
      if (!(await isFeatureEnabled("registration_open"))) {
        return NextResponse.json(
          { error: "New sign-ups are paused right now. Please check back soon." },
          { status: 403 },
        );
      }
      user = await createUserWithGoogle(name, email, googleId);
      isNewUser = true;
    }
  }

  // Google verified this email address (same as the account email) — legacy email/password accounts that never
  // confirmed their address are now treated as verified (sign-in is Google-only).
  if (user.email_verified !== 1 && user.email.toLowerCase() === email.toLowerCase()) {
    try {
      await markEmailVerified(user.id);
      user = { ...user, email_verified: 1 };
    } catch (err) {
      console.error("[google-auth] Failed to mark email verified:", err);
    }
  }

  if (isNewUser) {
    try {
      await sendWelcomeEmail(user.email, user.name);
    } catch (err) {
      console.error("[google-id-token] Welcome email failed:", err);
    }
    createNotification(
      user.id,
      "success",
      "Welcome to uByte! 🎉",
      "Your account is ready. Start with a tutorial — your progress, XP and streak are saved automatically.",
      "/tutorial/go"
    ).catch(() => {});
  }

  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    return NextResponse.json(
      { error: "Account temporarily locked. Please contact support if this is unexpected." },
      { status: 423 }
    );
  }

  const token = await signToken({
    userId: user.id,
    email: user.email,
    name: user.name,
    tokenVersion: user.token_version ?? 0,
    isAdmin: user.is_admin === 1,
  });
  await setAuthCookie(token);
  await logActivity(user.id, "login_google");
  await updateStreak(user.id);

  const res = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email }, isNewUser });
  setCsrfCookie(res);
  return res;
});

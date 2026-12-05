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
import { buildAuthPageHref, getSafeNextPath, type AuthPageMode } from "@/lib/auth-redirect";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

export const GET = withErrorHandling("GET /api/auth/google/callback", async (request: NextRequest) => {
  const origin = request.nextUrl.origin;
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const storedState = request.cookies.get("oauth_state")?.value;
  const authMode = getOauthMode(request.cookies.get("oauth_mode")?.value);
  const nextPath = getSafeNextPath(request.cookies.get("oauth_next")?.value);
  

  if (!state || !storedState || state !== storedState) {
    return createAuthRedirect(origin, authMode, nextPath, "oauth_invalid_state");
  }

  if (!code) {
    return createAuthRedirect(origin, authMode, nextPath, "oauth_no_code");
  }

  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    return createAuthRedirect(origin, authMode, nextPath, "oauth_not_configured");
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return createAuthRedirect(origin, authMode, nextPath, "oauth_token_failed");
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;

    const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!userInfoRes.ok) {
      return createAuthRedirect(origin, authMode, nextPath, "oauth_userinfo_failed");
    }

    const googleUser = await userInfoRes.json();
    const { sub: googleId, email, name, email_verified } = googleUser;

    if (!googleId || !email) {
      return createAuthRedirect(origin, authMode, nextPath, "oauth_missing_fields");
    }

    if (!email_verified) {
      return createAuthRedirect(origin, authMode, nextPath, "oauth_email_not_verified");
    }

    let user = await getUserByGoogleId(googleId);
    let isNewUser = false;
    if (!user) {
      const existing = await getUserByEmail(email);
      if (existing) {
        const link = await linkGoogleId(existing.id, googleId);
        if (link === "conflict") {
          return createAuthRedirect(origin, authMode, nextPath, "google_account_link_conflict");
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
          return createAuthRedirect(origin, authMode, nextPath, "registration_closed");
        }
        user = await createUserWithGoogle(
          name ?? email.split("@")[0],
          email,
          googleId
        );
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
        console.error("[google/callback] Welcome email failed:", err);
      }
      // In-app welcome notification
      createNotification(
        user.id,
        "success",
        "Welcome to uByte! 🎉",
        "Your account is ready. Start with a tutorial — your progress, XP and streak are saved automatically.",
        "/tutorial/go"
      ).catch(() => {});
    }

    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      return createAuthRedirect(origin, authMode, nextPath, "account_locked");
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

    const destination = isNewUser
      ? `/onboarding${nextPath !== "/" ? `?next=${encodeURIComponent(nextPath)}` : ""}`
      : nextPath;
    const response = NextResponse.redirect(`${origin}${destination}`);
    clearOauthFlowCookies(response);
    setCsrfCookie(response);
    return response;
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return createAuthRedirect(origin, authMode, nextPath, "oauth_failed");
  }
});

function getOauthMode(value: string | undefined): AuthPageMode {
  return value === "signup" ? "signup" : "login";
}

function clearOauthFlowCookies(response: NextResponse) {
  response.cookies.delete("oauth_state");
  response.cookies.delete("oauth_mode");
  response.cookies.delete("oauth_next");
}

function createAuthRedirect(
  origin: string,
  mode: AuthPageMode,
  nextPath: string,
  error: string
) {
  const redirectUrl = new URL(`${origin}${buildAuthPageHref(mode, nextPath)}`);
  redirectUrl.searchParams.set("error", error);
  const response = NextResponse.redirect(redirectUrl);
  clearOauthFlowCookies(response);
  return response;
}

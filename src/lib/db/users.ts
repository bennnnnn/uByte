import { getSql } from "./client";
import type { User } from "./types";
import { hashToken } from "@/lib/token-security";
import { invalidateCachedUserAuth } from "@/lib/auth-session-cache";

const EMAIL_VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

async function ensureOnboardingGoalColumn(): Promise<void> {
  /* schema via npm run migrate */
}

export async function setOnboardingGoal(userId: number, goal: string): Promise<void> {
  await ensureOnboardingGoalColumn();
  const sql = getSql();
  await sql`UPDATE users SET onboarding_goal = ${goal} WHERE id = ${userId}`;
}

async function ensureOnboardingLangColumn(): Promise<void> {
  /* schema via npm run migrate */
}

export async function setOnboardingLang(userId: number, lang: string): Promise<void> {
  await ensureOnboardingLangColumn();
  const sql = getSql();
  await sql`UPDATE users SET onboarding_lang = ${lang} WHERE id = ${userId}`;
}

async function ensureEmailVerificationExpiryColumn(): Promise<void> {
  /* schema via npm run migrate */
}

/** Stored in `password_hash` for Google-only signups until the user sets a local password. */
export const GOOGLE_PLACEHOLDER_PASSWORD_HASH = "GOOGLE_OAUTH";

/** True if the user can sign in with email + password (has a real bcrypt hash). */
export function userHasPasswordLogin(passwordHash: string): boolean {
  return passwordHash !== GOOGLE_PLACEHOLDER_PASSWORD_HASH;
}

export async function createUser(name: string, email: string, passwordHash: string): Promise<User> {
  const sql = getSql();
  const [row] = await sql`
    INSERT INTO users (name, email, password_hash)
    VALUES (${name}, ${email}, ${passwordHash})
    RETURNING *
  `;
  return row as User;
}

export async function createUserWithGoogle(name: string, email: string, googleId: string): Promise<User> {
  const sql = getSql();
  const [row] = await sql`
    INSERT INTO users (name, email, password_hash, google_id, email_verified)
    VALUES (${name}, ${email}, ${GOOGLE_PLACEHOLDER_PASSWORD_HASH}, ${googleId}, 1)
    RETURNING *
  `;
  return row as User;
}

export async function getUserByGoogleId(googleId: string): Promise<User | undefined> {
  const sql = getSql();
  const [row] = await sql`SELECT * FROM users WHERE google_id = ${googleId}`;
  return row as User | undefined;
}

export type LinkGoogleIdResult = "linked" | "unchanged" | "conflict";

/**
 * Attach a Google `sub` to a password (or legacy) account after Google proves email ownership.
 * Refuses to clobber another user's google_id or replace an existing different link on this row.
 */
export async function linkGoogleId(userId: number, googleId: string): Promise<LinkGoogleIdResult> {
  const sql = getSql();
  const owner = await getUserByGoogleId(googleId);
  if (owner && owner.id !== userId) return "conflict";

  const me = await getUserById(userId);
  if (!me) return "conflict";
  if (me.google_id === googleId) return "unchanged";
  if (me.google_id) return "conflict";

  await sql`UPDATE users SET google_id = ${googleId} WHERE id = ${userId}`;
  return "linked";
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const sql = getSql();
  const [row] = await sql`SELECT * FROM users WHERE email = ${email}`;
  return row as User | undefined;
}

export async function getUserById(id: number): Promise<User | undefined> {
  const sql = getSql();
  const [row] = await sql`SELECT * FROM users WHERE id = ${id}`;
  return row as User | undefined;
}

export async function updateUserProfile(
  userId: number,
  fields: { name?: string; bio?: string; avatar?: string; theme?: string }
): Promise<void> {
  const sql = getSql();
  // Issue individual updates for each provided field using tagged template
  // literals so all values are properly parameterised by the Neon client.
  const { name, bio, avatar, theme } = fields;
  await Promise.all([
    name    !== undefined ? sql`UPDATE users SET name   = ${name}   WHERE id = ${userId}` : null,
    bio     !== undefined ? sql`UPDATE users SET bio    = ${bio}    WHERE id = ${userId}` : null,
    avatar  !== undefined ? sql`UPDATE users SET avatar = ${avatar} WHERE id = ${userId}` : null,
    theme   !== undefined ? sql`UPDATE users SET theme  = ${theme}  WHERE id = ${userId}` : null,
  ].filter(Boolean));
}

export async function updateUserPassword(userId: number, passwordHash: string): Promise<void> {
  const sql = getSql();
  await sql`UPDATE users SET password_hash = ${passwordHash} WHERE id = ${userId}`;
}

export async function deleteUser(userId: number): Promise<void> {
  const sql = getSql();
  await sql`DELETE FROM users WHERE id = ${userId}`;
}

export async function addXp(userId: number, amount: number): Promise<void> {
  const sql = getSql();
  await sql`UPDATE users SET xp = xp + ${amount} WHERE id = ${userId}`;
}

export async function updateStreak(
  userId: number
): Promise<{ streak_days: number; longest_streak: number; freeze_used?: boolean }> {
  const sql = getSql();
  // Ensure streak_freezes column exists (idempotent migration)
  try {
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS streak_freezes INTEGER NOT NULL DEFAULT 1`;
  } catch { /* ignore */ }

  const user = await getUserById(userId);
  if (!user) return { streak_days: 0, longest_streak: 0 };

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  let streak = user.streak_days;
  let longest = user.longest_streak;
  let freeze_used = false;
  const freezes: number = user.streak_freezes ?? 1;

  if (user.streak_last_date === today) {
    return { streak_days: streak, longest_streak: longest };
  } else if (user.streak_last_date === yesterday) {
    streak += 1;
  } else if (user.streak_last_date === null) {
    // Brand-new user — first ever activity, start at day 1 without touching freezes
    streak = 1;
  } else {
    // Missed a day — try freeze
    if (freezes > 0) {
      freeze_used = true;
      await sql`UPDATE users SET streak_freezes = streak_freezes - 1 WHERE id = ${userId}`;
      // keep streak, just update last date
    } else {
      streak = 1;
    }
  }

  if (streak > longest) longest = streak;

  await sql`
    UPDATE users
    SET streak_days = ${streak}, longest_streak = ${longest},
        streak_last_date = ${today}, last_active_at = NOW()::text
    WHERE id = ${userId}
  `;
  return { streak_days: streak, longest_streak: longest, freeze_used };
}

export async function addStreakFreeze(userId: number): Promise<void> {
  const sql = getSql();
  await sql`UPDATE users SET streak_freezes = LEAST(streak_freezes + 1, 3) WHERE id = ${userId}`;
}

export async function incrementLoginFailure(
  userId: number
): Promise<{ attempts: number; locked: boolean }> {
  const sql = getSql();
  const [row] = await sql`UPDATE users SET failed_login_attempts = failed_login_attempts + 1 WHERE id = ${userId} RETURNING failed_login_attempts`;
  const attempts = (row?.failed_login_attempts as number) ?? 0;

  if (attempts >= 5) {
    const lockedUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    await sql`UPDATE users SET locked_until = ${lockedUntil} WHERE id = ${userId}`;
    return { attempts, locked: true };
  }
  return { attempts, locked: false };
}

export async function resetLoginFailures(userId: number): Promise<void> {
  const sql = getSql();
  await sql`UPDATE users SET failed_login_attempts = 0, locked_until = NULL WHERE id = ${userId}`;
}

export async function isUserLocked(userId: number): Promise<boolean> {
  const sql = getSql();
  const [row] = await sql`SELECT locked_until FROM users WHERE id = ${userId}`;
  if (!row?.locked_until) return false;
  return new Date(row.locked_until as string) > new Date();
}

export async function incrementTokenVersion(userId: number): Promise<number> {
  const sql = getSql();
  const [row] = await sql`UPDATE users SET token_version = token_version + 1 WHERE id = ${userId} RETURNING token_version`;
  invalidateCachedUserAuth(userId);
  return (row?.token_version as number) ?? 0;
}

export async function getPublicProfile(userId: number): Promise<{
  id: number; name: string; avatar: string; bio: string;
  xp: number; streak_days: number; longest_streak: number;
  created_at: string; completed_count: number;
} | null> {
  const sql = getSql();
  const [row] = await sql`
    SELECT
      u.id, u.name, u.avatar, u.bio, u.xp, u.streak_days, u.longest_streak, u.created_at,
      COUNT(p.tutorial_slug)::int AS completed_count
    FROM users u
    LEFT JOIN progress p ON p.user_id = u.id
    WHERE u.id = ${userId}
    GROUP BY u.id
  `;
  if (!row) return null;
  return row as {
    id: number; name: string; avatar: string; bio: string;
    xp: number; streak_days: number; longest_streak: number;
    created_at: string; completed_count: number;
  };
}

export async function getUsersAtRiskOfLosingStreak(): Promise<Pick<User, "id" | "email" | "name" | "streak_days">[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, email, name, streak_days FROM users
    WHERE streak_last_date = CURRENT_DATE - INTERVAL '1 day'
      AND streak_days > 0
      AND email IS NOT NULL
      AND email_verified = 1
      AND COALESCE(email_marketing, 1) = 1
  `;
  return rows as Pick<User, "id" | "email" | "name" | "streak_days">[];
}

export async function createEmailVerificationToken(
  userId: number,
  token: string
): Promise<void> {
  await ensureEmailVerificationExpiryColumn();
  const sql = getSql();
  const tokenHash = await hashToken(token);
  const expiresAt = new Date(Date.now() + EMAIL_VERIFY_TOKEN_TTL_MS).toISOString();
  await sql`
    UPDATE users
    SET email_verification_token = ${tokenHash}, email_verification_expires_at = ${expiresAt}
    WHERE id = ${userId}
  `;
}

export async function verifyEmail(token: string): Promise<User | undefined> {
  await ensureEmailVerificationExpiryColumn();
  const sql = getSql();
  const tokenHash = await hashToken(token);
  const [user] = await sql`
    SELECT * FROM users
    WHERE email_verification_token = ${tokenHash}
      AND email_verified = 0
      AND (
        email_verification_expires_at IS NULL
        OR email_verification_expires_at::timestamptz > NOW()
      )
  `;
  if (!user) return undefined;
  await sql`
    UPDATE users
    SET email_verified = 1, email_verification_token = NULL, email_verification_expires_at = NULL
    WHERE id = ${(user as User).id}
  `;
  return user as User;
}

/** Returns the total number of registered users (for public social-proof stats). */
export async function getTotalUserCount(): Promise<number> {
  const sql = getSql();
  const rows = await sql`SELECT COUNT(*) AS cnt FROM users`;
  return Number(rows[0]?.cnt ?? 0);
}

/** Set a user's marketing email opt-in/out preference. */
export async function setEmailMarketingPreference(userId: number, subscribed: boolean): Promise<void> {
  const sql = getSql();
  await sql`UPDATE users SET email_marketing = ${subscribed ? 1 : 0} WHERE id = ${userId}`;
}

/** Unsubscribe a user from marketing emails by email address (used for one-click unsubscribe). */
export async function unsubscribeByEmail(email: string): Promise<boolean> {
  const sql = getSql();
  const rows = await sql`UPDATE users SET email_marketing = 0 WHERE email = ${email} RETURNING id`;
  return rows.length > 0;
}

/** Persist the ISO-3166-1 alpha-2 country code detected from the user's IP.
 *  Only writes when the stored value differs, avoiding unnecessary DB writes. */
export async function updateUserCountry(userId: number, country: string): Promise<void> {
  const sql = getSql();
  await sql`UPDATE users SET country = ${country} WHERE id = ${userId} AND (country IS NULL OR country != ${country})`;
}

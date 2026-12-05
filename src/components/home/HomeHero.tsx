"use client";

import { useAuth } from "@/components/AuthProvider";
import type { SupportedLanguage } from "@/lib/languages/types";
import GuestHero from "./GuestHero";
import LoggedInHero from "./LoggedInHero";

interface Props {
  totalLessons: number;
  /**
   * Signed-in user's name from the session cookie (null for guests). Lets the
   * server render the right hero so returning users don't see the guest hero
   * flash before client auth resolves.
   */
  serverUserName: string | null;
  /** Last activity link + label from the server */
  leftOff: { href: string; label: string } | null;
  continueLang: SupportedLanguage;
}

export default function HomeHero({
  totalLessons,
  serverUserName,
  leftOff,
  continueLang,
}: Props) {
  const { user, loading, profile, stepCountByLang } = useAuth();

  const clientName = (user as { name?: string } | null)?.name ?? "";
  // Until client auth resolves, trust the server session; afterwards the
  // client is authoritative (e.g. the user logged out in another tab).
  const name = loading ? clientName || serverUserName || "" : clientName;
  const isLoggedIn = !!name;

  const xp = profile?.xp ?? 0;
  const streak = profile?.streak_days ?? 0;
  const totalStepsCompleted = Object.values(stepCountByLang ?? {}).reduce((s, v) => s + v, 0);

  if (isLoggedIn) {
    return (
      <LoggedInHero
        name={name}
        leftOff={leftOff}
        continueLang={continueLang}
        xp={xp}
        streak={streak}
        totalStepsCompleted={totalStepsCompleted}
      />
    );
  }

  return <GuestHero totalLessons={totalLessons} />;
}

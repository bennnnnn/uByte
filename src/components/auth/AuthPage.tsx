"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import GoogleIcon from "@/components/auth/GoogleIcon";
import GoogleOAuthError from "@/components/GoogleOAuthError";
import {
  buildAuthPageHref,
  buildGoogleAuthHref,
  getSafeNextPath,
  type AuthPageMode,
} from "@/lib/auth-redirect";

const SIGNUP_EYEBROW = "Tutorials first";
const LOGIN_EYEBROW = "Welcome back";

const SIGNUP_VALUE_POINTS = [
  "Free lessons across 9 languages",
  "Live code execution right in your browser",
  "Instant feedback on every step",
];

const LOGIN_VALUE_POINTS = [
  "Your XP, streaks, and completed lessons are waiting",
  "Pick up your next tutorial exactly where you left off",
  "One click with Google and you’re back in",
];

const SIGNUP_NEXT_STEPS = [
  "Choose the language you want to start with",
  "Continue with Google, then open your first lesson right away",
  "Keep your progress synced across devices",
];

const LOGIN_QUICK_FACTS = [
  { value: "9", label: "languages ready" },
  { value: "Live", label: "code execution" },
  { value: "Saved", label: "progress & bookmarks" },
];

const GOOGLE_BENEFITS = [
  "No new password to remember",
  "No confirmation email — you’re in right away",
  "Progress, XP, and bookmarks sync across devices",
];

export default function AuthPage({ variant }: { variant: AuthPageMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const nextPath = getSafeNextPath(searchParams.get("next"));
  const googleHref = buildGoogleAuthHref(variant, nextPath);
  const isSignupPage = variant === "signup";

  useEffect(() => {
    if (user) router.replace(nextPath);
  }, [nextPath, router, user]);

  if (user) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" role="status" aria-label="Redirecting…" />
      </div>
    );
  }

  return (
    <div className="min-h-[100svh] text-zinc-950 dark:text-zinc-50">
      <div className="mx-auto grid min-h-[100svh] max-w-6xl gap-6 px-4 py-4 sm:px-5 sm:py-6 lg:grid-cols-[1fr_1.05fr] lg:gap-8 lg:px-8 lg:py-10">
        {/* Desktop / large tablet only — phones stay on the form column */}
        <section className="hidden px-1 py-3 sm:px-2 lg:block">
          <div className="relative h-full overflow-hidden rounded-[32px] border border-zinc-200 bg-gradient-to-br from-white via-indigo-50/50 to-zinc-50 p-7 shadow-[0_24px_70px_rgba(15,23,42,0.06)] dark:border-zinc-800 dark:from-zinc-950 dark:via-indigo-950/20 dark:to-zinc-900">
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute -right-16 top-0 h-48 w-48 rounded-full bg-indigo-200/35 blur-3xl dark:bg-indigo-700/15" />
              <div className="absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-sky-200/25 blur-3xl dark:bg-sky-700/10" />
            </div>

            <div className="relative flex h-full flex-col">
              <div className="max-w-xl">
                <p className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-700 dark:border-indigo-800 dark:bg-zinc-900/80 dark:text-indigo-300">
                  {isSignupPage ? SIGNUP_EYEBROW : LOGIN_EYEBROW}
                </p>

                <h1 className="mt-5 text-3xl font-black tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
                  {isSignupPage
                    ? "Start learning in the editor, not in setup."
                    : "Your tutorial track is still here."}
                </h1>

                <p className="mt-4 max-w-lg text-base leading-7 text-zinc-600 dark:text-zinc-400">
                  {isSignupPage
                    ? "Short, interactive lessons with real code, instant feedback, and a clean path into your first language. Every lesson is free."
                    : "Sign in to continue your lessons, keep your streak alive, and jump straight back into the next step."}
                </p>
              </div>

              <div className="mt-8 space-y-3">
                {(isSignupPage ? SIGNUP_VALUE_POINTS : LOGIN_VALUE_POINTS).map((point) => (
                  <div key={point} className="flex items-start gap-3 rounded-2xl border border-white/70 bg-white/80 px-4 py-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-black text-white">
                      ✓
                    </span>
                    <p className="text-sm leading-6 text-zinc-700 dark:text-zinc-300">{point}</p>
                  </div>
                ))}
              </div>

              {isSignupPage ? (
                <div className="mt-8 rounded-[28px] border border-zinc-200 bg-white/85 p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
                  <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    What happens next
                  </p>
                  <div className="mt-4 space-y-3">
                    {SIGNUP_NEXT_STEPS.map((step, index) => (
                      <div key={step} className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-black text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                          {index + 1}
                        </span>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-8 rounded-[28px] border border-zinc-200 bg-white/85 p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
                  <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Back in flow
                  </p>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    {LOGIN_QUICK_FACTS.map((fact) => (
                      <div key={fact.label} className="rounded-2xl border border-zinc-200 bg-zinc-50/80 px-3 py-4 text-center dark:border-zinc-800 dark:bg-zinc-950/70">
                        <p className="text-lg font-black text-zinc-900 dark:text-zinc-100">{fact.value}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-zinc-400">{fact.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="flex items-start justify-center pt-0 lg:items-center lg:pt-2">
          <div className="w-full max-w-xl rounded-2xl bg-surface-card p-5 shadow-[0_24px_70px_rgba(15,23,42,0.10)] sm:rounded-[30px] sm:p-7 xl:p-9 dark:shadow-[0_24px_70px_rgba(2,6,23,0.45)]">
            <div className="mb-4 sm:mb-6">
              <h2 className="text-2xl font-black tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
                {isSignupPage ? (
                  <>
                    <span className="lg:hidden">Sign up</span>
                    <span className="hidden lg:inline">Create your free account</span>
                  </>
                ) : (
                  <>
                    <span className="lg:hidden">Sign in</span>
                    <span className="hidden lg:inline">Sign in to continue</span>
                  </>
                )}
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-zinc-600 dark:text-zinc-400 lg:mt-2">
                {isSignupPage
                  ? "One click with your Google account. After that, you’ll choose a language and jump into your first free lesson."
                  : "Use your Google account to get back to your saved lessons, bookmarks, and streaks."}
              </p>
            </div>

            <Suspense>
              <GoogleOAuthError />
            </Suspense>

            <a
              href={googleHref}
              className="flex w-full items-center justify-center gap-3 rounded-2xl border border-zinc-200 bg-surface-page px-4 py-4 text-base font-semibold text-zinc-800 shadow-sm transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-zinc-800 dark:bg-surface-page dark:text-zinc-100 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
            >
              <GoogleIcon className="h-5 w-5 shrink-0" />
              Continue with Google
            </a>

            <ul className="mt-5 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              {GOOGLE_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5">
                  <span aria-hidden className="mt-0.5 text-xs font-black text-indigo-600 dark:text-indigo-400">✓</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            {!isSignupPage && (
              <p className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs leading-5 text-indigo-900 dark:border-indigo-900/50 dark:bg-indigo-950/30 dark:text-indigo-200">
                Signed up with email before? Continue with the Google account that uses the same email address —
                your progress is still there.
              </p>
            )}

            <p className="mt-5 text-sm text-zinc-600 dark:text-zinc-400">
              {isSignupPage ? "Already have an account? " : "New to uByte? "}
              <Link
                href={buildAuthPageHref(isSignupPage ? "login" : "signup", nextPath)}
                className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                {isSignupPage ? "Sign in" : "Sign up free"}
              </Link>
            </p>

            <div className="mt-6 border-t border-zinc-100 pt-5 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
              <p className="leading-6">
                By continuing, you agree to our{" "}
                <Link href="/terms" className="font-semibold text-zinc-800 underline underline-offset-2 dark:text-zinc-200">
                  Terms
                </Link>
                {" "}and{" "}
                <Link href="/privacy" className="font-semibold text-zinc-800 underline underline-offset-2 dark:text-zinc-200">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

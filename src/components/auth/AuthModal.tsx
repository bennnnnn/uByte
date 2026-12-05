"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { Card } from "@/components/ui";
import FormError from "@/components/ui/FormError";
import GoogleIcon from "@/components/auth/GoogleIcon";
import { buildGoogleAuthHref, type AuthPageMode } from "@/lib/auth-redirect";

const GSI_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
const GSI_SCRIPT = "https://accounts.google.com/gsi/client";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (res: { credential: string }) => void;
            cancel_on_tap_outside?: boolean;
          }) => void;
          prompt: (momentListener?: (n: { getDismissedReason: () => string } | null) => void) => void;
        };
      };
    };
  }
}

interface Props {
  onClose: () => void;
  /** When "signup", show sign-up copy (e.g. from banner link /?signup=1). */
  initialMode?: AuthPageMode;
}

export default function AuthModal({ onClose, initialMode }: Props) {
  const { loginWithGoogle } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mode, setMode] = useState<AuthPageMode>(initialMode ?? "login");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const gsiInitialized = useRef(false);
  const credentialHandlerRef = useRef<(credential: string) => Promise<void>>(async () => {});
  const googleButtonRef = useRef<HTMLAnchorElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Return to the page the modal was opened from after the Google redirect flow.
  const googleHref = buildGoogleAuthHref(mode, pathname);

  useEffect(() => {
    googleButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key !== "Tab" || !modalRef.current) return;
      const focusable = modalRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    credentialHandlerRef.current = async (credential: string) => {
      setError("");
      setSubmitting(true);
      const result = await loginWithGoogle(credential);
      setSubmitting(false);
      if (result.error) {
        setError(result.error);
      } else {
        onClose();
        if (result.isNewUser) router.push("/onboarding");
      }
    };
  }, [loginWithGoogle, onClose, router]);

  // Google One Tap — shown alongside the regular "Continue with Google" button.
  useEffect(() => {
    if (!GSI_CLIENT_ID || gsiInitialized.current) return;

    function init() {
      if (!window.google?.accounts?.id || gsiInitialized.current) return;
      gsiInitialized.current = true;
      window.google.accounts.id.initialize({
        client_id: GSI_CLIENT_ID,
        callback: (res) => {
          void credentialHandlerRef.current(res.credential);
        },
        cancel_on_tap_outside: false,
      });
      window.google.accounts.id.prompt();
    }

    if (window.google?.accounts?.id) {
      init();
      return;
    }
    const script = document.createElement("script");
    script.src = GSI_SCRIPT;
    script.async = true;
    script.onload = () => {
      if (window.google?.accounts?.id) init();
    };
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, []);

  const isSignup = mode === "signup";

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto p-4 pt-10 sm:items-center sm:pt-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-zinc-900/60 backdrop-blur-sm transition-opacity"
        aria-hidden
        onClick={onClose}
      />

      {/* Card */}
      <Card ref={modalRef} className="relative w-full max-w-[400px] shadow-2xl shadow-zinc-900/10 dark:shadow-none">
        <div className="p-5 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2
                id="auth-modal-title"
                className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
              >
                {isSignup ? "Create your free account" : "Welcome back"}
              </h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                {isSignup
                  ? "Every lesson is free. No credit card, no catch — just sign up with Google."
                  : "Sign in with Google to continue to uByte."}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
              aria-label="Close"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {error && (
            <div className="mb-4">
              <FormError>{error}</FormError>
            </div>
          )}

          <a
            ref={googleButtonRef}
            href={googleHref}
            aria-disabled={submitting || undefined}
            className={`flex w-full items-center justify-center gap-3 rounded-xl border border-zinc-200 bg-surface-page px-4 py-3.5 text-sm font-semibold text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-zinc-700 dark:bg-surface-page dark:text-zinc-200 dark:hover:bg-zinc-800 ${
              submitting ? "pointer-events-none opacity-50" : ""
            }`}
          >
            <GoogleIcon className="h-5 w-5 shrink-0" />
            {submitting ? "Signing in…" : "Continue with Google"}
          </a>

          <p className="mt-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
            {isSignup ? "Already have an account? " : "No account? "}
            <button
              type="button"
              onClick={() => {
                setError("");
                setMode(isSignup ? "login" : "signup");
              }}
              className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              {isSignup ? "Sign in" : "Sign up"}
            </button>
          </p>

          <p className="mt-4 text-center text-xs text-zinc-400 dark:text-zinc-500">
            By continuing, you agree to our{" "}
            <Link href="/terms" className="underline hover:text-zinc-600 dark:hover:text-zinc-300">Terms</Link>
            {" "}and{" "}
            <Link href="/privacy" className="underline hover:text-zinc-600 dark:hover:text-zinc-300">Privacy Policy</Link>.
          </p>
        </div>
      </Card>
    </div>,
    document.body
  );
}

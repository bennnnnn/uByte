"use client";

import { useEffect, useRef } from "react";
import type { TutorialStep } from "@/lib/tutorial-steps";
import { apiFetch } from "@/lib/api-client";
import { guestSteps } from "@/lib/python-progress";
import { trackConversion } from "@/lib/analytics";

/**
 * Restores step progress from DB, syncs URL ?step=, localStorage, last-activity, and chapter completion.
 */
export function useTutorialProgressSync(opts: {
  steps: TutorialStep[];
  loading: boolean;
  lang: string;
  tutorialSlug: string;
  userId?: number;
  stepIndex: number;
  completedSteps: Set<number>;
  setCode: (c: string) => void;
  setStepIndex: (idx: number) => void;
  setCompletedSteps: React.Dispatch<React.SetStateAction<Set<number>>>;
  setSkippedSteps: React.Dispatch<React.SetStateAction<Set<number>>>;
  markedRef: React.MutableRefObject<boolean>;
  setTutorialDone: (v: boolean) => void;
  toggleProgress: (slug: string, lang?: string) => Promise<void>;
  refreshProfile: () => Promise<unknown>;
}) {
  const urlHasStepRef = useRef(false);

  useEffect(() => {
    if (!opts.userId || !opts.tutorialSlug) return;
    trackConversion("started_tutorial", { lang: opts.lang, slug: opts.tutorialSlug });
  }, [opts.userId, opts.lang, opts.tutorialSlug]);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const s = sp.get("step");
    if (s !== null) {
      const idx = Number(s);
      if (s.trim() && Number.isInteger(idx) && idx >= 0 && idx < opts.steps.length) {
        urlHasStepRef.current = true;
        opts.setStepIndex(idx);
        opts.setCode(opts.steps[idx].starter);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (opts.loading || opts.userId != null || opts.lang !== "python") return;
    const done = guestSteps(opts.tutorialSlug, opts.steps.length);
    if (!done.length) return;
    if (done.length === opts.steps.length) opts.markedRef.current = true;
    opts.setCompletedSteps(prev => new Set([...prev, ...done]));
    if (urlHasStepRef.current || new URLSearchParams(window.location.search).has("share")) return;
    const resume = opts.steps.findIndex((_, i) => !done.includes(i));
    if (resume > 0) opts.setStepIndex(resume);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.loading, opts.lang, opts.tutorialSlug, opts.userId, opts.steps.length]);

  useEffect(() => {
    try {
      localStorage.setItem(`last-step-${opts.lang}-${opts.tutorialSlug}`, String(opts.stepIndex));
    } catch { /* ignore */ }
  }, [opts.stepIndex, opts.lang, opts.tutorialSlug]);

  useEffect(() => {
    if (opts.userId == null) return;
    const controller = new AbortController();
    apiFetch("/api/last-activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "tutorial",
        lang: opts.lang,
        slug: opts.tutorialSlug,
        step: opts.stepIndex,
      }),
      signal: controller.signal,
    }).catch(() => {});
    return () => controller.abort();
  }, [opts.userId, opts.lang, opts.tutorialSlug, opts.stepIndex]);

  useEffect(() => {
    if (opts.userId == null || !opts.tutorialSlug) return;
    const controller = new AbortController();
    apiFetch(
      `/api/progress/steps?slug=${encodeURIComponent(opts.tutorialSlug)}&lang=${encodeURIComponent(opts.lang)}`,
      { signal: controller.signal },
    )
      .then((r) => r.json())
      .then((d) => {
        if (controller.signal.aborted) return;
        const completed: number[] = Array.isArray(d?.steps) ? d.steps : [];
        const skipped: number[] = Array.isArray(d?.skippedSteps) ? d.skippedSteps : [];

        if (opts.steps.length > 0 && completed.length + skipped.length >= opts.steps.length) {
          opts.markedRef.current = true;
        }
        opts.setCompletedSteps((prev) => new Set([...prev, ...completed, ...skipped]));
        opts.setSkippedSteps((prev) => new Set([...prev, ...skipped]));

        // Only move the step index — useTutorialDrafts.loadDraft loads code for that step.
        if (!urlHasStepRef.current && opts.steps.length > 0) {
          const doneSet = new Set([...completed, ...skipped]);
          for (let i = 0; i < opts.steps.length; i++) {
            if (!doneSet.has(i)) {
              if (i > 0) opts.setStepIndex(i);
              break;
            }
          }
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [opts.userId, opts.tutorialSlug, opts.lang, opts.steps.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Mark the tutorial done once every step is complete. Destructured so the
  // effect depends on the individual values rather than the whole opts object.
  const {
    completedSteps,
    steps,
    tutorialSlug,
    lang,
    markedRef,
    setTutorialDone,
    toggleProgress,
    refreshProfile,
  } = opts;
  useEffect(() => {
    if (completedSteps.size === steps.length && steps.length > 0 && !markedRef.current) {
      markedRef.current = true;
      setTutorialDone(true);
      if (opts.userId != null) {
        toggleProgress(tutorialSlug, lang).then(() => {
          void refreshProfile();
        });
      }
      trackConversion("completed_tutorial", { lang, slug: tutorialSlug });
    }
  }, [opts.userId, completedSteps, steps.length, tutorialSlug, toggleProgress, lang, refreshProfile, markedRef, setTutorialDone]);

  return { urlHasStepRef };
}

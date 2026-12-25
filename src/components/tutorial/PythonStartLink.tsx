"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { guestSteps } from "@/lib/python-progress";
import { tutorialUrl } from "@/lib/urls";

type Chapter = { slug: string; title: string; count: number };
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  return () => window.removeEventListener("storage", refresh);
}

export default function PythonStartLink({ chapters }: { chapters: Chapter[] }) {
  const { user, progressByLang, stepCountByLang } = useAuth();
  // Use the first chapter for server HTML, then resume after hydration.
  const guestIndex = useSyncExternalStore(subscribe, () => {
    if (user) return 0;
    return chapters.findIndex(c => guestSteps(c.slug, c.count).length < c.count);
  }, () => 0);
  const index = user
    ? chapters.findIndex(c => !progressByLang.python?.includes(c.slug))
    : guestIndex;
  const target = chapters[index] ?? chapters[0];
  const started = useSyncExternalStore(subscribe, () =>
    user ? (stepCountByLang.python ?? 0) > 0 : guestSteps(target.slug, target.count).length > 0,
    () => false
  );
  return (
    <Link
      href={tutorialUrl("python", target.slug)}
      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
    >
      {index < 0 ? "Review Python" : index > 0 || started ? `Continue with ${target.title}` : "Start with lesson 1"} →
    </Link>
  );
}

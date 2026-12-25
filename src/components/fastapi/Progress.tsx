"use client";

import { useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { coursePath } from "@/lib/fastapi";

const guestKey = "ubyte:fastapi:completed";
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(guestKey, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(guestKey, refresh);
  };
}
function read() {
  try { return localStorage.getItem(guestKey) ?? "[]"; }
  catch { return "[]"; }
}
function guestSlugs(value: string): string[] {
  try {
    const items: unknown = JSON.parse(value);
    return Array.isArray(items) ? items.filter(x => typeof x === "string") : [];
  } catch { return []; }
}

export function useCourseProgress() {
  const { user, loading, progressByLang, toggleProgress, refreshProfile } = useAuth();
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const completed = new Set(user ? progressByLang.fastapi : loading ? [] : guestSlugs(raw));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function save(slug: string) {
    if (loading || saving || completed.has(slug)) return;
    setError("");
    if (!user) {
      try {
        const current = new Set(guestSlugs(read()));
        current.add(slug);
        localStorage.setItem(guestKey, JSON.stringify([...current]));
        window.dispatchEvent(new Event(guestKey));
      } catch {
        setError("Browser storage is unavailable. You can still continue to the next lesson.");
      }
      return;
    }
    setSaving(true);
    let failed = false;
    await toggleProgress(slug, "fastapi", () => { failed = true; });
    setSaving(false);
    if (failed) setError("Couldn’t save your progress. Try again when connected.");
    else void refreshProfile();
  }
  return { completed, save, error, saving, loading, user };
}

type Topic = { slug: string; title: string; section: string };
export function CourseOutline({ topics }: { topics: Topic[] }) {
  const { completed, user } = useCourseProgress();
  const done = topics.filter(t => completed.has(t.slug)).length;
  const next = topics.find(t => !completed.has(t.slug));
  const groups = [...new Set(topics.map(t => t.section))];
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-zinc-200 pb-7">
        <Link href={coursePath + "/" + (next ?? topics[0]).slug}
          className="rounded-xl bg-teal-800 px-6 py-3 font-semibold text-white hover:bg-teal-900">
          {!next ? "Review course" : done ? "Resume course" : "Start lesson 1"} →
        </Link>
        <div className="min-w-48 flex-1 text-sm font-medium text-slate-600">
          {done} of {topics.length} complete · {user ? "Saved to your account" : "Guest progress stays in this browser"}
          <progress aria-label="Course completion" className="mt-2 block h-1.5 w-full accent-teal-700" value={done} max={topics.length} />
        </div>
      </div>
      <div className="mt-9 grid gap-6 md:grid-cols-2">
        {groups.map((section, group) => (
          <section key={section} className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <h2 className="bg-slate-50 px-5 py-4 text-lg font-bold">
              <span className="mr-2 text-xs font-bold uppercase tracking-wider text-teal-700">Unit {group+1}</span> {section}
            </h2>
            <ol className="divide-y divide-slate-100">
              {topics.map(({title,slug,section: unit}, i) => unit === section && (
                <li key={slug}>
                  <Link prefetch={false} className="group flex items-center gap-3 px-5 py-3.5 text-sm font-medium leading-5 hover:bg-teal-50" href={coursePath + "/" + slug}>
                    <span className="w-5 shrink-0 font-mono text-xs text-teal-700">{completed.has(slug) ? <span aria-label="Completed">✓</span> : String(i+1).padStart(2,"0")}</span>
                    {title.replace(/^FastAPI /, "")}
                    <span aria-hidden className="ml-auto text-slate-400 group-hover:text-teal-700">→</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}

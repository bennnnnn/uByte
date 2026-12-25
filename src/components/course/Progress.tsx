"use client";

import { useSyncExternalStore, useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { courseNames, type Course } from "@/lib/courses";
import { InlineCode } from "./InlineCode";

const guestEvent = "ubyte:course-progress";
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(guestEvent, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(guestEvent, refresh);
  };
}
function read(guestKey: string) {
  try { return localStorage.getItem(guestKey) ?? "[]"; }
  catch { return "[]"; }
}
function guestSlugs(value: string): string[] {
  try {
    const items: unknown = JSON.parse(value);
    return Array.isArray(items) ? items.filter(x => typeof x === "string") : [];
  } catch { return []; }
}

function useCourseProgress(course: Course) {
  const guestKey = `ubyte:${course}:completed`;
  const { user, loading, progressByLang, toggleProgress, refreshProfile } = useAuth();
  const raw = useSyncExternalStore(subscribe, () => read(guestKey), () => "[]");
  const completed = new Set(user ? progressByLang[course] : loading ? [] : guestSlugs(raw));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function save(slug: string) {
    if (loading || saving || completed.has(slug)) return;
    setError("");
    if (!user) {
      try {
        const current = new Set(guestSlugs(read(guestKey)));
        current.add(slug);
        localStorage.setItem(guestKey, JSON.stringify([...current]));
        window.dispatchEvent(new Event(guestEvent));
      } catch {
        setError("Browser storage is unavailable. You can still continue to the next lesson.");
      }
      return;
    }
    setSaving(true);
    let failed = false;
    await toggleProgress(slug, course, () => { failed = true; });
    setSaving(false);
    if (failed) setError("Couldn’t save your progress. Try again when connected.");
    else void refreshProfile();
  }
  return { completed, save, error, saving, loading, user };
}

type Topic = { slug: string; name: string; section: string };

export function Sidebar({ course, topics }: { course: Course; topics: Topic[] }) {
  const coursePath = "/tutorial/" + course;
  const name = courseNames[course];
  const path = usePathname();
  const { completed } = useCourseProgress(course);
  const list = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const nav = list.current;
    const active = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && active) {
      const top = active.offsetTop;
      if (top < nav.scrollTop || top + active.offsetHeight > nav.scrollTop + nav.clientHeight) {
        nav.scrollTop = top - nav.clientHeight / 2;
      }
    }
  }, [path]);

  function contents() {
    return (
      <>
        <Link href={coursePath} onClick={() => menu.current?.close()}
          className="block px-5 pb-1 text-xl font-medium hover:underline">{name} Tutorial</Link>
        {topics.map(({ slug, name, section }, i) => {
          const href = coursePath + "/" + slug;
          return (
            <div key={slug}>
              {topics[i-1]?.section !== section && <h2 className="px-5 pt-5 pb-1.5 font-semibold">{section}</h2>}
              <Link href={href} prefetch={false} aria-current={path === href ? "page" : undefined}
                onClick={() => menu.current?.close()}
                className="flex items-center justify-between px-5 py-2 text-[15px] hover:bg-black/5 aria-[current]:bg-emerald-700 aria-[current]:text-white lg:py-1">
                {name}{completed.has(slug) && <span aria-label="Completed">✓</span>}
              </Link>
            </div>
          );
        })}
      </>
    );
  }

  return (
    <>
      <nav ref={list} aria-label={name + " lessons"}
        className="sticky top-12 hidden h-[calc(100dvh-3rem)] w-64 shrink-0 overflow-y-auto bg-[#f1f3f4] pt-7 pb-24 lg:block">
        {contents()}
      </nav>
      <div className="bg-[#f1f3f4] lg:hidden">
        <button onClick={() => menu.current?.showModal()} className="px-4 py-2.5 text-sm font-medium">
          <span aria-hidden="true" className="mr-2">☰</span>{name} lessons
        </button>
        <dialog ref={menu} aria-label={name + " lessons"} className="m-0 h-dvh max-h-none w-72 bg-[#f1f3f4] pb-10 text-slate-900 backdrop:bg-black/40">
          <form method="dialog" className="sticky top-0 bg-inherit text-right">
            <button className="px-5 py-3 text-sm font-medium">Close</button>
          </form>
          <nav>{contents()}</nav>
        </dialog>
      </div>
    </>
  );
}

export function Start({ course, slugs }: { course: Course; slugs: string[] }) {
  const coursePath = "/tutorial/" + course;
  const name = courseNames[course];
  const { completed } = useCourseProgress(course);
  const next = slugs.find(slug => !completed.has(slug));
  return (
    <Link className="course-button" href={coursePath + "/" + (next ?? slugs[0])}>
      {!next ? "Review " + name : next === slugs[0] ? "Start learning " + name : "Continue learning"} »
    </Link>
  );
}

export function Exercise({ course, slug, question, right, wrong, position }: {
  course: Course; slug: string; question: string; right: string; wrong: string; position: number;
}) {
  const { completed, save, error, saving, loading } = useCourseProgress(course);
  const [answer, setAnswer] = useState("");
  const correct = answer === right;
  return (
    <section className="my-8 border-y border-gray-200 py-6">
      <h2 className="text-2xl font-medium">Exercise</h2>
      <p className="my-3"><InlineCode text={question} /></p>
      <div className="flex flex-col items-start gap-2">
        {(position % 2 ? [wrong, right] : [right, wrong]).map(option => (
          <button key={option} disabled={loading || saving} aria-pressed={answer === option}
            className="rounded border border-gray-300 px-4 py-2 text-left hover:bg-gray-50 aria-pressed:border-slate-500 aria-pressed:bg-slate-100"
            onClick={() => {
              setAnswer(option);
              if (option === right) void save(slug);
            }}><InlineCode text={option} /></button>
        ))}
      </div>
      <div aria-live="polite" className="mt-3">
        {answer && (correct ? (
          <p className="font-medium text-emerald-800">Correct! {saving ? "Saving…" : completed.has(slug) && "Lesson complete."}</p>
        ) : <p>Try again. Review the example above.</p>)}
        {error && <p>{error} <button className="underline" onClick={() => void save(slug)}>Retry save</button></p>}
      </div>
    </section>
  );
}

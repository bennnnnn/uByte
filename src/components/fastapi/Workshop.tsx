"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { coursePath, recordingIndex, sampleText, solution, type Lesson, type Recording } from "@/lib/fastapi";
import { useCourseProgress } from "./Progress";

type Props = {
  lesson: Lesson;
  number: number;
  recordings: Recording[][];
  next?: { slug: string; title: string };
  children: React.ReactNode;
};

function Inspector({ lesson, responses }: { lesson: Lesson; responses?: Recording[] }) {
  const [choice, setChoice] = useState(0);
  const sample = lesson.requests[choice];
  const payload = sampleText(sample);
  const result = responses?.[choice];
  const headers = Object.entries(result?.headers ?? {});
  return (
    <section id="responses" className="min-w-0 scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="font-bold">Compare requests</h2>
      <div className="my-3 flex gap-2">
        {lesson.requests.map((request, i) => (
          <button key={i} type="button" aria-pressed={choice === i} onClick={() => setChoice(i)}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 aria-pressed:border-teal-700 aria-pressed:bg-teal-50 aria-pressed:text-teal-900">
            {i === 0 ? "A" : "B"} · {request.method}
          </button>
        ))}
      </div>
      <div className="break-all rounded-lg bg-slate-100 p-3 font-mono text-sm">
        <span className="font-bold text-teal-800">{sample.method}</span> {sample.path}
        {payload && <pre className="mt-2 whitespace-pre-wrap break-all text-xs leading-5">{payload}</pre>}
      </div>
      <div aria-live="polite" className="mt-4">
        {result ? (
          <>
            <h3 className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Recorded response
              <span className={Number(result.status) >= 400 ? "text-amber-800" : "text-teal-700"}>{result.status}</span>
            </h3>
            {headers.map(([name, value]) => <p key={name} className="mb-2 break-all font-mono text-xs">{name}: {value}</p>)}
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-slate-950 p-4 text-sm leading-6 text-teal-200">{result.body === "" ? "(empty body)" : typeof result.body === "string" ? result.body : JSON.stringify(result.body, null, 2)}</pre>
          </>
        ) : (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">No recording for this edit. Match the guided change for a preview, or download your file to try it locally.</p>
        )}
      </div>
    </section>
  );
}

export function Workshop({ lesson, recordings, number, next, children }: Props) {
  const [code, setCode] = useState(lesson.source);
  const [editing, setEditing] = useState(false);
  const [answer, setAnswer] = useState("");
  const editor = useRef<HTMLTextAreaElement>(null);
  const { completed, saving, save, error, loading, user } = useCourseProgress();
  const index = recordingIndex(code, lesson);
  const solved = index === 1;
  const done = completed.has(lesson.slug);
  const ready = solved && answer === lesson.right;
  const target = solution(lesson);
  const answers = ((number * 31) % 7) < 4 ? [lesson.right, lesson.wrong] : [lesson.wrong, lesson.right];
  const taskLine = lesson.source.slice(0, lesson.source.indexOf(lesson.before)).split("\n").length;

  function edit() {
    setEditing(true);
    requestAnimationFrame(() => {
      const field = editor.current;
      if (!field) return;
      const start = field.value.indexOf(lesson.before);
      field.focus();
      if (start >= 0) {
        field.setSelectionRange(start, start + lesson.before.length);
        field.scrollTop = Math.max(0, (taskLine - 4) * 24);
      }
    });
  }
  return (
    <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
      <div className="min-w-0 space-y-4">
        <section className="rounded-2xl border border-teal-200 bg-teal-50 p-5 text-teal-950">
          <h2 className="mb-1 font-bold">{solved ? "✓ Guided edit complete" : "Your edit"}</h2>
          <p className="leading-6">{lesson.task}</p>
          <a className="mt-1 inline-block text-sm font-semibold underline" href="#explanation">How it works ↓</a>
          <p className="mt-2 text-sm text-teal-800">Edit line {taskLine}{lesson.secondEdit && " and update the test below it"}. Preview A changes automatically when your code matches the guided solution.</p>
        </section>
        <div className="min-w-0 overflow-hidden rounded-2xl bg-slate-950 text-slate-100">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-700 px-4 py-3 text-sm">
            <span className="mr-auto font-mono text-slate-300">main.py</span>
            <button type="button" onClick={() => { setCode(lesson.source); setEditing(false); }} className="px-2 py-2 text-slate-200 hover:underline">Reset</button>
            <button type="button" onClick={edit} className="rounded-lg bg-teal-300 px-3 py-2 font-semibold text-slate-950 hover:bg-teal-200">{editing ? "Find edit" : "Edit code"}</button>
          </div>
          {editing ? (
            <textarea aria-label="Python editor" ref={editor} value={code} onChange={e => setCode(e.target.value)}
              spellCheck={false} wrap="soft" autoCapitalize="off" autoCorrect="off" maxLength={30000}
              rows={Math.min(19, Math.max(8, lesson.source.trimEnd().split("\n").length + 1))}
              className="block w-full resize-y overflow-auto bg-slate-950 p-4 font-mono text-base sm:text-sm leading-6 text-slate-100 outline-offset-[-3px] focus:outline-2 focus:outline-teal-300" />
          ) : children}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-700 px-4 py-3 text-xs">
            <span className="text-slate-300">{solved ? "Guided solution" : index === 0 ? "Starter" : "Custom edit"} · Python 3.12</span>
            <a download="main.py" className="py-1 font-semibold text-teal-200 underline" href={"data:text/plain;charset=utf-8," + encodeURIComponent(code)}>Download main.py</a>
          </div>
        </div>
        <a href="#responses" className="block text-sm font-semibold text-teal-800 lg:hidden">View recorded responses ↓</a>
        <details className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
          <summary className="cursor-pointer font-semibold">Show the guided change</summary>
          <p className="my-2 text-slate-600">Replace the selected text with the following. Keep the rest of the starter unchanged.</p>
          <pre className="overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-100 p-3">{lesson.after || "(delete the selected line)"}</pre>
          {lesson.secondEdit && <p className="mt-2">Also change <code>{lesson.secondEdit[0]}</code> to <code>{lesson.secondEdit[1]}</code>.</p>}
          <button type="button" onClick={() => { setCode(target); setEditing(true); }} className="mt-3 font-semibold text-teal-800 underline">Load solution</button>
        </details>
        <p className="text-sm leading-6 text-slate-600">Each sample starts fresh. Previews replay tested FastAPI responses for the starter and guided edit only. Your Python stays in this browser.</p>
      </div>
      <div className="min-w-0 space-y-4">
        <Inspector lesson={lesson} responses={recordings[index]} />
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-teal-800">Quick check</h2>
          <p className="my-3 font-semibold">{lesson.question}</p>
          {answers.map(option => (
            <button type="button" key={option} aria-pressed={answer === option} onClick={() => setAnswer(option)}
              className="mb-2 block w-full rounded-xl border border-slate-200 p-3 text-left text-sm hover:bg-slate-50 aria-pressed:border-teal-600 aria-pressed:bg-teal-50">
              {option}
            </button>
          ))}
          <div role="status" className="my-2 text-sm leading-6">
            {answer && (answer === lesson.right ? <p className="text-teal-800">Correct. {solved ? "Both tasks complete." : "Finish the code edit above."}</p> : <p className="text-amber-800">Try again. Compare the two samples and check the explanation below.</p>)}
            {error && <p className="text-amber-800">{error}</p>}
          </div>
          {done ? (
            <p className="my-3 text-sm font-semibold text-teal-800">✓ Completed · {user ? "Saved to your account" : "Saved in this browser"}</p>
          ) : (
            <button type="button" disabled={!ready || saving || loading} onClick={() => void save(lesson.slug)}
              className="mt-2 w-full rounded-xl bg-teal-800 p-3 text-sm font-bold text-white hover:bg-teal-900 disabled:bg-slate-100 disabled:text-slate-500">
              {saving ? "Saving…" : error ? "Retry save" : ready ? "Complete lesson" : "Finish the edit and quick check"}
            </button>
          )}
          {done && <Link className="block rounded-xl bg-teal-800 p-3 text-center text-sm font-bold text-white hover:bg-teal-900" href={next ? coursePath + "/" + next.slug : coursePath}>
            {next ? "Next · " + next.title : "Review course progress"} →
          </Link>}
        </section>
      </div>
    </div>
  );
}

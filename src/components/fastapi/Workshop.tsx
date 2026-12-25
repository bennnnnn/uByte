"use client";

import { useState } from "react";
import { recordingIndex, solution, type Lesson, type Recording } from "@/lib/fastapi";
import { ExampleResult } from "./Sample";
import { InlineCode } from "@/components/course/InlineCode";
import { ExpandExample } from "@/components/course/ExpandExample";

export function Workshop({ lesson, recordings, children }: { lesson: Lesson; recordings: Recording[][]; children: React.ReactNode }) {
  const [code, setCode] = useState(lesson.source);
  const [choice, setChoice] = useState(0);
  const index = recordingIndex(code, lesson);
  const request = lesson.requests[choice];
  const labels = lesson.requests.map(r => r.method + " " + r.path);

  const samePath = labels[0] === labels[1];
  return (
    <ExpandExample example={children}>
      <p className="mb-4 text-balance"><InlineCode text={lesson.task} /></p>
      <div className="grid gap-4 sm:grid-cols-[3fr_2fr]">
        <div className="min-w-0">
          <textarea aria-label="Python editor" value={code} onChange={e => setCode(e.target.value)}
            autoComplete="off" autoCapitalize="off" spellCheck={false}
            className="block h-[35dvh] w-full resize-y rounded border border-slate-300 bg-white p-3 font-mono text-base leading-6 outline-emerald-700 sm:h-[45dvh]" />
          <div className="mt-2 flex flex-wrap items-center gap-x-4 text-sm font-medium text-emerald-800">
            <button className="py-2 hover:underline" onClick={() => setCode(solution(lesson))}>Show solution</button>
            <button className="py-2 hover:underline" onClick={() => setCode(lesson.source)}>Reset</button>
            <a className="py-2 hover:underline" download="main.py"
              href={"data:text/plain;charset=utf-8," + encodeURIComponent(code)}>Download</a>
          </div>
        </div>
        <section className="min-w-0 bg-white p-3">
          <select aria-label="Example request" className="mb-4 w-full rounded border border-slate-300 bg-white p-2"
            value={choice} onChange={e => setChoice(Number(e.target.value))}>
            {labels.map((label, i) => <option key={i} value={i}>
              {samePath ? "Request " + (i + 1) : label}
            </option>)}
          </select>
          <ExampleResult showPath={samePath} request={request} result={recordings[index]?.[choice]} />
          <p className="mt-4 text-sm text-slate-600">This preview uses saved responses for the example and solution.</p>
        </section>
      </div>
    </ExpandExample>
  );
}

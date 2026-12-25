"use client";

import { useState } from "react";
import { ExpandExample } from "./ExpandExample";

// Keep the policy ahead of the learner's markup. Only course assets and
// inline styling are needed. The empty sandbox gives the document its own origin.
function previewDocument(source: string) {
  const assets = window.location.origin + "/html-examples/";
  const policy = [
    "default-src 'none'", "style-src 'unsafe-inline'", "img-src data: " + assets,
    "media-src data: " + assets, "form-action 'none'", "base-uri 'none'",
  ].join("; ");
  // Unqualified fragments in srcdoc resolve against the parent lesson URL.
  // Keep bookmarks inside the preview without changing the learner's code.
  const markup = source.replace(/(<a\b[^<>]*?\s+href\s*=\s*["']?)#/gi, "$1about:srcdoc#");
  return '<!doctype html><meta http-equiv="Content-Security-Policy" content="' + policy + '">' +
    '<meta name="referrer" content="no-referrer">' + markup;
}

export function HtmlExample({ source, children }: { source: string; children: React.ReactNode }) {
  const [code, setCode] = useState(source);
  const [preview, setPreview] = useState({ source, run: 0 });

  function run(value: string) {
    // Also reload an unchanged example to reset its form controls and scroll.
    setPreview(previous => ({ source: value, run: previous.run + 1 }));
  }

  return (
    <ExpandExample example={children}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <textarea aria-label="HTML editor" value={code} onChange={event => setCode(event.target.value)}
            autoComplete="off" autoCapitalize="off" spellCheck={false}
            rows={Math.min(15, Math.max(6, source.split("\n").length + 1))}
            className="block max-h-[42dvh] w-full resize-y border-l-4 border-emerald-600 bg-white p-3 font-mono text-base leading-6 outline-emerald-700" />
          <div className="mt-3 flex items-center gap-3">
            <button className="course-button" onClick={() => run(code)}>Run »</button>
            <button className="px-3 py-2 font-medium text-emerald-900 hover:underline"
              onClick={() => { setCode(source); run(source); }}>Reset</button>
          </div>
        </div>
        <div className="flex min-w-0 flex-col bg-white">
          <div className="border-b border-gray-200 px-3 py-1.5 text-sm font-medium text-slate-600">Result</div>
          <iframe key={preview.run} title="HTML result" sandbox="" referrerPolicy="no-referrer"
            srcDoc={typeof window === "undefined" ? undefined : previewDocument(preview.source)}
            className="min-h-48 w-full grow border-0" />
        </div>
      </div>
    </ExpandExample>
  );
}

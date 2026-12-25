import { codeToTokens } from "shiki";
import responses from "../../../content/fastapi/responses.json";
import type { Lesson } from "@/lib/fastapi";
import { ExampleResult } from "./Sample";
import { Workshop } from "./Workshop";

export async function Example({ lesson, showResult = true }: { lesson: Lesson; showResult?: boolean }) {
  const { tokens } = await codeToTokens(lesson.source.trimEnd(), { lang: "python", theme: "github-light" });
  const recordings = responses[lesson.slug as keyof typeof responses];
  const request = lesson.exampleRequest ?? 0;
  return (
    <>
      <section className="my-6 -mx-3 rounded-md bg-[#e9edef] px-3 py-4 sm:-mx-5 sm:px-5">
        <h2 className="mb-3 text-2xl font-medium">Example</h2>
        <pre className="mb-4 overflow-x-auto border-l-4 border-emerald-600 bg-white px-2 py-3 text-[13px] leading-[1.6] whitespace-pre-wrap [overflow-wrap:anywhere] sm:px-4 sm:text-[15px]"><code>
          {tokens.map((line, i) => <span key={i}>
            {i > 0 && "\n"}{line.map((token, j) => <span key={j} style={{ color: token.color }}>{token.content}</span>)}
          </span>)}
        </code></pre>
        <Workshop lesson={lesson} recordings={recordings} />
      </section>
      {showResult && <>
        <ExampleResult request={lesson.requests[request]} result={recordings[0][request]} />
      </>}
    </>
  );
}

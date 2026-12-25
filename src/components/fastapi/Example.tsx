import { CodeExample } from "@/components/course/CodeExample";
import responses from "../../../content/fastapi/responses.json";
import type { Lesson } from "@/lib/fastapi";
import { ExampleResult } from "./Sample";
import { Workshop } from "./Workshop";

export function Example({ lesson, showResult = true }: { lesson: Lesson; showResult?: boolean }) {
  const recordings = responses[lesson.slug as keyof typeof responses];
  const request = lesson.exampleRequest ?? 0;
  return (
    <>
      <Workshop key={lesson.slug} lesson={lesson} recordings={recordings}>
        <CodeExample source={lesson.source} lang="python" />
      </Workshop>
      {showResult && <>
        <ExampleResult request={lesson.requests[request]} result={recordings[0][request]} />
      </>}
    </>
  );
}

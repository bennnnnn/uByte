import { sampleText, type Sample, type Recording } from "@/lib/fastapi";

export function InlineCode({ text }: { text: string }) {
  return text.split("`").map((part, i) => i % 2 ? <code key={i}>{part}</code> : part);
}

export function ExampleResult({ request, result, showPath = true }: { request: Sample; result?: Recording; showPath?: boolean }) {
  const payload = sampleText(request);
  const body = result?.body;
  const details = [showPath && request.method + " " + request.path, payload].filter(Boolean).join("\n");
  return (
    <>
      {details && <pre className="mb-3 text-[15px] whitespace-pre-wrap break-all"><code>{details}</code></pre>}
      <div aria-live="polite">
        {result ? (
          <>
            <p className="mb-2 font-medium">Response <span className="ml-1 font-mono text-[15px]">{result.status}</span></p>
            <pre className="bg-[#f1f3f4] p-4 text-[15px] whitespace-pre-wrap break-words"><code>
              {Object.entries(result.headers ?? {}).map(([key, value]) => key + ": " + value + "\n")}
              {body === "" ? "(empty body)" : typeof body === "string" ? body : JSON.stringify(body, null, 2)}
            </code></pre>
          </>
        ) : <p>No preview for this code. Download it to run it on your computer.</p>}
      </div>
    </>
  );
}

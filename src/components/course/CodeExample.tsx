import { codeToTokens } from "shiki";

export async function CodeExample({ source, lang }: { source: string; lang: "html" | "python" }) {
  const { tokens } = await codeToTokens(source.trimEnd(), { lang, theme: "github-light" });
  return (
    <pre className="mb-4 overflow-x-auto border-l-4 border-emerald-600 bg-white px-2 py-3 text-[13px] leading-[1.6] whitespace-pre-wrap [overflow-wrap:anywhere] sm:px-4 sm:text-[15px]"><code>
      {tokens.map((line, i) => <span key={i}>
        {i > 0 && "\n"}{line.map((token, j) => <span key={j} style={{ color: token.color }}>{token.content}</span>)}
      </span>)}
    </code></pre>
  );
}

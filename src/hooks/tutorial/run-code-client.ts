import { apiFetch } from "@/lib/api-client";

export async function runCodeRequest(
  currentCode: string,
  lang: string = "go",
): Promise<{ output: string; hasError: boolean }> {
  const res = await apiFetch("/api/run-code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: currentCode, language: lang }),
  });
  const data = await res.json();
  const error = data.Errors || data.CompileErrors || data.error;
  if (!res.ok || error) {
    return {
      output: res.status === 429 ? "Too many runs. Wait a minute, then try again." :
        typeof error === "string" ? error : "The runner is unavailable. Please try again.",
      hasError: true,
    };
  }
  const out = ((data.Events ?? []) as { Kind: string; Message: string }[])
    .filter((e) => e.Kind === "stdout")
    .map((e) => e.Message)
    .join("");
  return { output: out, hasError: false };
}

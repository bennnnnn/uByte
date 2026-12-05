/**
 * Verify every Go tutorial step against the real Go toolchain.
 *
 * For each step in content/go/*.steps.json this runs the step's reference
 * `solution` (never sent to the browser — the content loader whitelists
 * fields) and grades it with the exact same logic the app uses
 * (src/lib/step-validation.ts → code-checks.ts):
 *   1. every required codeCheck matches / no forbidden one matches,
 *   2. it isn't the unchanged TODO starter,
 *   3. stdout contains every expectedOutput string.
 *
 * It also reports "no-op" steps: the learner is asked to change something
 * (TODO in the starter, or codeChecks present) yet the untouched starter
 * already passes.
 *
 * Mirrors the Go Playground that production uses (src/app/api/run-code):
 * code is vetted first (`withVet=true` — a vet failure means it never runs),
 * programs without `func main` but with `func TestXxx` run as tests
 * (`go test -v`), and there is no stdin.
 *
 * Usage:  npx tsx scripts/verify-go-steps.ts [slug ...]
 * Exit code 1 on any failure.
 */
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { checkOutput, runCodeChecks, todoNotCompleted } from "../src/lib/code-checks";
import type { CodeCheck } from "../src/lib/tutorial-steps/types";

const run = promisify(execFile);
const CONTENT_DIR = join(process.cwd(), "content", "go");
const CONCURRENCY = 6;
// Generous: the first runs on a cold CI build cache compile parts of the
// standard library (e.g. net/http) and can take well over 30s.
const TIMEOUT_MS = 180_000;

interface Step {
  title: string;
  instruction: string;
  starter: string;
  solution?: string;
  expectedOutput: string[];
  codeChecks?: CodeCheck[];
}

/** Human-readable reason a go command failed (timeouts are reported explicitly). */
function describe(err: unknown): string {
  const e = err as { stdout?: string; stderr?: string; message: string; killed?: boolean; signal?: string };
  if (e.killed || e.signal) return `timed out after ${TIMEOUT_MS / 1000}s (killed with ${e.signal ?? "signal"})`;
  return [e.stderr?.trim(), e.stdout?.trim()].filter(Boolean).join("\n") || e.message;
}

let _goVersion: Promise<string> | null = null;
/** Language version of the local toolchain, e.g. "1.24" (mirrors the playground's default). */
function goVersion(): Promise<string> {
  _goVersion ??= run("go", ["env", "GOVERSION"]).then(({ stdout }) => {
    const m = /^go(\d+\.\d+)/.exec(stdout.trim());
    if (!m) throw new Error(`unexpected GOVERSION: ${stdout}`);
    return m[1];
  });
  return _goVersion;
}

async function runGo(code: string): Promise<{ ok: boolean; stdout: string; stderr: string }> {
  const dir = mkdtempSync(join(tmpdir(), "ubyte-go-"));
  try {
    // The playground has no go.mod: the language version is the toolchain's own.
    writeFileSync(join(dir, "go.mod"), `module play\n\ngo ${await goVersion()}\n`);
    const isTestOnly = !/^func\s+main\s*\(/m.test(code) && /^func\s+Test\w*\s*\(/m.test(code);
    writeFileSync(join(dir, isTestOnly ? "prog_test.go" : "main.go"), code);
    const opts = {
      cwd: dir,
      timeout: TIMEOUT_MS,
      env: { ...process.env, GOFLAGS: "-mod=mod", GOTOOLCHAIN: "local" },
    };
    try {
      await run("go", ["vet", "."], opts);
    } catch (err) {
      return { ok: false, stdout: "", stderr: `go vet failed (the playground would refuse to run it):\n${describe(err)}` };
    }
    const args = isTestOnly ? ["test", "-v", "-count=1", "."] : ["run", "."];
    const { stdout, stderr } = await run("go", args, opts);
    return { ok: true, stdout, stderr };
  } catch (err) {
    return { ok: false, stdout: (err as { stdout?: string }).stdout ?? "", stderr: describe(err) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function grade(step: Step, code: string, stdout: string): string | null {
  const checkMsg = runCodeChecks(code, step.codeChecks);
  if (checkMsg) return `codeCheck failed: ${checkMsg}`;
  if (todoNotCompleted(code, step.starter)) return "unchanged TODO starter";
  if (!checkOutput(stdout, step.expectedOutput)) {
    const missing = step.expectedOutput.filter((s) => !stdout.toLowerCase().includes(s.toLowerCase()));
    return `output missing ${JSON.stringify(missing)}`;
  }
  return null;
}

async function pool<T>(items: T[], fn: (item: T) => Promise<void>) {
  let i = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (i < items.length) await fn(items[i++]);
    }),
  );
}

async function main() {
  const only = new Set(process.argv.slice(2));
  const files = readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith(".steps.json"))
    .filter((f) => only.size === 0 || only.has(f.replace(".steps.json", "")))
    .sort();

  const jobs: { slug: string; n: number; step: Step }[] = [];
  for (const f of files) {
    const steps = JSON.parse(readFileSync(join(CONTENT_DIR, f), "utf8")) as Step[];
    steps.forEach((step, i) => jobs.push({ slug: f.replace(".steps.json", ""), n: i + 1, step }));
  }

  const failures: string[] = [];
  const warnings: string[] = [];

  await pool(jobs, async ({ slug, n, step }) => {
    const id = `${slug} #${n} "${step.title}"`;
    if (typeof step.solution !== "string" || !step.solution.trim()) {
      failures.push(`${id}: missing "solution"`);
      return;
    }
    const sol = await runGo(step.solution);
    if (!sol.ok) {
      failures.push(`${id}: solution does not build/run:\n    ${sol.stderr.trim().split("\n").slice(0, 4).join("\n    ")}`);
      return;
    }
    const verdict = grade(step, step.solution, sol.stdout);
    if (verdict) failures.push(`${id}: solution fails grading — ${verdict}\n    stdout: ${JSON.stringify(sol.stdout.slice(0, 300))}`);

    // No-op detection: the step asks for a change but the untouched starter already passes.
    const asksForChange = /^\s*\/\/\s*TODO\b/m.test(step.starter) || (step.codeChecks?.length ?? 0) > 0;
    if (asksForChange && step.solution.trim() !== step.starter.trim()) {
      const st = await runGo(step.starter);
      if (st.ok && grade(step, step.starter, st.stdout) === null) {
        failures.push(`${id}: no-op — the unchanged starter already passes`);
      }
    }
  });

  failures.sort();
  warnings.sort();
  for (const w of warnings) console.log(`warn  ${w}`);
  for (const f of failures) console.log(`FAIL  ${f}`);
  console.log(`\n${jobs.length} steps checked, ${failures.length} failures.`);
  process.exit(failures.length ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

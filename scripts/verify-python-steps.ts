// Execute only checked-in course materials. Never run submissions from users here.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getAllTutorials, getTutorialBySlug } from "../src/lib/tutorials";
import { getSteps } from "../src/lib/tutorial-steps";
import { prepareCodeForJudge } from "../src/lib/judge0";
import { validateTutorialStep } from "../src/lib/step-validation";
import fixtures from "./python-examples.json";

const examples: Record<string, Record<string, string>> = fixtures;
let guides = 0, verified = 0, failed = 0;
function execute(code: string) {
  const cwd = mkdtempSync(join(tmpdir(), "ubyte-python-"));
  try {
    return execFileSync("python3", ["-I", "-c", prepareCodeForJudge(code, "python")], {
      cwd, encoding: "utf8", timeout: 8000, maxBuffer: 65536, env: { PATH: process.env.PATH, NODE_ENV: "test" },
    }).trimEnd();
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

const chapters = getAllTutorials("python");
if (!chapters.length || Object.keys(examples).length !== chapters.length) {
  throw new Error("The Python chapters and example sets must match.");
}
for (const { slug } of chapters) {
  const tutorial = getTutorialBySlug(slug, "python")!;
  const guide = tutorial.content.match(/```python\n([\s\S]*?)\n```/)?.[1];
  if (!guide || !execute(guide)) throw new Error(`Missing or empty example in ${slug}`);
  guides++;
  const steps = getSteps("python", slug);
  const solutions = examples[slug] ?? {};
  if (!steps.length || Object.keys(solutions).length !== steps.length) {
    throw new Error("Expected one example per exercise in " + slug);
  }
  for (const [index, step] of steps.entries()) {
    const number = index + 1;
    const source = solutions[number];
    if (!source) throw new Error("Missing solution in " + slug + " step " + number);
    const code = source === "@starter" ? step.starter : source;
    try {
      const runOutput = execute(code);
      const result = validateTutorialStep({ code, step, runOutput, hasCompileError: false });
      if (!result.passed) throw new Error(result.message ?? `Unexpected output: ${runOutput}`);
      verified++;
    } catch (error) {
      console.error(slug, number, error instanceof Error ? error.message : error);
      failed++;
    }
  }
}
console.log(`${guides} Python guides, ${verified} exercises passed, ${failed} failed`);
if (failed) process.exitCode = 1;

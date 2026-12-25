export const coursePath = "/tutorial/fastapi";
export const courseTitle = "FastAPI Course: Build a REST API with Python";
export const courseDescription = "Learn FastAPI with editable Python examples, recorded requests and a reading list project. Practice Pydantic, SQLite, authentication and testing.";

export type Sample = {
  method: string;
  path: string;
  select?: string;
  headers?: object;
  json?: unknown;
  message?: string;
  file?: string;
  data?: object;
};

export type Lesson = {
  name: string;
  intro: string;
  title: string;
  slug: string;
  section: string;
  description: string;
  explanation: string;
  task: string;
  source: string;
  before: string;
  after: string;
  secondEdit?: string[];
  exampleRequest?: number;
  requests: Sample[];
  question: string;
  right: string;
  wrong: string;
  docs: string;
};

export type Recording = { status: number | string; headers?: object; body: unknown };

export function solution(lesson: Lesson) {
  const code = lesson.source.replace(lesson.before, () => lesson.after);
  return lesson.secondEdit ? code.replace(lesson.secondEdit[0], () => lesson.secondEdit![1]) : code;
}

// Never infer an arbitrary program's behavior from a keyword or a partial match.
// Indentation and literal contents matter in Python, even in a guided exercise.
export function recordingIndex(code: string, lesson: Lesson) {
  const normalize = (s: string) => s.replace(/\r\n/g, "\n").trimEnd();
  const text = normalize(code);
  if (text === normalize(lesson.source)) return 0;
  if (text === normalize(solution(lesson))) return 1;
  return -1;
}

export function sampleText(sample: Sample) {
  if (sample.message) return `Text frame · ${sample.message}`;
  if (sample.file) return `Multipart · book.txt\n${sample.file}`;
  if (sample.select) return `Schema excerpt · ${sample.select}`;
  if (sample.data) return "Form · " + new URLSearchParams(Object.entries(sample.data)).toString();
  if (sample.headers) return Object.entries(sample.headers).map(([k, v]) => k + ": " + v).join("\n");
  return sample.json !== undefined ? JSON.stringify(sample.json, null, 2) : "";
}

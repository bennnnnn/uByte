// These tutorials run in the browser and have their own progress tracks.
export const courseNames = { fastapi: "FastAPI", html: "HTML" } as const;
export type Course = keyof typeof courseNames;

export function isCourse(value: string): value is Course {
  return Object.hasOwn(courseNames, value);
}

// Guest progress stays in this browser. Never persist code or upload local
// completions to an account another person might use on the same device.
const prefix = "ubyte:python:completed:";

export function guestSteps(slug: string, count: number): number[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(prefix + slug) ?? "[]");
    if (!Array.isArray(list)) return [];
    return [...new Set<number>(list.filter(i => Number.isInteger(i) && i >= 0 && i < count))];
  } catch {
    return [];
  }
}

export function rememberGuestPass(slug: string, count: number, index: number) {
  const done = new Set(guestSteps(slug, count));
  done.add(index);
  try {
    localStorage.setItem(prefix + slug, JSON.stringify([...done]));
  } catch {
    // Private browsing or quota limits must never prevent advancing.
  }
}

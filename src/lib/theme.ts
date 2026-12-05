/**
 * Theme utility — uByte renders in light mode everywhere (the code editor has
 * its own dark styling). Dark mode was retired along with the theme toggle;
 * these helpers only make sure a stale `dark` class or saved preference from
 * an older version can never put a page into a half-dark state.
 */

function forceLight(): void {
  if (typeof window === "undefined") return;
  const html = document.documentElement;
  html.classList.remove("dark");
  if (!html.classList.contains("light")) html.classList.add("light");
}

/** Kept for API compatibility with older callers — always applies light. */
export function applyTheme(theme?: string): void {
  void theme;
  forceLight();
}

/** Kept for API compatibility with older callers — always applies light. */
export function enforceThemeForRoute(): void {
  forceLight();
}

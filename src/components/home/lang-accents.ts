import type { SupportedLanguage } from "@/lib/languages/types";

/**
 * Per-language accent colours for marketing surfaces (cards, marquee chips).
 * Each entry is a Tailwind gradient pair + a soft glow colour (rgba) used in
 * inline radial-gradient backgrounds.
 */
export const LANG_ACCENTS: Record<SupportedLanguage, { gradient: string; glow: string; text: string }> = {
  python:     { gradient: "from-sky-500 to-yellow-400",     glow: "rgba(56,189,248,0.35)",  text: "text-sky-700" },
  go:         { gradient: "from-cyan-400 to-teal-500",      glow: "rgba(34,211,238,0.35)",  text: "text-cyan-700" },
  javascript: { gradient: "from-yellow-300 to-amber-500",   glow: "rgba(250,204,21,0.35)",  text: "text-amber-700" },
  typescript: { gradient: "from-blue-500 to-indigo-500",    glow: "rgba(59,130,246,0.35)",  text: "text-blue-700" },
  sql:        { gradient: "from-emerald-400 to-teal-600",   glow: "rgba(52,211,153,0.35)",  text: "text-emerald-700" },
  java:       { gradient: "from-orange-500 to-red-500",     glow: "rgba(249,115,22,0.35)",  text: "text-orange-800" },
  rust:       { gradient: "from-orange-600 to-amber-700",   glow: "rgba(234,88,12,0.35)",   text: "text-orange-700" },
  cpp:        { gradient: "from-indigo-500 to-blue-700",    glow: "rgba(99,102,241,0.35)",  text: "text-indigo-700" },
  csharp:     { gradient: "from-violet-500 to-fuchsia-600", glow: "rgba(139,92,246,0.35)",  text: "text-violet-700" },
};

/** Marketing order: beginner-friendly first. */
export const FEATURED_LANG_ORDER: SupportedLanguage[] = [
  "python", "javascript", "go", "typescript", "sql", "java", "rust", "csharp", "cpp",
];

export const STARTER_LABELS: Record<SupportedLanguage, string> = {
  python: "Best for beginners",
  go: "Best for backend",
  javascript: "Best for the web",
  typescript: "Best for JS developers",
  sql: "Best for data",
  java: "Best for OOP",
  rust: "Best for systems",
  csharp: "Best for .NET & Unity",
  cpp: "Best for performance",
};

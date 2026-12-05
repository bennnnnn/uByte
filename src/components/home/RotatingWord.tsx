"use client";

import { useEffect, useState } from "react";

interface Props {
  words: string[];
  /** classes applied to each word (use for gradient text — must be per-word) */
  wordClassName?: string;
  /** ms each word stays on screen */
  interval?: number;
  className?: string;
}

/**
 * Cycles through `words` with a vertical slide. The first word is rendered on
 * the server so the headline is complete (and crawlable) without JS.
 * Freezes on the first word for users who prefer reduced motion.
 */
export default function RotatingWord({ words, interval = 2200, className = "", wordClassName = "" }: Props) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), "");

  return (
    <span className={`relative inline-grid align-bottom ${className}`}>
      {/* Invisible sizer keeps width stable for the longest word */}
      <span aria-hidden className="invisible col-start-1 row-start-1">{longest}</span>
      {words.map((word, i) => (
        <span
          key={word}
          aria-hidden={i !== index}
          className={`col-start-1 row-start-1 transition-all duration-500 ease-out ${wordClassName} ${
            i === index
              ? "translate-y-0 opacity-100 blur-none"
              : i === (index - 1 + words.length) % words.length
                ? "-translate-y-[0.6em] opacity-0 blur-sm"
                : "translate-y-[0.6em] opacity-0 blur-sm"
          }`}
        >
          {word}
        </span>
      ))}
    </span>
  );
}

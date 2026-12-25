"use client";

import { useId, useRef, useState } from "react";

export function ExpandExample({ example, children }: {
  example: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  const section = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  function toggle() {
    setOpen(!open);
    requestAnimationFrame(() => {
      const card = section.current;
      if (!card) return;
      if (open) button.current?.focus({ preventScroll: true });
      if (card.getBoundingClientRect().top < 64 || card.getBoundingClientRect().bottom > window.innerHeight) {
        card.scrollIntoView({ block: "start" });
      }
    });
  }

  return (
    <section ref={section} className="relative my-6 -mx-3 scroll-mt-20 rounded-md bg-[#e9edef] px-3 py-4 sm:-mx-5 sm:px-5">
      <h2 className="mb-3 text-2xl font-medium">Example</h2>
      {!open && example}
      <button ref={button} aria-controls={panel} aria-expanded={open} onClick={toggle}
        className={open ? "absolute top-2 right-2 px-3 py-2 text-base font-medium text-emerald-900 hover:underline" : "course-button"}>
        {open ? "Close ×" : "Try it Yourself »"}
      </button>
      <div id={panel} hidden={!open} className="text-base" onKeyDown={event => {
        if (event.key === "Escape") toggle();
      }}>
        {open && children}
      </div>
    </section>
  );
}

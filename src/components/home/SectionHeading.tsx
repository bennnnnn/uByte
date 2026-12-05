import type { ReactNode } from "react";

interface SectionHeadingProps {
  id: string;
  title: ReactNode;
  subtitle: string;
  eyebrow?: string;
  className?: string;
  align?: "center" | "left";
}

export default function SectionHeading({
  id,
  title,
  subtitle,
  eyebrow,
  className = "mb-12",
  align = "center",
}: SectionHeadingProps) {
  const alignCls = align === "center" ? "mx-auto text-center" : "text-left";
  return (
    <div className={`max-w-2xl ${alignCls} ${className}`}>
      {eyebrow && (
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-gradient-to-r from-indigo-50 to-fuchsia-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600 dark:border-indigo-800 dark:from-indigo-950/50 dark:to-fuchsia-950/40 dark:text-indigo-300">
          <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500" />
          {eyebrow}
        </p>
      )}
      <h2 id={id} className="text-3xl font-black tracking-tight text-zinc-900 sm:text-4xl lg:text-5xl dark:text-zinc-100">
        {title}
      </h2>
      <p className="mt-4 text-base leading-relaxed text-zinc-500 sm:text-lg dark:text-zinc-400">{subtitle}</p>
    </div>
  );
}

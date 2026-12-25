import Link from "next/link";
import { notFound } from "next/navigation";
import lessons from "../../../../../content/fastapi/lessons.json";
import responses from "../../../../../content/fastapi/responses.json";
import { coursePath, courseTitle } from "@/lib/fastapi";
import { absoluteUrl, buildBreadcrumbJsonLd } from "@/lib/seo";
import { highlightPython } from "@/lib/highlight-python";
import { Workshop } from "@/components/fastapi/Workshop";
import { courseMetadata } from "../metadata";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return lessons.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const lesson = lessons.find(item => item.slug === slug);
  if (!lesson) notFound();
  return courseMetadata(lesson.title, lesson.description, coursePath + "/" + slug);
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params;
  const index = lessons.findIndex(item => item.slug === slug);
  if (index < 0) notFound();
  const lesson = lessons[index];
  const prev = lessons[index-1];
  const next = lessons[index+1];
  const path = coursePath + "/" + slug;
  const schema = [
    {
      "@context": "https://schema.org", "@type": "LearningResource",
      name: lesson.title, description: lesson.description, url: absoluteUrl(path),
      position: index+1, isAccessibleForFree: true, inLanguage: "en", learningResourceType: "Tutorial",
      isPartOf: { "@type": "Course", name: courseTitle, url: absoluteUrl(coursePath) },
      teaches: lesson.task, author: { "@type": "Organization", name: "uByte" },
    },
    buildBreadcrumbJsonLd([
      { name: "Tutorials", path: "/tutorial" }, { name: "FastAPI", path: coursePath },
      { name: lesson.title, path },
    ]),
  ];
  return (
    <article className="flex-1 bg-slate-50 text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g,"\\u003c") }} />
      <div className="mx-auto max-w-6xl px-4 pb-40 pt-7 sm:px-8">
        <nav aria-label="Course navigation" className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-teal-800">
          <Link href={coursePath}>← FastAPI course</Link>
          <span>Lesson {index+1} of {lessons.length} · {lesson.section}</span>
        </nav>
        <header className="my-7">
          <h1 className="max-w-4xl text-3xl font-black tracking-tight sm:text-4xl">{lesson.title}</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">{lesson.description}</p>
        </header>
        <Workshop key={slug} lesson={lesson} number={index+1} recordings={responses[slug as keyof typeof responses]}
          next={next && { slug: next.slug, title: next.title }}>
          <pre className="max-h-[30rem] overflow-auto whitespace-pre-wrap break-words p-4 text-sm sm:whitespace-pre leading-6"><code dangerouslySetInnerHTML={{ __html: highlightPython(lesson.source) }} /></pre>
        </Workshop>
        <section id="explanation" className="mt-8 max-w-3xl scroll-mt-20">
          <h2 className="text-xl font-bold">How it works</h2>
          <p className="my-3 leading-7 text-slate-700">{lesson.explanation}</p>
          <a href={lesson.docs} className="text-sm font-semibold text-teal-800 underline">FastAPI documentation ↗</a>
          <details className="mt-5 rounded-xl border border-slate-200 bg-white p-4" open={index === 0}>
            <summary className="cursor-pointer font-semibold">Run this example locally</summary>
            <p className="my-3 text-sm leading-6">Download main.py into a new folder. In that folder, use a Python 3.12 virtual environment and run the commands below.</p>
            <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-slate-950 p-4 text-sm leading-6 text-teal-100"><code>{'python -m pip install "fastapi[standard]" pytest\nfastapi dev main.py'}</code></pre>
            <p className="mt-3 text-sm leading-6">Open <code>http://127.0.0.1:8000/docs</code> to explore HTTP operations. Press Ctrl+C to stop the server. {slug === "websockets" && "For the socket example, connect a WebSocket client to ws://127.0.0.1:8000/echo."}</p>
          </details>
        </section>
        <nav aria-label="Adjacent lessons" className="mt-8 flex flex-wrap justify-between gap-5 border-t border-slate-200 pt-6 text-sm font-semibold text-teal-800">
          {prev && <Link href={coursePath + "/" + prev.slug}>← {prev.title}</Link>}
          <Link className="ml-auto" href={next ? coursePath + "/" + next.slug : coursePath}>{next ? next.title : "All lessons"} →</Link>
        </nav>
      </div>
    </article>
  );
}

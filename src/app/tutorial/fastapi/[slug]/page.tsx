import Link from "next/link";
import { notFound } from "next/navigation";
import lessons from "../../../../../content/fastapi/lessons.json";
import { coursePath, courseTitle } from "@/lib/fastapi";
import { absoluteUrl, buildBreadcrumbJsonLd } from "@/lib/seo";
import { Example } from "@/components/fastapi/Example";
import { InlineCode } from "@/components/fastapi/Sample";
import { Exercise } from "@/components/fastapi/Progress";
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
      teaches: lesson.name, author: { "@type": "Organization", name: "uByte" },
    },
    buildBreadcrumbJsonLd([
      { name: "Tutorials", path: "/tutorial" }, { name: "FastAPI", path: coursePath },
      { name: lesson.title, path },
    ]),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g,"\\u003c") }} />
      <h1 className="text-[28px] leading-tight text-balance font-medium tracking-tight sm:text-[40px]">{index === 0 ? "Getting Started with FastAPI" : "FastAPI " + lesson.name}</h1>
      <nav aria-label="Lesson navigation" className="my-5 flex justify-between border-b border-gray-200 pb-5">
        <Link className="fastapi-button" href={prev ? coursePath + "/" + prev.slug : coursePath}>‹ Previous</Link>
        <Link className="fastapi-button" href={next ? coursePath + "/" + next.slug : coursePath}>{next ? "Next ›" : "All lessons"}</Link>
      </nav>
      <p><InlineCode text={lesson.intro} /></p>
      <Example lesson={lesson} />
      <section className="mt-7">
        <h2 className="text-2xl font-medium">How it works</h2>
        {lesson.explanation.split("\n\n").map((text, i) => <p className="mt-3" key={i}><InlineCode text={text} /></p>)}
        <details className="my-4">
          <summary className="font-medium text-emerald-800">Run the example on your computer</summary>
          <p className="my-3">Save the example as <code>main.py</code>. In the same folder, activate a Python 3.12 virtual environment and run these commands.</p>
          <pre className="overflow-x-auto bg-[#f1f3f4] p-4 text-sm"><code>{'python -m pip install "fastapi[standard]" pytest\nfastapi dev main.py'}</code></pre>
          <p className="mt-3">{slug === "websockets" ? <>Connect a WebSocket client to <code>ws://127.0.0.1:8000/echo</code>.</> :
            <>Open <code>http://127.0.0.1:8000/docs</code> in your browser to try the API.</>} Press Ctrl+C to stop the server.</p>
        </details>
        <a href={lesson.docs} className="text-base text-emerald-800 underline">FastAPI documentation</a>
      </section>
      <Exercise key={slug} slug={slug} question={lesson.question} right={lesson.right} wrong={lesson.wrong} position={index} />
      <nav aria-label="Adjacent lessons" className="flex items-start justify-between gap-3">
        <Link className="fastapi-button" href={prev ? coursePath + "/" + prev.slug : coursePath}>‹ Previous</Link>
        <Link className="fastapi-button text-right" href={next ? coursePath + "/" + next.slug : coursePath}>{next ? next.name + " ›" : "All lessons"}</Link>
      </nav>
    </>
  );
}

import Link from "next/link";
import { CourseOutline } from "@/components/fastapi/Progress";
import lessons from "../../../../content/fastapi/lessons.json";
import { coursePath, courseTitle, courseDescription } from "@/lib/fastapi";
import { absoluteUrl, buildCourseJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo";
import { courseMetadata } from "./metadata";

export const metadata = courseMetadata(courseTitle, courseDescription, coursePath);

export default function FastApiCourse() {
  const topics = lessons.map(({ slug, title, section }) => ({ slug, title, section }));
  const schema = [
    {
      ...buildCourseJsonLd({ name: courseTitle, description: courseDescription, url: coursePath }),
      coursePrerequisites: "Basic Python functions, dictionaries and type hints",
      hasPart: topics.map(({slug,title}, i) => ({
        "@type": "LearningResource", name: title, position: i+1, url: absoluteUrl(coursePath + "/" + slug),
      })),
    },
    buildBreadcrumbJsonLd([{ name: "Tutorials", path: "/tutorial" }, { name: "FastAPI", path: coursePath }]),
  ];
  return (
    <div className="flex-1 bg-white text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g,"\\u003c") }} />
      <div className="mx-auto max-w-6xl px-4 pb-32 pt-9 sm:px-8">
        <Link href="/tutorial" className="text-sm font-medium text-teal-800">← All tutorials</Link>
        <header className="grid items-center gap-8 py-9 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">Python · {lessons.length} lessons · Free</p>
            <h1 className="my-4 text-4xl font-black tracking-tight sm:text-5xl">FastAPI course<br/><span className="text-teal-700">Build a reading list API</span></h1>
            <p className="max-w-xl leading-7 text-slate-600">Start with a single GET route. Add validation, SQLite and access rules, then test a complete REST API. Edit Python in your browser and compare recorded FastAPI responses. No installation required.</p>
            <p className="mt-3 text-sm text-slate-600">New to functions or dictionaries? <Link className="font-semibold text-teal-800 underline" href="/tutorial/python">Learn Python first</Link>.</p>
          </div>
          <div className="hidden rounded-2xl bg-slate-950 sm:block p-5 font-mono text-sm text-slate-200 shadow-lg sm:p-7">
            <div className="mb-5 flex items-center gap-2 text-xs text-slate-400">
              <span className="h-2 w-2 rounded-full bg-teal-400" />Reading list · Sample exchange
            </div>
            <div><span className="font-bold text-teal-300">POST</span> /books</div>
            <pre className="mt-3 text-amber-200">{'{"title": "Drift"}'}</pre>
            <div className="my-5 border-t border-slate-700" />
            <div className="text-teal-300">201 Created</div>
            <pre className="mt-3">{JSON.stringify({ id: 2, title: "Drift", read: false }, null, 2)}</pre>
          </div>
        </header>
        <CourseOutline topics={topics} />
      </div>
    </div>
  );
}

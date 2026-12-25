import Link from "next/link";
import { Start } from "@/components/course/Progress";
import { Example } from "@/components/fastapi/Example";
import lessons from "../../../../content/fastapi/lessons.json";
import { coursePath, courseTitle, courseDescription } from "@/lib/fastapi";
import { absoluteUrl, buildCourseJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo";
import { courseMetadata } from "@/lib/course-metadata";

export const metadata = courseMetadata(courseTitle, courseDescription, coursePath);

export default function FastApiCourse() {
  const schema = [
    {
      ...buildCourseJsonLd({ name: courseTitle, description: courseDescription, url: coursePath }),
      coursePrerequisites: "Basic Python functions, dictionaries and type hints",
      hasPart: lessons.map(({slug,title}, i) => ({
        "@type": "LearningResource", name: title, position: i+1, url: absoluteUrl(coursePath + "/" + slug),
      })),
    },
    buildBreadcrumbJsonLd([{ name: "Tutorials", path: "/tutorial" }, { name: "FastAPI", path: coursePath }]),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g,"\\u003c") }} />
      <h1 className="text-4xl font-medium tracking-tight sm:text-[40px]">FastAPI Tutorial</h1>
      <p className="mt-5">FastAPI is a Python framework for building web APIs.</p>
      <p className="my-4">In this tutorial, you’ll build a reading list API. You’ll learn how to add books, look them up by ID and mark them as read.</p>
      <Start course="fastapi" slugs={lessons.map(item => item.slug)} />
      <h2 className="mt-8 border-t border-gray-200 pt-6 text-2xl font-medium">Your first FastAPI app</h2>
      <p className="mt-3">This app returns a greeting when you visit <code>/</code>. Try changing the greeting in your browser.</p>
      <Example lesson={lessons[0]} showResult={false} />
      <h2 className="mt-8 text-2xl font-medium">Before you start</h2>
      <p className="mt-3">It helps to know Python functions, dictionaries and type hints. You can review them in the <Link className="text-emerald-800 underline" href="/tutorial/python">Python tutorial</Link>.</p>
      <p className="mt-3">You can follow all {lessons.length} lessons without installing FastAPI. Each example includes a saved response.</p>
      <div className="mt-6"><Link className="course-button" href={coursePath + "/" + lessons[0].slug}>Getting Started ›</Link></div>
    </>
  );
}

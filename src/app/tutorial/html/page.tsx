import Link from "next/link";
import { Start } from "@/components/course/Progress";
import { CodeExample } from "@/components/course/CodeExample";
import { HtmlExample } from "@/components/course/HtmlExample";
import lessons from "../../../../content/html/lessons.json";
import { coursePath, courseTitle, courseDescription } from "./course";
import { absoluteUrl, buildCourseJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo";
import { courseMetadata } from "@/lib/course-metadata";

export const metadata = courseMetadata(courseTitle, courseDescription, coursePath);

export default function HtmlCourse() {
  const schema = [
    {
      ...buildCourseJsonLd({ name: courseTitle, description: courseDescription, url: coursePath }),
      coursePrerequisites: "No previous coding experience",
      hasPart: lessons.map(({slug,title}, i) => ({
        "@type": "LearningResource", name: title, position: i+1, url: absoluteUrl(coursePath + "/" + slug),
      })),
    },
    buildBreadcrumbJsonLd([{ name: "Tutorials", path: "/tutorial" }, { name: "HTML", path: coursePath }]),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g,"\\u003c") }} />
      <h1 className="text-4xl font-medium tracking-tight sm:text-[40px]">HTML Tutorial</h1>
      <p className="mt-5">HTML stands for HyperText Markup Language. It gives a web page its structure.</p>
      <p className="my-4">Start with a heading and a paragraph. By the end, you’ll build an event page with an illustration, a schedule and an expandable packing list.</p>
      <Start course="html" slugs={lessons.map(item => item.slug)} />
      <h2 className="mt-8 border-t border-gray-200 pt-6 text-2xl font-medium">Your first HTML page</h2>
      <p className="mt-3">Select Try it Yourself, change the greeting and press Run to see your page here.</p>
      <HtmlExample source={lessons[0].source}><CodeExample lang="html" source={lessons[0].source} /></HtmlExample>
      <p className="mb-6">The <code>&lt;h1&gt;</code> tags mark a heading. The <code>&lt;p&gt;</code> tags mark a paragraph.</p>
      <Link className="course-button" href={coursePath + "/" + lessons[0].slug}>Getting Started ›</Link>
    </>
  );
}

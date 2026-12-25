import Link from "next/link";
import { absoluteUrl, buildBreadcrumbJsonLd } from "@/lib/seo";
import { courseNames, type Course } from "@/lib/courses";
import { InlineCode } from "./InlineCode";
import { Exercise } from "./Progress";

type Lesson = {
  slug: string; title: string; name: string; description: string;
  intro: string; explanation: string; question: string; right: string; wrong: string;
};

export function CourseLesson({ course, courseTitle, lessons, index, example, children }: {
  course: Course;
  courseTitle: string;
  lessons: Lesson[];
  index: number;
  example: React.ReactNode;
  children?: React.ReactNode;
}) {
  const name = courseNames[course];
  const coursePath = "/tutorial/" + course;
  const slug = lessons[index].slug;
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
      { name: "Tutorials", path: "/tutorial" }, { name, path: coursePath },
      { name: lesson.title, path },
    ]),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g,"\\u003c") }} />
      <h1 className="text-[28px] leading-tight text-balance font-medium tracking-tight sm:text-[40px]">{index === 0 ? "Getting Started with " + name : name + " " + lesson.name}</h1>
      <nav aria-label="Lesson navigation" className="my-5 flex justify-between border-b border-gray-200 pb-5">
        <Link className="course-button" href={prev ? coursePath + "/" + prev.slug : coursePath}>‹ Previous</Link>
        <Link className="course-button" href={next ? coursePath + "/" + next.slug : coursePath}>{next ? "Next ›" : "All lessons"}</Link>
      </nav>
      <p><InlineCode text={lesson.intro} /></p>
      {example}
      <section className="mt-7">
        <h2 className="text-2xl font-medium">How it works</h2>
        {lesson.explanation.split("\n\n").map((text, i) => <p className="mt-3" key={i}><InlineCode text={text} /></p>)}
        {children}
      </section>
      <Exercise course={course} key={slug} slug={slug} question={lesson.question} right={lesson.right} wrong={lesson.wrong} position={index} />
      <nav aria-label="Adjacent lessons" className="flex items-start justify-between gap-3">
        <Link className="course-button" href={prev ? coursePath + "/" + prev.slug : coursePath}>‹ Previous</Link>
        <Link className="course-button text-right" href={next ? coursePath + "/" + next.slug : coursePath}>{next ? next.name + " ›" : "All lessons"}</Link>
      </nav>
    </>
  );
}

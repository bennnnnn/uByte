import type { Course } from "@/lib/courses";
import { Sidebar } from "./Progress";
import "./tutorial.css";

export function CourseLayout({ course, lessons, children }: {
  course: Course;
  lessons: { slug: string; name: string; section: string }[];
  children: React.ReactNode;
}) {
  const topics = lessons.map(({ slug, name, section }) => ({ slug, name, section }));
  return (
    <div className="course-tutorial flex-1 bg-white text-[#192125] lg:flex">
      <Sidebar course={course} topics={topics} />
      <article className="mx-auto w-full min-w-0 max-w-[960px] px-5 pt-6 pb-32 text-[17px] leading-[1.65] sm:px-10 sm:pt-9">
        {children}
      </article>
    </div>
  );
}

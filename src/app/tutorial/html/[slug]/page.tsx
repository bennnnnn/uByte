import { notFound } from "next/navigation";
import lessons from "../../../../../content/html/lessons.json";
import { coursePath, courseTitle } from "../course";
import { CourseLesson } from "@/components/course/CourseLesson";
import { CodeExample } from "@/components/course/CodeExample";
import { HtmlExample } from "@/components/course/HtmlExample";
import { courseMetadata } from "@/lib/course-metadata";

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
  const { source } = lessons[index];
  return (
    <CourseLesson course="html" courseTitle={courseTitle} lessons={lessons} index={index}
      example={<HtmlExample key={slug} source={source}><CodeExample lang="html" source={source} /></HtmlExample>} />
  );
}

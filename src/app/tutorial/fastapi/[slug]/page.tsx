import { notFound } from "next/navigation";
import lessons from "../../../../../content/fastapi/lessons.json";
import { coursePath, courseTitle } from "@/lib/fastapi";
import { CourseLesson } from "@/components/course/CourseLesson";
import { Example } from "@/components/fastapi/Example";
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
  const lesson = lessons[index];
  return (
    <CourseLesson course="fastapi" courseTitle={courseTitle} lessons={lessons} index={index} example={<Example lesson={lesson} />}>
      <details className="my-4">
        <summary className="font-medium text-emerald-800">Run the example on your computer</summary>
        <p className="my-3">Save the example as <code>main.py</code>. In the same folder, activate a Python 3.12 virtual environment and run these commands.</p>
        <pre className="overflow-x-auto bg-[#f1f3f4] p-4 text-sm"><code>{'python -m pip install "fastapi[standard]" pytest\nfastapi dev main.py'}</code></pre>
        <p className="mt-3">{slug === "websockets" ? <>Connect a WebSocket client to <code>ws://127.0.0.1:8000/echo</code>.</> :
          <>Open <code>http://127.0.0.1:8000/docs</code> in your browser to try the API.</>} Press Ctrl+C to stop the server.</p>
      </details>
      <a href={lesson.docs} className="text-base text-emerald-800 underline">FastAPI documentation</a>
    </CourseLesson>
  );
}

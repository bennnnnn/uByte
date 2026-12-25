import lessons from "../../../../content/html/lessons.json";
import { CourseLayout } from "@/components/course/CourseLayout";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <CourseLayout course="html" lessons={lessons}>{children}</CourseLayout>;
}

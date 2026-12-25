import lessons from "../../../../content/fastapi/lessons.json";
import { CourseLayout } from "@/components/course/CourseLayout";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <CourseLayout course="fastapi" lessons={lessons}>{children}</CourseLayout>;
}

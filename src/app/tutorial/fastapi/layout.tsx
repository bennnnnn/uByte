import lessons from "../../../../content/fastapi/lessons.json";
import { Sidebar } from "@/components/fastapi/Progress";
import "./tutorial.css";

export default function FastApiLayout({ children }: { children: React.ReactNode }) {
  const topics = lessons.map(({ slug, name, section }) => ({ slug, name, section }));
  return (
    <div className="fastapi-tutorial flex-1 bg-white text-[#192125] lg:flex">
      <Sidebar topics={topics} />
      <article className="mx-auto w-full min-w-0 max-w-[960px] px-5 pt-6 pb-32 text-[17px] leading-[1.65] sm:px-10 sm:pt-9">
        {children}
      </article>
    </div>
  );
}

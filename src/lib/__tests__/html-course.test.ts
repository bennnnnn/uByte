import { describe, expect, it, vi } from "vitest";
import lessons from "../../../content/html/lessons.json";
import { absoluteUrl } from "@/lib/seo";
import sitemap from "@/app/sitemap";
import { generateMetadata, generateStaticParams } from "@/app/tutorial/html/[slug]/page";

vi.mock("@/lib/db/blog-posts", () => ({ getAllDbBlogPosts: async () => [] }));

describe("HTML tutorial", () => {
  it("generates a unique indexed page for every lesson", async () => {
    const paths = generateStaticParams().map(item => item.slug);
    const urls = (await sitemap()).map(entry => entry.url);
    expect(paths).toEqual(lessons.map(lesson => lesson.slug));
    expect(new Set(paths).size).toBe(lessons.length);
    expect(new Set(lessons.map(item => item.title)).size).toBe(lessons.length);
    expect(new Set(lessons.map(item => item.description)).size).toBe(lessons.length);
    expect(urls).toContain(absoluteUrl("/tutorial/html"));
    for (const lesson of lessons) {
      const url = absoluteUrl("/tutorial/html/" + lesson.slug);
      const metadata = await generateMetadata({ params: Promise.resolve({ slug: lesson.slug }) });
      expect(lesson.title).toContain("HTML");
      expect(metadata.title).toBe(lesson.title);
      expect(metadata.description).toBe(lesson.description);
      expect(metadata.alternates?.canonical).toBe(url);
      expect(metadata.openGraph?.url).toBe(url);
      expect(urls).toContain(url);
      expect(lesson.right).not.toEqual(lesson.wrong);
      expect(lesson.source.trim()).not.toBe("");
    }
  });
});

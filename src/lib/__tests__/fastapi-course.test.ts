import { describe, it, expect, vi } from "vitest";
import lessons from "../../../content/fastapi/lessons.json";
import responses from "../../../content/fastapi/responses.json";
import { coursePath, recordingIndex, sampleText, solution } from "@/lib/fastapi";
import { absoluteUrl } from "@/lib/seo";
import sitemap from "@/app/sitemap";
import { generateMetadata, generateStaticParams } from "@/app/tutorial/fastapi/[slug]/page";

vi.mock("@/lib/db/blog-posts", () => ({ getAllDbBlogPosts: async () => [] }));

describe("FastAPI course", () => {
  it("has one searchable canonical page per lesson", async () => {
    const urls = (await sitemap()).map(x => x.url);
    const routes = generateStaticParams().map(x => x.slug);
    expect(routes).toEqual(lessons.map(x => x.slug));
    expect(new Set(routes).size).toBe(lessons.length);
    expect(new Set(lessons.map(x => x.title)).size).toBe(lessons.length);
    expect(new Set(lessons.map(x => x.description)).size).toBe(lessons.length);
    expect(urls.filter(url => url.startsWith(absoluteUrl(coursePath)))).toHaveLength(lessons.length + 1);
    for (const { slug, title, description } of lessons) {
      const meta = await generateMetadata({ params: Promise.resolve({slug}) });
      const url = absoluteUrl(coursePath + "/" + slug);
      expect(title).toContain("FastAPI");
      expect(meta.title).toBe(title);
      expect(meta.description).toBe(description);
      expect(meta.alternates?.canonical).toBe(url);
      expect(meta.openGraph?.url).toBe(url);
      expect(urls).toContain(url);
    }
  });

  it("has a readable heading and a valid example for every lesson", () => {
    expect(new Set(lessons.map(x => x.name)).size).toBe(lessons.length);
    for (const lesson of lessons) {
      const index = lesson.exampleRequest ?? 0;
      expect(lesson.requests[index]).toBeDefined();
      expect(responses[lesson.slug as keyof typeof responses][0][index]).toBeDefined();
      for (const text of [lesson.intro, lesson.explanation, lesson.question, lesson.task, lesson.right, lesson.wrong]) {
        expect(text.trim()).not.toBe("");
        expect(text.split("`").length % 2).toBe(1);
      }
    }
  });

  it.each(lessons)("pairs both code variants with real samples for $slug", lesson => {
    const pairs = responses[lesson.slug as keyof typeof responses];
    expect(lesson.requests.length).toBe(2);
    expect(pairs.map(group => group.length)).toEqual([2, 2]);
    expect(pairs[0][0]).not.toEqual(pairs[1][0]);
    const [first, second] = lesson.requests.map(req => [req.method, req.path, sampleText(req)]);
    expect(first).not.toEqual(second);
    expect(lesson.right).not.toEqual(lesson.wrong);
    expect(recordingIndex(lesson.source, lesson)).toBe(0);
    const edited = solution(lesson);
    expect(recordingIndex(edited.replaceAll("\n", "\r\n"), lesson)).toBe(1);
    expect(recordingIndex(edited + "\nprint(1)", lesson)).toBe(-1);
  });
});

import { describe, it, expect, vi } from "vitest";
import { getAllTutorials, getTutorialBySlug } from "../tutorials";
import { getSteps } from "../tutorial-steps";
import { validateTutorialStep } from "../step-validation";
import { absoluteUrl } from "../seo";
import sitemap from "@/app/sitemap";
import { generateMetadata, generateStaticParams } from "@/app/tutorial/[lang]/[slug]/page";

vi.mock("@/lib/db/blog-posts", () => ({ getAllDbBlogPosts: async () => [] }));
vi.mock("@/components/InteractiveTutorial", () => ({ default: () => null }));
vi.mock("@/components/TutorialRating", () => ({ default: () => null }));
vi.mock("@/components/TutorialDiscussion", () => ({ default: () => null }));

describe("Python chapter pages", () => {
  it("provides a unique title, description, example and sitemap URL per chapter", async () => {
    const titles = new Set();
    const descriptions = new Set();
    const pages = getAllTutorials("python");
    const routes = (await generateStaticParams()).filter(p => p.lang === "python");
    const urls = (await sitemap()).map(p => p.url);
    expect(routes.length).toBeGreaterThan(0);
    expect(routes).toHaveLength(pages.length);
    for (const params of routes) {
      const url = absoluteUrl(`/tutorial/python/${params.slug}`);
      const meta = await generateMetadata({ params: Promise.resolve(params) });
      const chapter = getTutorialBySlug(params.slug, "python")!;
      expect(meta.alternates?.canonical).toBe(url);
      expect(meta.openGraph?.url).toBe(url);
      expect(urls.filter(item => item === url)).toHaveLength(1);
      expect(meta.title).toBe(chapter.seoTitle);
      expect(chapter.seoTitle).toContain("Python");
      expect(meta.description).toBe(chapter.description);
      expect(chapter.description).toContain(" ");
      expect(chapter.content).toMatch(/## .+\?[\s\S]*```python\n[\s\S]+\n```/);
      expect(getSteps("python", params.slug).length).toBeGreaterThan(0);
      titles.add(meta.title);
      descriptions.add(meta.description);
    }
    expect(titles.size).toBe(pages.length);
    expect(descriptions.size).toBe(pages.length);
  });
});

function passes(slug: string, number: number, code: string, runOutput: string) {
  const step = getSteps("python", slug)[number - 1];
  return validateTutorialStep({ code, step, runOutput, hasCompileError: false }).passed;
}

describe("Python onboarding", () => {
  it.each([3, 4])("accepts code added below the starter comment at step %i", number => {
    const slug = "getting-started";
    const { starter } = getSteps("python", slug)[number - 1];
    const additions = 'print("a")';
    expect(passes(slug, number, starter, "unchanged")).toBe(false);
    expect(passes(slug, number, starter + "\n" + additions, "a")).toBe(true);
  });

  it("requires a calculation and a quoted expression in the new café exercise", () => {
    const step = getSteps("python", "getting-started")[5];
    const code = step.starter + "\nprint(3 + 4)\nprint('3 + 4')";
    expect(passes("getting-started", 6, step.starter, "Tea and muffin")).toBe(false);
    expect(passes("getting-started", 6, code, "Tea and muffin\n7\n3 + 4")).toBe(true);
  });

  it("accepts equivalent Python syntax", () => {
    expect(passes("getting-started", 10, "print('Chapter 1 complete!')", "Chapter 1 complete!")).toBe(true);
    expect(passes("variables", 2, "name = 'Ada'\nprint(name)", "Ada")).toBe(true);
    expect(passes("variables", 3, "age = 25\nyear = 2026\nprint(age, year)", "25 2026")).toBe(true);
    expect(passes("variables", 5, "score=50\nprint(score)\nscore+=10\nprint(score)\nscore+=10\nprint(score)", "50\n60\n70")).toBe(true);
    expect(passes("variables", 6, "city, country='London','UK'\nprint(city, country)", "London UK")).toBe(true);
    const profile = "name='Ada'\nage=25\ncity='London'\nlanguage='Python'\nprint(name)\nprint(age)\nprint(city)\nprint(language)";
    expect(passes("variables", 10, profile, "Ada\n25\nLondon\nPython")).toBe(true);
    const values = "name='Ada'\nage=25\nprice=5.99\nready=True\nresult=None\nprint(name, age, price, ready, result)";
    expect(passes("data-types", 12, values, "Ada 25 5.99 True None")).toBe(true);
    expect(passes("string-methods", 2, "result = greeting[7:-1]", "Python")).toBe(true);
    expect(passes("string-methods", 6, "sentence = ' '.join(words)", "Python is awesome")).toBe(true);
  });

  it("counts all occurrences of o in the actual exercise", () => {
    const step = getSteps("python", "string-methods")[3];
    const sentence = step.starter.match(/sentence = "(.+)"/)![1];
    const code = step.starter.replace("= 0", '= sentence.find("world")').replace("= 0", '= sentence.count("o")');
    const output = `'world' starts at index ${sentence.indexOf("world")}\nThere are ${sentence.split("o").length - 1} o's`;
    expect(passes("string-methods", 4, code, output)).toBe(true);
    expect(passes("string-methods", 4, code, output.replace("4", "3"))).toBe(false);
  });
});

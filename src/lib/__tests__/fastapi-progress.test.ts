import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/progress/route";
import { GET as search } from "@/app/api/search/route";
import { addXp, markComplete } from "@/lib/db";

vi.mock("@/lib/auth", () => ({ getCurrentUser: async () => ({userId: 7}) }));
vi.mock("@/lib/rate-limit", () => ({
  getClientIp: () => "127.0.0.1", checkRateLimit: async () => ({ limited: false }),
}));
vi.mock("@/lib/db", () => ({
  markComplete: vi.fn(), addXp: vi.fn(), logActivity: vi.fn(),
  getUserById: async () => ({}), updateStreak: async () => ({streak_days: 1}),
  getProgress: async () => ["getting-started"],
}));
vi.mock("@/lib/badges", () => ({ checkBadges: async () => [] }));

function complete(slug: string, lang = "fastapi") {
  return POST(new NextRequest("https://www.ubyte.dev/api/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: "csrf_token=test", "x-csrf-token": "test" },
    body: JSON.stringify({slug, lang, completed: true}),
  }));
}

describe("Course progress and search", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("keeps the framework separate from the programming languages", async () => {
    vi.mocked(markComplete).mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    expect((await complete("getting-started")).status).toBe(200);
    expect((await complete("getting-started")).status).toBe(200);
    expect(markComplete).toHaveBeenCalledWith(7, "getting-started", "fastapi");
    expect(addXp).toHaveBeenCalledExactlyOnceWith(7, 10);
  });

  it("rejects an unknown slug before writing a completion", async () => {
    expect((await complete("not-a-lesson")).status).toBe(400);
    expect(markComplete).not.toHaveBeenCalled();
  });

  it("still saves Python to its own track", async () => {
    vi.mocked(markComplete).mockResolvedValueOnce(true);
    expect((await complete("getting-started", "python")).status).toBe(200);
    expect(markComplete).toHaveBeenCalledWith(7, "getting-started", "python");
    expect(addXp).toHaveBeenCalledExactlyOnceWith(7, 10);
  });

  it("finds framework lessons by topic", async () => {
    const response = await search(new NextRequest("https://www.ubyte.dev/api/search?q=WebSockets&lang=fastapi"));
    const { results } = await response.json();
    expect(results).toContainEqual(expect.objectContaining({slug:"websockets", lang:"fastapi"}));
  });

  it("saves HTML independently and rejects slugs from another course", async () => {
    vi.mocked(markComplete).mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    expect((await complete("getting-started", "html")).status).toBe(200);
    expect((await complete("getting-started", "html")).status).toBe(200);
    expect(markComplete).toHaveBeenCalledWith(7, "getting-started", "html");
    expect(addXp).toHaveBeenCalledExactlyOnceWith(7, 10);
    expect((await complete("websockets", "html")).status).toBe(400);
    expect(markComplete).toHaveBeenCalledTimes(2);
  });

  it("filters search results to HTML when requested", async () => {
    const response = await search(new NextRequest("https://www.ubyte.dev/api/search?q=forms&lang=html"));
    const { results } = await response.json();
    expect(results).toContainEqual(expect.objectContaining({ slug: "forms", lang: "html" }));
    expect(results.every((entry: { lang: string }) => entry.lang === "html")).toBe(true);
  });
});

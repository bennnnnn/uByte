import { test, expect } from "@playwright/test";

const course = "/tutorial/fastapi";
const first = course + "/getting-started";

test("a guest can edit, compare responses and resume on a phone without a runner", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.route("**/api/app-state", r => r.fulfill({ json: { user: null } }));
  const calls: string[] = [];
  page.on("request", req => {
    if (/\/api\/(run-code|judge-code|code-drafts|progress|code-snapshots)/.test(req.url())) calls.push(req.url());
  });
  await page.goto(first);
  await page.getByRole("button", { name: "Essential only" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await expect(page.getByRole("heading", { name: "Getting Started with FastAPI" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Edit code/ })).toHaveCount(0);
  await expect(page.locator("article pre").first()).toContainText("def hello():");
  const example = page.locator("article pre").first();
  expect(await example.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await expect(page.locator("article pre:visible").nth(2)).toContainText("Hello, reader!");
  await page.getByRole("button", { name: "FastAPI lessons" }).click();
  await expect(page.getByRole("dialog").getByRole("link", { name: "Path Parameters" })).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  const editor = page.getByRole("textbox", { name: "Python editor" });
  await expect(editor).toBeHidden();
  await page.getByRole("button", { name: /Try it Yourself/ }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(first);
  const request = page.getByRole("combobox", { name: "Example request" });
  await request.selectOption("1");
  await expect(page.getByText(/Method Not Allowed/)).toBeVisible();
  await request.selectOption("0");
  const start = await editor.inputValue();
  await editor.fill("print('custom')");
  await expect(page.getByText(/No preview for this code/)).toBeVisible();
  await editor.fill(start.replace("Hello, reader!", "Hello, Ada!"));
  await expect(page.locator('[aria-live="polite"] pre').filter({hasText: "Hello, Ada!"})).toBeVisible();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(editor).toHaveValue(start);
  await page.getByRole("button", { name: "Show solution" }).click();
  await expect(editor).toHaveValue(start.replace("Hello, reader!", "Hello, Ada!"));
  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "By the Python function name" }).click();
  await expect(page.getByText(/Try again/)).toBeVisible();
  await page.getByRole("button", { name: "By the HTTP method and path" }).click();
  await expect(page.getByText(/Lesson complete/)).toBeVisible();
  await page.goto(course);
  const resume = page.getByRole("link", { name: /Continue learning/ });
  await expect(resume).toHaveAttribute("href", course + "/swagger-ui-openapi");
  expect(calls).toEqual([]);
});

test("a signed-in completion saves only the FastAPI lesson identifier and allows retry", async ({ page }) => {
  await page.route("**/api/app-state", r => r.fulfill({ json: {
    user: {id: 42, name: "Test", email: "test@example.com"}, progress: {python: ["getting-started"]},
  } }));
  await page.route("**/api/profile", r => r.fulfill({ json: {} }));
  const posts: unknown[] = [];
  await page.route("**/api/progress", r => {
    posts.push(r.request().postDataJSON());
    return r.fulfill({ status: posts.length === 1 ? 503 : 200, json: {progress: ["getting-started"]} });
  });
  await page.goto(first);
  await page.getByRole("button", { name: "Essential only" }).click();
  const menu = page.getByRole("button", { name: "FastAPI lessons" });
  const mobile = await menu.isVisible();
  if (mobile) await menu.click();
  const nav = page.getByRole(mobile ? "dialog" : "navigation", { name: "FastAPI lessons" });
  await expect(nav.getByRole("link", { name: "Getting Started" })).toHaveAttribute("aria-current", "page");
  if (mobile) await nav.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "By the HTTP method and path" }).click();
  await page.getByRole("button", { name: "Retry save" }).click();
  await expect(page.getByText(/Lesson complete/)).toBeVisible();
  const expected = {slug: "getting-started", lang: "fastapi", completed: true};
  expect(posts).toEqual([expected, expected]);
});

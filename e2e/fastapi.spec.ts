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
  await page.getByRole("button", { name: "B · POST" }).click();
  await expect(page.getByText("Method Not Allowed", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "A · GET" }).click();
  await page.getByRole("button", { name: "Edit code" }).click();
  const editor = page.getByRole("textbox", { name: "Python editor" });
  const start = await editor.inputValue();
  await editor.fill("print('custom')");
  await expect(page.getByText(/No recording for this edit/)).toBeVisible();
  await editor.fill(start.replace("Hello, reader!", "Hello, Ada!"));
  await expect(page.locator('[aria-live="polite"] pre').filter({hasText: "Hello, Ada!"})).toBeVisible();
  await page.getByRole("button", { name: "The Python function name" }).click();
  await expect(page.getByText(/Try again. Compare/)).toBeVisible();
  await page.getByRole("button", { name: "The HTTP method and path" }).click();
  await page.getByRole("button", { name: "Complete lesson", exact: true }).click();
  await expect(page.getByText(/Saved in this browser/)).toBeVisible();
  await page.goto(course);
  const resume = page.getByRole("link", { name: /Resume course/ });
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
  await page.getByText("Show the guided change").click();
  await page.getByRole("button", { name: "Load solution" }).click();
  await page.getByRole("button", { name: "The HTTP method and path" }).click();
  await page.getByRole("button", { name: "Complete lesson", exact: true }).click();
  await page.getByRole("button", { name: "Retry save" }).click();
  await expect(page.getByText(/Saved to your account/)).toBeVisible();
  const expected = {slug: "getting-started", lang: "fastapi", completed: true};
  expect(posts).toEqual([expected, expected]);
});

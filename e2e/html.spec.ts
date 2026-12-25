import { expect, test } from "@playwright/test";

const course = "/tutorial/html";
const first = course + "/getting-started";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/app-state", route => route.fulfill({ json: { user: null } }));
});

test("HTML examples run inline and preserve edits when collapsed", async ({ page, context }) => {
  const calls: string[] = [];
  page.on("request", req => {
    if (/\/api\/(run-code|code-drafts|code-snapshots|progress)/.test(req.url())) calls.push(req.url());
  });
  await page.goto(first);
  await page.getByRole("button", { name: "Essential only" }).click();
  const expand = page.getByRole("button", { name: /Try it Yourself/ });
  const editor = page.getByRole("textbox", { name: "HTML editor" });
  const result = page.frameLocator('iframe[title="HTML result"]');
  await expect(editor).toBeHidden();
  await expand.click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(result.getByRole("heading")).toHaveText("My first page");
  const source = await editor.inputValue();
  const edit = "<h2>My garden</h2><p>Mint</p>";
  await editor.fill(edit);
  await expect(result.getByRole("heading")).toHaveText("My first page");
  await page.getByRole("button", { name: /^Run/ }).click();
  await expect(result.getByRole("heading")).toHaveText("My garden");
  await expect(page).toHaveURL(first);
  expect(context.pages()).toHaveLength(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: /Close/ }).click();
  await expect(editor).toBeHidden();
  await expand.click();
  await expect(editor).toHaveValue(edit);
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(editor).toHaveValue(source);
  await expect(result.getByRole("heading")).toHaveText("My first page");
  await editor.press("Escape");
  await page.getByRole("button", { name: "<p>" }).click();
  await expect(page.getByText(/Lesson complete/)).toBeVisible();
  await page.goto(course);
  await expect(page.getByRole("link", { name: /Continue learning/ })).toHaveAttribute("href", course + "/document-structure");
  expect(await page.evaluate(() => localStorage.getItem("ubyte:fastapi:completed"))).toBeNull();
  expect(calls).toEqual([]);
});

test("the course introduction renders markup and CSS in a sandbox", async ({ page }) => {
  await page.goto(course);
  await page.getByRole("button", { name: "Essential only" }).click();
  await page.getByRole("button", { name: /Try it Yourself/ }).click();
  const frame = page.locator('iframe[title="HTML result"]');
  await expect(frame).toHaveAttribute("sandbox", "");
  await page.getByRole("textbox", { name: "HTML editor" }).fill(
    '<style>p {color: teal}</style><p>Safe</p><script>document.querySelector("p").textContent="Changed"</script>'
  );
  await page.getByRole("button", { name: /^Run/ }).click();
  const text = frame.contentFrame().locator("p");
  await expect(text).toHaveText("Safe");
  await expect(text).toHaveCSS("color", "rgb(0, 128, 128)");
  await expect(page).toHaveURL(course);
});

test("bookmarks jump inside the example and keep the lesson URL", async ({ page, isMobile }) => {
  await page.goto(course + "/links");
  await page.getByRole("button", { name: "Essential only" }).click();
  await page.getByRole("button", { name: /Try it Yourself/ }).click();
  const result = page.frameLocator('iframe[title="HTML result"]');
  // Wait for the expanded card to scroll into view before acting inside the frame.
  await expect(page.locator("article section").first()).toBeInViewport({ ratio: 0.99 });
  const bookmark = result.getByRole("link", { name: "See opening hours" });
  if (isMobile) await bookmark.tap();
  else await bookmark.click();
  await expect(result.locator("#hours")).toBeInViewport();
  await expect(page).toHaveURL(course + "/links");
});

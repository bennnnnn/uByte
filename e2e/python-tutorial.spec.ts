import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 360, height: 640 } });

test("Python works over the guest limit and resumes without hiding Run", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ubyte_guest_lessons", "16");
  });
  await page.route("**/api/app-state", route => route.fulfill({ json: { user: null } }));
  await page.route("**/api/run-code", route => route.fulfill({
    json: { Events: [{ Kind: "stdout", Message: "I love Python!\n" }] },
  }));
  await page.route("**/api/step-check", route => route.fulfill({ json: { ok: true } }));
  await page.goto("/tutorial/python/getting-started");
  await expect(page.getByRole("button", { name: "Essential only" })).toBeVisible();
  await page.getByRole("button", { name: "Open code editor" }).click();
  await page.getByRole("button", { name: "Run and check this step" }).click();
  await expect(page.getByRole("button", { name: "Next Step" })).toBeVisible();
  await page.getByRole("button", { name: "Essential only" }).click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Make it say your name" })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Chapter progress" })).toHaveAttribute("value", "1");
  await page.locator("summary").filter({ hasText: "Example and chapter guide" }).click();
  await page.locator('a[data-exercise="2"]').click();
  await expect(page.getByRole("heading", { name: "Add a second line" })).toBeVisible();
  await expect(page).toHaveURL(/getting-started\?step=2$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/tutorial\/python\/getting-started$/);
});

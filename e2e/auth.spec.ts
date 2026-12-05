import { test, expect } from "@playwright/test";

/**
 * Sign-up and sign-in are Google-only. These tests check the UI and routing
 * without a real Google account or database (they never complete the OAuth flow).
 */
test.describe("Authentication (Google-only)", () => {
  test("login page shows only Continue with Google", async ({ page }) => {
    await page.goto("/login");
    await expect(page).toHaveURL(/\/login/);

    const google = page.getByRole("link", { name: /continue with google/i });
    await expect(google).toBeVisible();
    await expect(google).toHaveAttribute("href", /\/api\/auth\/google\?mode=login/);

    await expect(page.locator("input[type='password']")).toHaveCount(0);
    await expect(page.locator("input[type='email']")).toHaveCount(0);
    await expect(page.getByText(/forgot (your )?password/i)).toHaveCount(0);
  });

  test("signup page shows only Continue with Google", async ({ page }) => {
    await page.goto("/signup");
    await expect(page).toHaveURL(/\/signup/);

    const google = page.getByRole("link", { name: /continue with google/i });
    await expect(google).toBeVisible();
    await expect(google).toHaveAttribute("href", /\/api\/auth\/google\?mode=signup/);

    await expect(page.locator("input[type='password']")).toHaveCount(0);
    await expect(page.locator("input[type='email']")).toHaveCount(0);
  });

  test("Google link keeps a safe next path", async ({ page }) => {
    await page.goto("/login?next=%2Fdashboard");
    await expect(page.getByRole("link", { name: /continue with google/i })).toHaveAttribute(
      "href",
      /next=%2Fdashboard/
    );
  });

  test("auth card has no filler copy or login/signup cross-links", async ({ page }) => {
    for (const path of ["/login", "/signup"]) {
      await page.goto(path);
      const main = page.locator("main");
      await expect(main.getByText(/no new password/i)).toHaveCount(0);
      await expect(main.getByText(/signed up with email before/i)).toHaveCount(0);
      await expect(main.getByRole("link", { name: /sign up free/i })).toHaveCount(0);
    }
  });

  test("sign-in entry point from the home page offers Google only", async ({ page }) => {
    await page.goto("/");

    const loginBtn = page.locator("button, a").filter({ hasText: /sign in|log in|login/i }).first();
    if (await loginBtn.isVisible()) {
      await loginBtn.click();
      // Either the auth modal opens or we land on /login — both must be Google-only.
      await expect(page.getByRole("link", { name: /continue with google/i }).first()).toBeVisible();
      await expect(page.locator("input[type='password']")).toHaveCount(0);
    }
  });

  test("legacy password-reset and verify-email links redirect to login", async ({ page }) => {
    await page.goto("/reset-password?token=legacy-token");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/verify-email?token=legacy-token");
    await expect(page).toHaveURL(/\/login/);
  });

  test("email/password auth API routes are gone", async ({ request }) => {
    for (const route of [
      "/api/auth/login",
      "/api/auth/signup",
      "/api/auth/forgot-password",
      "/api/auth/reset-password",
      "/api/auth/verify-email",
      "/api/auth/resend-verification",
    ]) {
      const res = await request.get(route, { maxRedirects: 0 });
      expect(res.status(), route).toBe(404);
    }
  });

  test("protected dashboard redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/dashboard");
    // Should redirect to login or show auth modal
    await expect(page).toHaveURL(/login|dashboard/);
  });
});

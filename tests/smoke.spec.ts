import { expect, test } from "@playwright/test";

test.describe("public pages", () => {
  test("landing shows the headline, sign-up link and lessons", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('a[href="/signup"]:visible').first()).toBeVisible();
    await expect(page.locator("#lessons li")).toHaveCount(8);
    expect(errors).toEqual([]);
  });

  test("language switch changes the landing copy", async ({ page, isMobile }) => {
    await page.goto("/");
    if (isMobile) await page.getByRole("button", { name: /menu/i }).click();
    const h1 = await page.locator("h1").innerText();
    await page.locator("header button:visible", { hasText: /^(EN|ID|English|Bahasa Indonesia)$/ }).first().click();
    await expect(page.locator("h1")).not.toHaveText(h1);
  });

  for (const path of ["/login", "/signup", "/forgot-password"]) {
    test(`${path} has an email field`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('input[type="email"]')).toBeVisible();
    });
  }

  for (const path of ["/terms", "/privacy", "/contact"]) {
    test(`${path} renders`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
    });
  }

  test("unknown page returns 404 with a way home", async ({ page }) => {
    const res = await page.goto("/this-page-does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.locator('a[href="/"]').first()).toBeVisible();
  });

  test("dashboard sends signed-out visitors to log in", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/, { timeout: 15_000 });
  });
});

test.describe("metadata", () => {
  test("robots and sitemap", async ({ request }) => {
    expect((await request.get("/robots.txt")).ok()).toBeTruthy();
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    expect(await sitemap.text()).toContain("<urlset");
  });

  test("manifest has icons, screenshots and a share target", async ({ request }) => {
    const res = await request.get("/manifest.webmanifest");
    expect(res.ok()).toBeTruthy();
    const m = await res.json();
    expect(m.icons.length).toBeGreaterThan(0);
    expect(m.screenshots.length).toBe(2);
    expect(m.share_target.action).toBe("/dashboard/vocab/add");
  });

  test("API routes refuse calls without a sign-in", async ({ request }) => {
    for (const path of ["/api/ai-tools", "/api/import-permit", "/api/generate"]) {
      const res = await request.post(path, { data: {} });
      expect(res.status(), path).toBe(401);
    }
  });
});

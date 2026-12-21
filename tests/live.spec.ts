import { expect, test } from "@playwright/test";

// Extra checks that only make sense against the deployed site (run by the
// "Release check" workflow after every deploy). Skipped for local `next start`.
const LIVE = /^https:/.test(process.env.BASE_URL || "");
test.skip(!LIVE, "live-only checks");

test.describe("live deploy", () => {
  test("version endpoint answers", async ({ request }) => {
    const res = await request.get("/api/version");
    expect(res.ok()).toBeTruthy();
    expect(typeof (await res.json()).commit).toBe("string");
  });

  test("security headers are set", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["strict-transport-security"]).toBeTruthy();
  });

  test("private APIs refuse anonymous calls", async ({ request }) => {
    const checks: [string, "get" | "post"][] = [
      ["/api/generate-daily?mode=beginner", "get"],
      ["/api/telegram/link", "get"],
      ["/api/telegram/sync", "post"],
      ["/api/telegram/test", "post"],
      ["/api/telegram/webhook", "post"],
      ["/api/cron/telegram", "post"],
      ["/api/admin/users", "get"],
    ];
    for (const [path, method] of checks) {
      const res = await request[method](path, method === "post" ? { data: {} } : undefined);
      expect([401, 403], `${method.toUpperCase()} ${path} -> ${res.status()}`).toContain(res.status());
    }
  });

  test("no console errors on the landing page", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });
});

// Signed-in journey with a dedicated test account (GitHub secrets QA_EMAIL / QA_PASSWORD).
const QA_EMAIL = process.env.QA_EMAIL;
const QA_PASSWORD = process.env.QA_PASSWORD;

test.describe("signed-in journey", () => {
  test.skip(!LIVE || !QA_EMAIL || !QA_PASSWORD, "needs QA_EMAIL and QA_PASSWORD");
  test.setTimeout(120_000);

  test("log in, open the dashboard, play a full Matching round by tapping", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/login");
    await page.getByLabel("Email").fill(QA_EMAIL!);
    await page.getByLabel("Password").fill(QA_PASSWORD!);
    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 30_000 });

    // A test account with no saved words gets the shared daily words; read the pairs from that response.
    const daily = page.waitForResponse((r) => r.url().includes("/api/generate-daily"), { timeout: 45_000 });
    await page.goto("/dashboard/gamification/matching");
    const pairs = ((await (await daily).json()).words as { en: string; targetVal: string }[]).slice(0, 12);
    await page.getByRole("button", { name: /start game|mulai permainan/i }).click();

    // Play the whole round by tapping: the word, then its meaning.
    for (const p of pairs) {
      await page.locator("[aria-pressed]", { hasText: p.en }).first().click();
      await page.getByRole("button", { name: p.targetVal, exact: false }).first().click();
    }
    await expect(page.getByText(new RegExp(`${pairs.length}/${pairs.length}`))).toBeVisible({ timeout: 10_000 });
    expect(errors).toEqual([]);
  });
});

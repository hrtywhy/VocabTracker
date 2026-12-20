import { defineConfig, devices } from "@playwright/test";

// Smoke tests for public pages. CI builds the app and runs `next start`;
// locally, run `npm run build && npm run test:e2e`.
export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    trace: "retain-on-failure",
    // Use a system Chrome when PW_CHROME is set (for machines without Playwright's browser download).
    launchOptions: process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {},
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: "npx next start -p 3000", port: 3000, reuseExistingServer: !process.env.CI, timeout: 60_000 },
});

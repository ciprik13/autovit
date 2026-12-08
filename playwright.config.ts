import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  use: {
    baseURL: "http://localhost:4173",
    // Optional: use an installed Chrome instead of Playwright's own browser (e.g. CHROME_PATH=/usr/bin/google-chrome).
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  webServer: { command: "npm run serve:out", url: "http://localhost:4173/ro/", reuseExistingServer: !process.env.CI },
});

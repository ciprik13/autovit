import { test } from "@playwright/test";

// realistic screen heights for each width
const sizes = [
  [360, 780],
  [768, 1024],
  [1024, 768],
  [1440, 900],
] as const;

for (const locale of ["ro", "ru"]) {
  for (const [width, height] of sizes) {
    test(`screenshot ${locale} @${width}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height });
      await page.goto(`/${locale}/`);
      await page.waitForLoadState("networkidle");
      await page.screenshot({ path: `docs/screenshots/${locale}-${width}.png`, fullPage: true });
    });
  }
}

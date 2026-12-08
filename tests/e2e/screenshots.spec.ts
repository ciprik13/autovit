import { test } from "@playwright/test";

// Only with `npm run screenshots` (they write files to docs/screenshots and assert nothing).
test.skip(!process.env.SCREENSHOTS, "set SCREENSHOTS=1 to take screenshots");

// realistic screen heights for each width
const sizes = [
  [360, 780],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  // short landscape screens: phone sideways, small tablet / laptop window
  [740, 360],
  [900, 600],
] as const;

for (const locale of ["ro", "ru"]) {
  for (const [width, height] of sizes) {
    test(`screenshot ${locale} @${width}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height });
      await page.goto(`/${locale}/`);
      // lazy images below the fold would be blank in a full-page screenshot: load them all first
      await page.evaluate(async () => {
        const imgs = [...document.querySelectorAll<HTMLImageElement>("img[loading=lazy]")];
        imgs.forEach((img) => (img.loading = "eager"));
        await Promise.all(imgs.map((img) => (img.complete ? null : img.decode().catch(() => null))));
      });
      await page.waitForLoadState("networkidle");
      await page.screenshot({ path: `docs/screenshots/${locale}-${width}.png`, fullPage: true });
    });
  }
}

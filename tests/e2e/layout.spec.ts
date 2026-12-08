import { expect, test } from "@playwright/test";

// A page wider than the screen scrolls sideways on phones. Absolutely positioned children of a
// scrolling strip (e.g. sr-only text) can escape it, so check the document, not just sections.
for (const [width, height] of [
  [360, 780],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [740, 360],
]) {
  test(`no horizontal overflow at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const locale of ["ro", "ru"]) {
      await page.goto(`/${locale}/`);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, `/${locale}/ is wider than the screen`).toBeLessThanOrEqual(width);
    }
  });
}

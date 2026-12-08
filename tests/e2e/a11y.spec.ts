import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// A guard while the page grows: WCAG 2.1 A/AA rules that axe can check automatically.
for (const path of ["/ro/", "/ru/", "/ro/confidentialitate/"]) {
  for (const [width, height] of [
    [360, 780],
    [1440, 900],
  ]) {
    test(`no axe violations on ${path} @${width}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height });
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    });
  }
}

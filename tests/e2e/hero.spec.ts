import { expect, test } from "@playwright/test";

test("plays the video and syncs the glow when motion is allowed", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/ro/");
  await expect(page.getByTestId("hero-video")).toBeAttached();
  const glow = page.getByTestId("hero-glow");
  await expect(glow).toHaveAttribute("data-state", "playing");
  // wait for the flicker animation to finish, then it must rest fully lit, like the poster
  await glow.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  await expect(glow).toHaveCSS("opacity", "1");
});

test("shows only the poster, with the glow on, with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ro/");
  await page.waitForLoadState("load");
  await expect(page.getByTestId("hero-video")).toHaveCount(0);
  await expect(page.getByRole("img", { name: /farurile/ })).toBeVisible();
  await expect(page.getByTestId("hero-glow")).toHaveAttribute("data-state", "static");
  await expect(page.getByTestId("hero-glow")).toHaveCSS("opacity", "1");
});

test("falls back to the lit poster when autoplay is blocked", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("blocked", "NotAllowedError"));
  });
  await page.goto("/ro/");
  await page.waitForLoadState("load");
  await expect(page.getByTestId("hero-video")).toHaveCount(0);
  await expect(page.getByTestId("hero-glow")).toHaveAttribute("data-state", "static");
});

test("hero actions: call and scroll to the form", async ({ page }) => {
  await page.goto("/ro/");
  const hero = page.locator("section", { has: page.locator("#hero-title") });
  await expect(hero.getByRole("link", { name: "Sună acum" })).toHaveAttribute("href", "tel:+37368519822");
  await expect(hero.getByRole("link", { name: "Cere o ofertă" })).toHaveAttribute("href", "#cerere");
});

test("the video never crops the logo on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/ro/");
  const poster = page.getByRole("img", { name: /farurile/ });
  const box = await poster.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(360);
});

for (const locale of ["ro", "ru"]) {
  for (const [width, height] of [
    [320, 568],
    [360, 780],
    [390, 844],
    [412, 915],
    [768, 1024],
  ]) {
    test(`/${locale}/ @${width}: the headline never covers the logo in the video`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(`/${locale}/`);
      const poster = await page.getByRole("img", { name: /farurile|фарами/ }).boundingBox();
      const title = await page.locator("#hero-title").boundingBox();
      // the logo (car + wordmark + tagline) ends at 61.3% of the frame's height (measured from the poster)
      const logoBottom = poster!.y + poster!.height * 0.62;
      expect(title!.y, `headline starts at ${Math.round(title!.y)}, logo ends at ${Math.round(logoBottom)}`).toBeGreaterThanOrEqual(logoBottom);
    });
  }
}

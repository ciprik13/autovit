import { expect, test } from "@playwright/test";
import ro from "../../src/messages/ro.json";
import ru from "../../src/messages/ru.json";

const titles = { ro: ro.meta.title, ru: ru.meta.title };

test("titles fit in a search result (about 60 characters)", () => {
  for (const t of Object.values(titles)) expect(t.length, t).toBeLessThanOrEqual(65);
});

for (const locale of ["ro", "ru"] as const) {
  test(`/${locale}/ has title, description, canonical, hreflang and a share image`, async ({ page }) => {
    await page.goto(`/${locale}/`);
    await expect(page).toHaveTitle(titles[locale]);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{80,}/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/${locale}/$`));
    for (const [lang, path] of [["ro", "/ro/"], ["ru", "/ru/"], ["x-default", "/ro/"]]) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveAttribute("href", new RegExp(`${path}$`));
    }
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/brand\/og\.png$/);
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", locale === "ro" ? "ro_RO" : "ru_RU");
  });
}

test("business details for search engines are valid JSON-LD", async ({ page }) => {
  await page.goto("/ro/");
  const raw = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(raw!);
  expect(data).toMatchObject({
    "@type": "AutoDealer",
    name: "Auto VIT",
    telephone: "+37368519822",
    address: { streetAddress: "str. Cucorilor 16/1", addressLocality: "Chișinău", addressCountry: "MD" },
  });
  // a PNG with a dark background: Google shows logos on white, where the white SVG logo would vanish
  expect(data.logo).toMatch(/\/brand\/logo-square\.png$/);
});

test("icons, share image, sitemap and robots are served", async ({ request }) => {
  for (const path of ["/favicon.ico", "/icon.png", "/apple-icon.png", "/brand/og.png", "/brand/logo-square.png", "/sitemap.xml", "/robots.txt"]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/ro/");
  expect(sitemap).toContain("/ru/");
});

test("the privacy page is not indexed while its text is a placeholder", async ({ page }) => {
  await page.goto("/ro/confidentialitate/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", /\/ro\/confidentialitate\/$/);
});

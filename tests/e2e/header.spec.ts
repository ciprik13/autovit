import { expect, test } from "@playwright/test";

test("skip link is the first Tab stop and jumps to main", async ({ page }) => {
  await page.goto("/ro/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Sari la conținut" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("mobile menu opens, closes with Escape and returns focus", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/ro/");
  await page.getByRole("button", { name: "Deschide meniul" }).click();
  const menu = page.locator("#mobile-menu");
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("link", { name: "Sună acum" })).toHaveAttribute("href", "tel:+37368519822");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.getByRole("button", { name: "Deschide meniul" })).toBeFocused();
});

test("a menu link closes the menu", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/ro/");
  await page.getByRole("button", { name: "Deschide meniul" }).click();
  await page.locator("#mobile-menu").getByRole("link", { name: "Întrebări" }).click();
  await expect(page.locator("#mobile-menu")).toBeHidden();
  await expect(page).toHaveURL(/\/ro\/#faq$/);
});

test("language switch goes to /ru/", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ro/");
  await page.getByRole("link", { name: "RU" }).click();
  await expect(page).toHaveURL(/\/ru\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
});

test("call button in the header uses the tel: link", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ro/");
  await expect(page.getByRole("banner").getByRole("link", { name: "Sună acum" })).toHaveAttribute(
    "href",
    "tel:+37368519822",
  );
});

test("header turns solid on scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ro/");
  const header = page.getByRole("banner");
  await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await page.mouse.wheel(0, 400);
  await expect(header).toHaveCSS("background-color", "rgb(0, 0, 0)");
});

test("on mobile the header logo appears only once the header is solid", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/ro/");
  const logo = page.getByRole("banner").getByRole("img", { name: "Auto VIT" });
  await expect(logo).toBeHidden();
  await page.mouse.wheel(0, 400);
  await expect(logo).toBeVisible();
});

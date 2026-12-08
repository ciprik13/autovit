import { expect, test, type Page } from "@playwright/test";

// Until the sections below the hero exist, give the page something to scroll.
async function scrollDown(page: Page) {
  await page.evaluate(() => {
    const spacer = document.createElement("div");
    spacer.style.height = "2000px";
    document.querySelector("main")?.append(spacer);
    window.scrollTo(0, 400);
  });
}

test("skip link is the first Tab stop and jumps to main", async ({ page }) => {
  await page.goto("/ro/");
  // under heavy load a key press before the page has finished loading can be lost (flaky once in a parallel run)
  await page.waitForLoadState("load");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Sari la conținut" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
  await expect(page.locator("main")).toBeFocused();
  // the skip target must not draw a focus ring around the whole page
  await expect(page.locator("main")).toHaveCSS("outline-style", "none");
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
  await page.getByRole("link", { name: "Русский" }).click();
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
  await scrollDown(page);
  await expect(header).toHaveCSS("background-color", "rgb(0, 0, 0)");
});

test("on mobile the header logo appears only once the header is solid", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/ro/");
  const logo = page.getByRole("banner").getByRole("img", { name: "Auto VIT" });
  await expect(logo).toBeHidden();
  await scrollDown(page);
  await expect(logo).toBeVisible();
});

test("buttons show one focus ring (the glow), not the outline as well", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ro/");
  const call = page.getByRole("banner").getByRole("link", { name: "Sună acum" });
  await call.focus();
  await expect(call).toHaveCSS("outline-color", "rgba(0, 0, 0, 0)");
  await expect(call).toHaveCSS("box-shadow", /169, 212, 255/);
});

test("page has a title and the language links have names", async ({ page }) => {
  await page.goto("/ro/");
  await expect(page).toHaveTitle(/Auto VIT/);
  await expect(page.getByRole("link", { name: "Русский" })).toHaveAttribute("href", "/ru/");
});

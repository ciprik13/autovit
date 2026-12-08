import { expect, test } from "@playwright/test";
import cars from "../../content/cars.json";

test("countries: four rows with a heading each", async ({ page }) => {
  await page.goto("/ro/");
  const section = page.locator("#import");
  await expect(section.getByRole("heading", { level: 2, name: "De unde aducem" })).toBeVisible();
  await expect(section.getByRole("heading", { level: 3 })).toHaveText(["SUA", "Europa", "Coreea de Sud", "China"]);
});

test("steps are an ordered list of six", async ({ page }) => {
  await page.goto("/ro/");
  const steps = page.locator("#how ol > li");
  await expect(steps).toHaveCount(6);
  await expect(steps.first().getByRole("heading", { level: 3 })).toHaveText("1. Cererea și bugetul");
});

test("one card per car in content/cars.json", async ({ page }) => {
  await page.goto("/ro/");
  await expect(page.locator("#cars article")).toHaveCount(cars.length);
  const first = page.locator("#cars article").first();
  await expect(first.getByText("Preț la cerere")).toBeVisible();
  await expect(first.getByRole("link", { name: /Întreabă de această mașină/ })).toHaveAttribute("href", "#cerere");
});

test("every content section ends in an action", async ({ page }) => {
  await page.goto("/ro/");
  for (const id of ["import", "how", "why"]) {
    const action = page.locator(`#${id}`).getByRole("link", { name: /Cere o ofertă|Sună acum/ });
    await expect(action, `#${id} has no action`).toHaveCount(1);
  }
});

test("on mobile the action comes after the content", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/ro/");
  const lastRow = await page.locator("#import li").last().boundingBox();
  const action = await page.locator("#import").getByRole("link", { name: "Cere o ofertă" }).boundingBox();
  expect(action!.y).toBeGreaterThan(lastRow!.y);
});

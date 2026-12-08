import { expect, test, type Page } from "@playwright/test";

async function fillValid(page: Page) {
  await page.getByLabel("Nume").fill("Ion");
  await page.getByLabel("Marca și modelul dorit").fill("Toyota RAV4");
  await page.getByLabel("Buget").fill("20 000 €");
}

/** Catch the address the form tries to open instead of leaving the page. */
async function trapNavigation(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __opened: string[] };
    w.__opened = [];
    window.open = ((url: string | URL) => {
      w.__opened.push(String(url));
      return null;
    }) as typeof window.open;
  });
}
const opened = (page: Page) => page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);

test("shows errors for empty required fields and focuses the first", async ({ page }) => {
  await trapNavigation(page);
  await page.goto("/ro/#cerere");
  await page.getByRole("button", { name: "Trimite pe WhatsApp" }).click();
  const name = page.getByLabel("Nume");
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toBeFocused();
  await expect(page.locator("#name-error")).toHaveText(/Completează acest câmp\./);
  await expect(name).toHaveAttribute("aria-describedby", /name-error/);
  await expect(page.getByLabel("Buget")).toHaveAttribute("aria-invalid", "true");
  expect(await opened(page)).toEqual([]);
});

test("a valid form opens WhatsApp with the request written", async ({ page }) => {
  await trapNavigation(page);
  await page.goto("/ro/#cerere");
  await fillValid(page);
  await page.getByLabel("Țara de origine (opțional)").selectOption("korea");
  await page.getByRole("button", { name: "Trimite pe WhatsApp" }).click();
  const text = "Bună ziua! Cerere de pe site-ul Auto VIT:\nNume: Ion\nMașina: Toyota RAV4\nBuget: 20 000 €\nȚara: Coreea de Sud";
  expect(await opened(page)).toEqual(["https://wa.me/37368519822?text=" + encodeURIComponent(text)]);
  await expect(page.getByRole("status")).toHaveText(/Am deschis WhatsApp cu cererea ta/);
  // what the visitor typed stays, in case the app did not open
  await expect(page.getByLabel("Nume")).toHaveValue("Ion");
});

test("the Viber button opens Viber with the same request", async ({ page }) => {
  await trapNavigation(page);
  await page.goto("/ro/#cerere");
  await fillValid(page);
  await page.getByRole("button", { name: "Trimite pe Viber" }).click();
  const [url] = await opened(page);
  expect(url).toMatch(/^viber:\/\/chat\?number=%2B37368519822&draft=/);
  expect(decodeURIComponent(url.split("&draft=")[1])).toContain("Mașina: Toyota RAV4");
  await expect(page.getByRole("status")).toHaveText(/Am deschis Viber/);
});

test("an error disappears once the field is fixed", async ({ page }) => {
  await trapNavigation(page);
  await page.goto("/ro/#cerere");
  await page.getByRole("button", { name: "Trimite pe WhatsApp" }).click();
  await expect(page.locator("#name-error")).toBeVisible();
  await fillValid(page);
  await page.getByRole("button", { name: "Trimite pe WhatsApp" }).click();
  await expect(page.locator("#name-error")).toHaveCount(0);
});

test("fields cannot be typed past the limits", async ({ page }) => {
  await page.goto("/ro/#cerere");
  await expect(page.getByLabel("Nume")).toHaveAttribute("maxlength", "60");
  await expect(page.getByLabel("Marca și modelul dorit")).toHaveAttribute("maxlength", "80");
  await expect(page.getByLabel("Buget")).toHaveAttribute("maxlength", "40");
  await expect(page.getByLabel("Mesaj (opțional)")).toHaveAttribute("maxlength", "1000");
});

test("people who prefer to talk get the phone and the messengers", async ({ page }) => {
  await page.goto("/ro/");
  const section = page.locator("#cerere");
  await expect(section.getByText("Preferi să vorbești?")).toBeVisible();
  await expect(section.getByRole("link", { name: /\+373 68 519 822/ })).toHaveAttribute("href", "tel:+37368519822");
  await expect(section.getByRole("link", { name: /Viber/ })).toHaveAttribute("href", "viber://chat?number=%2B37368519822");
  await expect(section.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", "https://wa.me/37368519822");
  await expect(section.getByRole("link", { name: /Telegram/ })).toHaveAttribute("href", "https://t.me/Turik_007");
});

test("the country list starts with a readable empty choice", async ({ page }) => {
  await page.goto("/ro/#cerere");
  await expect(page.getByLabel("Țara de origine (opțional)").locator("option").first()).toHaveText("Alege țara");
});

test("the Russian page speaks Russian in the form and its errors", async ({ page }) => {
  await trapNavigation(page);
  await page.goto("/ru/#cerere");
  await page.getByRole("button", { name: "Отправить в WhatsApp" }).click();
  await expect(page.locator("#name-error")).toHaveText(/Заполните это поле\./);
  await expect(page.getByLabel("Имя")).toBeFocused();
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Политика конфиденциальности" })).toBeVisible();
});

test("no Romanian is left on the Russian page except names and placeholders", async ({ page }) => {
  await page.goto("/ru/");
  const text = await page.locator("body").innerText();
  // Romanian-only letters (ă, ș, ț, î, â) may appear only in the street name kept for the map and in the language switch
  const leftovers = text
    .split("\n")
    .filter((l) => /[ăâîșțĂÂÎȘȚ]/.test(l))
    .filter((l) => !/Cucorilor|Chișinău/.test(l))
    .filter((l) => l.trim() !== "Română"); // the language switch names each language in itself
  expect(text, "Romanian word left on /ru/").not.toMatch(/\bSeria\b|\bMașin|\bPreț\b/);
  expect(leftovers).toEqual([]);
});

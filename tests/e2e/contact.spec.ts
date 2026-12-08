import { expect, test } from "@playwright/test";

test("contact section has the phone, every messenger, TikTok, address, hours and map", async ({ page }) => {
  await page.goto("/ro/");
  const contact = page.locator("#contact");
  await expect(contact.getByRole("heading", { level: 2, name: "Contact" })).toBeVisible();
  await expect(contact.getByRole("link", { name: "+373 68 519 822" })).toHaveAttribute("href", "tel:+37368519822");
  await expect(contact.getByRole("link", { name: /Viber/ })).toHaveAttribute("href", "viber://chat?number=%2B37368519822");
  await expect(contact.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", "https://wa.me/37368519822");
  await expect(contact.getByRole("link", { name: /Telegram/ })).toHaveAttribute("href", "https://t.me/Turik_007");
  await expect(contact.getByRole("link", { name: "TikTok" })).toHaveAttribute("href", "https://www.tiktok.com/@autovit5");
  await expect(contact.getByText("str. Cucorilor 16/1, Chișinău")).toBeVisible();
  const map = contact.locator("iframe");
  await expect(map).toHaveAttribute("title", "Harta: str. Cucorilor 16/1, Chișinău");
  await expect(map).toHaveAttribute("loading", "lazy");
  await expect(map).toHaveAttribute("src", /^https:\/\/www\.google\.com\/maps\?q=.*&hl=ro&.*output=embed$/);
  await expect(contact.getByRole("link", { name: "Deschide în Google Maps" })).toHaveAttribute(
    "href",
    "https://www.google.com/maps/search/?api=1&query=str.%20Cucorilor%2016%2F1%2C%20Chi%C8%99in%C4%83u",
  );
  for (const line of ["Lun–Vin 09:00–18:00", "Sâm 10:00–14:00", "Dum închis"]) {
    await expect(contact.getByText(line)).toBeVisible();
  }
  await expect(contact.getByRole("link", { name: "Sună acum" })).toHaveAttribute("href", "tel:+37368519822");
});

test("FAQ: six questions that open and close with the keyboard", async ({ page }) => {
  await page.goto("/ro/");
  const items = page.locator("#faq details");
  await expect(items).toHaveCount(6);
  const first = page.locator("#faq summary").first();
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(items.first()).toHaveAttribute("open", "");
  await page.keyboard.press("Enter");
  await expect(items.first()).not.toHaveAttribute("open", "");
  const faq = page.locator("#faq");
  await expect(faq.getByRole("heading", { level: 3, name: "Ai altă întrebare?" })).toBeVisible();
  await faq.getByLabel("Întrebarea ta").fill("Aduceți din China?");
  await expect(faq.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute(
    "href",
    "https://wa.me/37368519822?text=" + encodeURIComponent("Întrebare de pe site: Aduceți din China?"),
  );
  await expect(faq.getByRole("link", { name: /Viber/ })).toHaveAttribute("href", /&draft=%C3%8Entrebare/);
  // the phone number is not repeated here: it sits in the request block right above
  await expect(faq.getByRole("link", { name: "+373 68 519 822" })).toHaveCount(0);
});

test("left columns on desktop: help under the FAQ heading, phone under the Contact heading", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ro/");
  for (const [id, target] of [
    ["faq", page.locator("#faq").getByRole("heading", { level: 3, name: "Ai altă întrebare?" })],
    ["contact", page.locator("#contact").getByRole("link", { name: "Sună acum" })],
  ] as const) {
    const h2 = await page.locator(`#${id} h2`).boundingBox();
    const el = await target.boundingBox();
    const content = await page.locator(`#${id} > div`).nth(1).boundingBox();
    // same column as the heading, below it, left of the content
    expect(Math.abs(el!.x - h2!.x), `#${id}: not under the heading`).toBeLessThan(2);
    expect(el!.y, `#${id}: above the heading`).toBeGreaterThan(h2!.y + h2!.height);
    expect(el!.x + el!.width, `#${id}: overlaps the content`).toBeLessThanOrEqual(content!.x);
    // and in the top part of the section, not pushed to its bottom
    expect(el!.y - h2!.y, `#${id}: too far below the heading`).toBeLessThan(400);
  }
});

test("footer repeats the links and the contacts", async ({ page }) => {
  await page.goto("/ro/");
  const footer = page.getByRole("contentinfo");
  for (const [name, id] of [
    ["Import", "import"],
    ["Cum lucrăm", "how"],
    ["Mașini", "cars"],
    ["Întrebări", "faq"],
    ["Contact", "contact"],
  ]) {
    await expect(footer.getByRole("link", { name, exact: true })).toHaveAttribute("href", `/ro/#${id}`);
  }
  await expect(footer.getByRole("link", { name: /\+373 68 519 822/ })).toHaveAttribute("href", "tel:+37368519822");
  for (const app of ["Viber", "WhatsApp", "Telegram", "TikTok"]) {
    await expect(footer.getByRole("link", { name: new RegExp(app) })).toHaveCount(1);
  }
  await expect(page.getByRole("navigation", { name: "Navigare în subsol" })).toBeVisible();
  await expect(footer.getByText("© 2026 Auto VIT")).toBeVisible();
  await expect(footer.getByRole("link", { name: "Politica de confidențialitate" })).toHaveAttribute(
    "href",
    "/ro/confidentialitate/",
  );
});

test("every nav link points at a section that exists", async ({ page }) => {
  await page.goto("/ro/");
  const hrefs = await page.getByRole("banner").locator('a[href*="#"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
  for (const href of hrefs) {
    const id = href.split("#")[1];
    await expect(page.locator(`#${id}`), `${href} has no target`).toHaveCount(1);
  }
});

test("privacy page exists in both languages and its header links go back to the sections", async ({ page }) => {
  for (const l of ["ro", "ru"]) {
    const res = await page.goto(`/${l}/confidentialitate/`);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ro/confidentialitate/");
  await page.getByRole("banner").getByRole("link", { name: "Întrebări" }).click();
  await expect(page).toHaveURL(/\/ro\/#faq$/);
  await expect(page.locator("#faq")).toBeInViewport();
});

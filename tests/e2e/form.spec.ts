import { expect, test, type Page } from "@playwright/test";

async function fillValid(page: Page) {
  await page.getByLabel("Nume").fill("Ion");
  await page.getByLabel("Telefon").fill("068519822");
  await page.getByLabel("Marca și modelul dorit").fill("Toyota RAV4");
  await page.getByLabel("Buget").fill("20 000 €");
}

test("shows errors for empty required fields and focuses the first", async ({ page }) => {
  await page.goto("/ro/#cerere");
  await page.getByRole("button", { name: "Trimite cererea" }).click();
  const name = page.getByLabel("Nume");
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toBeFocused();
  await expect(page.locator("#name-error")).toHaveText(/Completează acest câmp\./);
  // the error is announced with the field
  await expect(name).toHaveAttribute("aria-describedby", /name-error/);
  await expect(page.getByLabel("Buget")).toHaveAttribute("aria-invalid", "true");
});

test("shows a phone error for an invalid number", async ({ page }) => {
  await page.goto("/ro/#cerere");
  await page.getByLabel("Telefon").fill("abc");
  await page.getByRole("button", { name: "Trimite cererea" }).click();
  await expect(page.locator("#phone-error")).toHaveText(/Scrie un număr de telefon valid/);
});

test("an error disappears once the field is fixed and the form is sent again", async ({ page }) => {
  await page.route("**/api/request", (route) => route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' }));
  await page.goto("/ro/#cerere");
  await page.getByRole("button", { name: "Trimite cererea" }).click();
  await expect(page.locator("#name-error")).toBeVisible();
  await fillValid(page);
  await page.getByRole("button", { name: "Trimite cererea" }).click();
  await expect(page.locator("#name-error")).toHaveCount(0);
  await expect(page.getByLabel("Nume")).not.toHaveAttribute("aria-invalid", "true");
});

test("submits a valid form, sends the right data and shows success", async ({ page }) => {
  let sent: Record<string, string> | null = null;
  await page.route("**/api/request", async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
  });
  await page.goto("/ro/#cerere");
  await fillValid(page);
  await page.getByLabel("Țara de origine (opțional)").selectOption("korea");
  await page.getByRole("button", { name: "Trimite cererea" }).click();
  await expect(page.getByRole("status")).toHaveText(/Cererea a fost trimisă/);
  expect(sent).toMatchObject({ name: "Ion", phone: "068519822", car: "Toyota RAV4", country: "korea", locale: "ro", website: "" });
  // the form is cleared for a possible next request
  await expect(page.getByLabel("Nume")).toHaveValue("");
});

test("shows the failure message when the server fails", async ({ page }) => {
  await page.route("**/api/request", (route) => route.fulfill({ status: 502, body: '{"ok":false}' }));
  await page.goto("/ro/#cerere");
  await fillValid(page);
  await page.getByRole("button", { name: "Trimite cererea" }).click();
  await expect(page.getByRole("status")).toHaveText(/nu a fost trimisă/);
  // nothing the visitor typed is lost
  await expect(page.getByLabel("Nume")).toHaveValue("Ion");
});

test("shows field errors returned by the server", async ({ page }) => {
  await page.route("**/api/request", (route) =>
    route.fulfill({ status: 400, contentType: "application/json", body: '{"ok":false,"errors":{"phone":"invalidPhone"}}' }),
  );
  await page.goto("/ro/#cerere");
  await fillValid(page);
  await page.getByRole("button", { name: "Trimite cererea" }).click();
  await expect(page.locator("#phone-error")).toHaveText(/Scrie un număr de telefon valid/);
  await expect(page.getByLabel("Telefon")).toBeFocused();
});

test("the spam trap is not reachable with the keyboard", async ({ page }) => {
  await page.goto("/ro/#cerere");
  await page.getByLabel("Mesaj (opțional)").focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Trimite cererea" })).toBeFocused();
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

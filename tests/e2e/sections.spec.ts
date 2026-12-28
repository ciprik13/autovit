import { expect, test } from "@playwright/test";
import cars from "../../content/cars.json";

test("countries: four rows with a heading each", async ({ page }) => {
  await page.goto("/ro/");
  const section = page.locator("#import");
  await expect(section.getByRole("heading", { level: 2, name: "De unde aducem" })).toBeVisible();
  await expect(section.getByRole("heading", { level: 3 })).toHaveText(["SUA", "Europa", "Coreea de Sud", "China"]);
});

test("countries: a globe drawn on a canvas, hidden from screen readers", async ({ page }) => {
  for (const [width, height] of [[1440, 900], [360, 780]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/ro/");
    const globe = page.getByTestId("globe");
    await globe.scrollIntoViewIfNeeded();
    await expect(globe).toBeVisible();
    await expect(globe.locator("canvas")).toHaveAttribute("aria-hidden", "true");
    // it really drew something: some pixels are not transparent
    await expect
      .poll(() => globe.locator("canvas").evaluate((c: HTMLCanvasElement) => {
        const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
        let n = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
        return n;
      }))
      .toBeGreaterThan(5000);
    const box = (await globe.boundingBox())!;
    expect(box.width, `@${width}`).toBeGreaterThan(250);
    expect(Math.abs(box.width - box.height)).toBeLessThan(2);
  }
  await expect(page.locator("#import").getByText("Alegem piața după mașina și bugetul tău.")).toBeVisible();
});

test("steps: the small list lights the step being read", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ro/");
  const tracker = page.getByTestId("step-tracker");
  await expect(tracker).toBeVisible();
  await expect(tracker).toHaveAttribute("aria-hidden", "true");
  await expect(tracker.locator("[data-active]")).toHaveText(/Cererea și bugetul/);
  const last = page.locator("#how ol > li").last();
  await last.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(tracker.locator("[data-active]")).toHaveText(/Predare în Moldova/);
  await expect(tracker.locator("[data-active]")).toHaveCount(1);
  await page.setViewportSize({ width: 360, height: 780 });
  await expect(tracker).toBeHidden();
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
  await expect(first.getByRole("heading", { level: 4 })).toHaveText(cars[0].model);
  await expect(first.getByText("Exemplu de ofertă")).toBeVisible();
  await expect(first.getByText(/23\.800\s€/)).toBeVisible();
  await expect(first.getByText("Preț estimativ, la cheie în Moldova")).toBeVisible();
  await expect(first.getByText(/150\.000\skm/)).toBeVisible();
  await expect(first.getByRole("link", { name: /Întreabă de această mașină/ })).toHaveAttribute("href", "#cerere");
});

test("every content section ends in its action, visually and in Tab order", async ({ page }) => {
  for (const [width, height] of [
    [360, 780],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/ro/");
    for (const id of ["import", "how", "why"]) {
      const section = page.locator(`#${id}`);
      const action = section.getByRole("link", { name: /Cere o ofertă|Sună acum/ });
      await expect(action, `#${id} has no action`).toHaveCount(1);
      // desktop, sticky section: the action rides in the sticky column (own test below)
      if (width >= 1024 && (await section.locator(".lg\\:sticky").count()) > 0) continue;
      // last in the DOM (= Tab order)
      const isLast = await action.evaluate((a, sec) => {
        const all = [...sec!.querySelectorAll("a, button, h2, h3, li")];
        return all.every((el) => el === a || el.contains(a) || !(a.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING));
      }, await section.elementHandle());
      expect(isLast, `#${id}: action is not last in the DOM`).toBe(true);
      // and its bottom edge is the lowest point of the section's content
      const items = await section.locator("li").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().bottom + window.scrollY));
      const actionBox = await action.evaluate((a) => a.getBoundingClientRect().bottom + window.scrollY);
      expect(actionBox, `#${id} @${width}: action is above the content's end`).toBeGreaterThanOrEqual(Math.max(...items) - 1);
    }
  }
});

test("in a sticky section the action rides in the sticky column and never covers it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ro/");
  for (const id of ["import", "how"]) {
    const sticky = page.locator(`#${id} .lg\\:sticky`);
    const action = page.locator(`#${id}`).getByRole("link", { name: "Cere o ofertă" });
    await expect(action).toHaveCount(1);
    expect(await sticky.evaluate((s, a) => s.contains(a), await action.elementHandle())).toBe(true);
    // scroll to the section's end: nothing in the sticky column may overlap the action
    await page.locator(`#${id} > div`).nth(1).evaluate((el) => el.scrollIntoView({ block: "end" }));
    await page.waitForTimeout(300);
    const a = (await action.boundingBox())!;
    const others = await sticky.evaluate((s, act) =>
      [...s.querySelectorAll("h2, p, canvas, [data-testid=step-tracker] > div")]
        .filter((e) => !e.contains(act as Node))
        .map((e) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; }), await action.elementHandle());
    for (const o of others) expect(o.bottom <= a.y + 0.5 || o.top >= a.y + a.height - 0.5, `#${id}: overlap`).toBe(true);
  }
});

test("section headings share one left edge", async ({ page }) => {
  for (const [width, height] of [
    [1024, 768],
    [1280, 800],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/ro/");
    const lefts = await page.locator("main h2").evaluateAll((hs) => hs.map((h) => Math.round(h.getBoundingClientRect().left)));
    expect(new Set(lefts).size, `@${width}: ${lefts.join(", ")}`).toBe(1);
  }
});

test("a car card lights up when its link has keyboard focus", async ({ page }) => {
  await page.goto("/ro/");
  const card = page.locator("#cars article").first();
  await expect(card).toHaveCSS("box-shadow", "none");
  await card.getByRole("link").focus();
  await expect(card).toHaveCSS("box-shadow", /169, 212, 255/);
});

test("the home pages carry real content: no [PLACEHOLDER] left", async ({ page }) => {
  for (const locale of ["ro", "ru"]) {
    await page.goto(`/${locale}/`);
    await expect(page.locator("body"), `/${locale}/`).not.toContainText("[PLACEHOLDER]");
  }
});

test("cars are grouped in one carousel per country, and the arrows scroll by whole cards", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ro/");
  const origins = ["usa", "europe", "korea", "china"].filter((o) => cars.some((c) => c.origin === o));
  await expect(page.locator("#cars ul[role=list]")).toHaveCount(origins.length);
  const row = page.locator("#cars ul[aria-labelledby='cars-usa']");
  await expect(row.locator("article")).toHaveCount(cars.filter((c) => c.origin === "usa").length);
  const prev = page.getByRole("button", { name: "Mașinile anterioare: Din SUA" });
  await expect(prev).toBeDisabled();
  await page.getByRole("button", { name: "Mașinile următoare: Din SUA" }).click();
  await expect(prev).toBeEnabled();
  // The row stops with a card on its left edge.
  await expect
    .poll(() => row.evaluate((u) => [...u.querySelectorAll("li")].some((li) => Math.abs(li.offsetLeft - u.scrollLeft) < 2 && u.scrollLeft > 0)))
    .toBe(true);
});

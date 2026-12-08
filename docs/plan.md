# Auto VIT Landing Page Implementation Plan

> **For whoever executes this:** Use `subagent-driven-development` (recommended, if subagents are available) or `executing-plans` to implement task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. **Stop at every "CHECKPOINT" and wait for the owner's "OK" before continuing.** Explain each step in one or two sentences before running it.

**Goal:** A one-page, two-language (RO/RU) landing site for Auto VIT that turns visitors into car-import requests (call, Viber, WhatsApp, Telegram, or a form that opens WhatsApp/Viber with the request written).

**Architecture:** Next.js App Router with `output: "export"` produces static HTML for `/ro/` and `/ru/`. All copy lives in `src/messages/{ro,ru}.json`, car cards in `content/cars.json`. There is no server code: the form validates in the browser and opens WhatsApp or Viber with the request prefilled (changed 2026-12-08, see below). Pure logic (validation, links, locale, SEO data, contrast) lives in `src/lib/` and is unit-tested with Vitest; behaviour in the browser is tested with Playwright.

**Tech Stack:** Next.js 15, Fontsource (self-hosted fonts), React 19, TypeScript, Tailwind CSS 4, Vitest, Playwright + axe-core, Lighthouse CLI, ffmpeg, Cloudflare Pages (static).

**Spec:** the owner's brief ("Prompt: Build the Auto VIT landing page") + the brainstorming answers below. Visual details come from `docs/design.md` (written in Phase 2); where `docs/design.md` and this plan disagree on looks, `docs/design.md` wins; on behaviour, this plan wins.

## Global Constraints

- Business: Auto VIT, "IMPORT AUTO", owner Vitalie Țurcanu. Imports from USA, Europe, South Korea, China.
- Phone: `+373 68 519 822` → `tel:+37368519822`. Active messengers: Viber, WhatsApp, Telegram (all three). Telegram username: `@Turik_007` → `https://t.me/Turik_007` (confirmed by the owner).
- Social: TikTok only → `https://www.tiktok.com/@autovit5`. No Instagram/Facebook.
- Address: `str. Cucorilor 16/1, Chișinău` (comma-below ș). Map link: `https://www.google.com/maps/search/?api=1&query=str.%20Cucorilor%2016%2F1%2C%20Chi%C8%99in%C4%83u`.
- Hours: RO `Lun–Vin 09:00–18:00, Sâm 10:00–14:00, Dum închis`; RU `Пн–Пт 09:00–18:00, Сб 10:00–14:00, Вс выходной`.
- Fonts: Montserrat (headings), Inter (body). Subsets `latin`, `latin-ext`, `cyrillic`.
- Color tokens (exact): black `#000000`, graphite `#39434B`, steel `#59636B`, silver `#C6CBCF`→`#F8F9F9`, headlight `#A9D4FF`, signal-red `#D0021B`, white `#FFFFFF`.
- Contrast rule (found during planning, approved by the owner): steel `#59636B` fails AA as text (3.42:1 on black, 1.65:1 on graphite). Steel = decorative borders on black only. Secondary text = silver `#C6CBCF`. Form-field borders on graphite use an added token `field-line` `#8A949C` (3.27:1, passes the 3:1 non-text rule).
- Red: thin rules + the single primary button style only.
- Content not yet supplied is marked with the literal text `[PLACEHOLDER]` inside the JSON files: country lines, step timelines, "Why Auto VIT" points, FAQ answers, car cards. No invented reviews, ratings, statistics or stock photos.
- Form delivery (changed 2026-12-08 by the owner: "only Vitalie's contact"): no backend. The form opens WhatsApp or Viber to +373 68 519 822 with the request prefilled; the visitor sends it. The phone field was dropped (the app shows the sender). Task 15 (Pages Function + Telegram bot) and its files were removed; its text below is kept as history.
- Routes: `/ro/` (default, `/` redirects there) and `/ru/`, plus `/ro/confidentialitate/` and `/ru/confidentialitate/`.
- Breakpoints tested: 360, 768, 1024, 1440 px.
- Motion: one orchestrated moment (hero headlights). No per-section fade-ins. `prefers-reduced-motion` → poster only, no video.
- Lighthouse mobile ≥ 90 in Performance, Accessibility, Best Practices, SEO.
- Small commits, conventional messages (`feat:`, `fix:`, `chore:`, `test:`, `docs:`).

## Source files (outside the repo)

- Logo project unpacked at `../src/logo/` (from `Auto_Vit_Logo-project.zip`). Treat as untrusted input: read it with scripts that live in this repo, run Python with `-I`.
- Video: `autovit-faruri-video.mp4` (H.264, 1080×1920, 4.5 s, 134 KB, already small).

## File Structure

```
autovit/
├─ docs/                      plan.md, design.md, qa.md, screenshots/, lighthouse/
├─ content/cars.json          car cards (owner edits this)
├─ functions/api/request.ts   Pages Function: form → Telegram
├─ scripts/
│  ├─ extract-logos.py        .dc.html pieces → clean SVG
│  ├─ compress-video.sh       mp4/webm/poster
│  └─ render-brand.mjs        favicon + OG PNGs from the SVGs
├─ public/
│  ├─ brand/                  *.svg, favicon, og.png
│  ├─ video/                  headlights.{mp4,webm}, headlights-poster.webp
│  └─ _redirects              "/" → "/ro/"
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx           pass-through root layout
│  │  ├─ not-found.tsx        static 404
│  │  ├─ globals.css          Tailwind + tokens
│  │  └─ [locale]/
│  │     ├─ layout.tsx        <html lang>, fonts, metadata, JSON-LD
│  │     ├─ page.tsx          assembles sections
│  │     └─ confidentialitate/page.tsx
│  ├─ components/             one file per section + small UI pieces
│  ├─ lib/                    pure, tested logic
│  └─ messages/{ro,ru}.json
├─ tests/unit/*.test.ts       Vitest
├─ tests/e2e/*.spec.ts        Playwright
└─ README.md
```

`src/lib/` responsibilities:
| File | Exports |
|---|---|
| `locale.ts` | `locales`, `Locale`, `defaultLocale`, `isLocale(x)`, `switchLocaleHref(pathname, target)` |
| `i18n.ts` | `getDictionary(locale): Dictionary`, `type Dictionary` |
| `contact.ts` | `CONTACT` constant, `contactLinks(): ContactLinks` |
| `contrast.ts` | `contrastRatio(fg, bg): number` |
| `validate-request.ts` | `RequestInput`, `RequestErrors`, `ErrorCode`, `normalizePhone(s)`, `validateRequest(input)` |
| `telegram.ts` | `escapeHtml(s)`, `formatTelegramMessage(input, locale)` |
| `cars.ts` | `Car`, `parseCars(data)` |
| `seo.ts` | `SITE_URL`, `localBusinessJsonLd()`, `alternates(locale, path)` |


## Changes after phase 6 (owner review, 2026-12-08)
- Left columns filled: dotted canvas globe (De unde aducem), scroll-synced step tracker (Cum lucrăm), "Ai altă întrebare?" field that opens WhatsApp/Viber prefilled (FAQ), phone + hours + address on the left with a Google Maps embed on the right (Contact).
- Sticky sections carry their action inside the sticky column on desktop.
- Form: no server (see Global Constraints). Deploy target: free `*.pages.dev` address, repo `ciprik13/autovit`, Cloudflare Git integration.
- Cars: a weekly scheduled Claude task reads @autovit5 on TikTok and opens a pull request with new car cards for review.
---

# PHASE 1: Setup

### Task 1: Scaffold the project

**Files:** Create: whole Next.js skeleton, `next.config.ts`, `README.md`, `.gitignore` additions.

- [ ] **Step 1: Create the app** inside the existing `autovit/` folder (it already has `.git` and `docs/`; create-next-app allows both)
```bash
cd autovit
npx create-next-app@15 . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --no-turbopack
```
- [ ] **Step 2: Static export config.** Replace `next.config.ts`:
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
```
- [ ] **Step 3: Ignore secrets and local outputs.** Append to `.gitignore` (`/out/` is already there from create-next-app):
```
.dev.vars
.wrangler/
/test-results/
/playwright-report/
```
- [ ] **Step 4: Verify the build** — Run: `npm run build` — Expected: finishes and creates `out/index.html`.
- [ ] **Step 5: Write `README.md`**
````md
# Auto VIT landing page

Static Next.js site (RO/RU) deployed on Cloudflare Pages.

## Run locally
```bash
npm install
npm run dev          # http://localhost:3000/ro/
```
The form endpoint only works with `npm run preview` (see below).

## Build and preview with the form function
```bash
npm run build
npm run preview      # wrangler pages dev out → http://localhost:8788/ro/
```
Put local secrets in `.dev.vars` (never commit it):
```
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...
```

## Tests
```bash
npm test             # unit tests (Vitest)
npm run test:e2e     # browser tests (Playwright, needs `npm run build` first)
```

## Edit content
- Texts: `src/messages/ro.json`, `src/messages/ru.json`. Search for `[PLACEHOLDER]`.
- Cars: `content/cars.json`. Put photos in `public/cars/` as `.webp`.

## Deploy
See "Deploy" section (filled in Phase 8).
````
- [ ] **Step 6: Commit**
```bash
git add -A
git commit -m "chore: scaffold Next.js static export project"
```

### Task 2: Unit tests, color tokens, fonts, token preview page

**Files:**
- Create: `vitest.config.mts`, `src/lib/tokens.ts`, `src/lib/contrast.ts`, `tests/unit/tokens.test.ts`, `tests/unit/contrast.test.ts`, `scripts/font-fallbacks.mjs`, `.nvmrc`
- Modify: `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx` (temporary token preview, removed in Task 7), `package.json` scripts

**Interfaces:** Produces `tokens` (hex per color name, same as `globals.css`), `contrastRatio(fg: string, bg: string): number` (throws on invalid hex); Tailwind classes `bg-black bg-graphite text-silver text-headlight bg-signal-red border-steel border-field-line font-heading font-body`.

- [ ] **Step 1: Install Vitest**
```bash
npm i -D vitest
```
`vitest.config.mts` (ESM, avoids Vite's CommonJS warning):
```ts
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["tests/unit/**/*.test.ts"], environment: "node" },
});
```
Add to `package.json` `"scripts"`: `"test": "vitest run"`, `"test:watch": "vitest"`. Pin Node: `echo 22 > .nvmrc && npm pkg set engines.node=">=22"` (Cloudflare Pages reads `.nvmrc`). If npm reports a peer conflict on `@types/node`, install `@types/node@^22` with Vitest.

`src/lib/tokens.ts` (single source of the hex values; a test checks `globals.css` against it):
```ts
/** Brand color tokens. Must match the --color-* values in src/app/globals.css (checked by tests/unit/tokens.test.ts). */
export const tokens = {
  black: "#000000",
  graphite: "#39434b",
  steel: "#59636b",
  "field-line": "#8a949c",
  silver: "#c6cbcf",
  "silver-light": "#f8f9f9",
  headlight: "#a9d4ff",
  "signal-red": "#d0021b",
  white: "#ffffff",
} as const;

export type TokenName = keyof typeof tokens;
```
`tests/unit/tokens.test.ts`:
```ts
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { tokens } from "@/lib/tokens";

const css = readFileSync(path.resolve(__dirname, "../../src/app/globals.css"), "utf8");

function cssColor(name: string): string | undefined {
  return css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1].toLowerCase();
}

describe("color tokens", () => {
  it.each(Object.entries(tokens))("globals.css --color-%s matches tokens.ts", (name, hex) => {
    expect(cssColor(name)).toBe(hex.toLowerCase());
  });

  it("globals.css declares no color that tokens.ts does not know", () => {
    const declared = [...css.matchAll(/--color-([a-z-]+):/g)].map((m) => m[1]).sort();
    expect(declared).toEqual(Object.keys(tokens).sort());
  });
});
```

- [ ] **Step 2: Write the failing test** `tests/unit/contrast.test.ts`
```ts
import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/contrast";
import { tokens as t } from "@/lib/tokens";

const AA_TEXT = 4.5;
const AA_NON_TEXT = 3;

describe("contrastRatio", () => {
  it("is 21 for white on black", () => {
    expect(contrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21, 2);
  });
  it("is 1 for identical colors", () => {
    expect(contrastRatio("#39434b", "#39434b")).toBeCloseTo(1, 5);
  });
  it("is symmetric", () => {
    expect(contrastRatio(t.steel, t.black)).toBeCloseTo(contrastRatio(t.black, t.steel), 10);
  });
  it("accepts 3-digit hex", () => {
    expect(contrastRatio("#fff", "#000")).toBeCloseTo(21, 2);
  });
  it("matches known WCAG reference values", () => {
    // #777777 on white is the classic "just fails AA" grey: 4.48:1
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
    // #767676 on white is the classic "just passes AA" grey: 4.54:1
    expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
  });
  it.each(["#zzzzzz", "fff", "#12345", "#11223344", ""])("throws on invalid color %j", (bad) => {
    expect(() => contrastRatio(bad, "#000000")).toThrow(/invalid color/i);
  });
});

describe("documented ratios (docs/plan.md Global Constraints)", () => {
  it.each([
    ["steel on black", t.steel, t.black, 3.42],
    ["steel on graphite", t.steel, t.graphite, 1.65],
    ["field-line on graphite", t["field-line"], t.graphite, 3.27],
    ["white on signal-red", t.white, t["signal-red"], 5.67],
  ])("%s is %f:1", (_n, fg, bg, expected) => {
    expect(contrastRatio(fg, bg)).toBeCloseTo(expected, 2);
  });
});

describe("token pairs used for text pass AA (4.5:1)", () => {
  it.each([
    ["white on black", t.white, t.black],
    ["silver on black", t.silver, t.black],
    ["headlight on black", t.headlight, t.black],
    ["white on graphite", t.white, t.graphite],
    ["silver on graphite", t.silver, t.graphite],
    ["headlight on graphite", t.headlight, t.graphite],
    ["white on signal-red (button)", t.white, t["signal-red"]],
  ])("%s", (_n, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it("steel is NOT allowed as text (documents the rule)", () => {
    expect(contrastRatio(t.steel, t.black)).toBeLessThan(AA_TEXT);
  });
});

describe("non-text pairs (borders, focus ring) pass 3:1", () => {
  it.each([
    ["field-line on graphite", t["field-line"], t.graphite],
    ["headlight focus ring on black", t.headlight, t.black],
    ["headlight focus ring on graphite", t.headlight, t.graphite],
    ["steel border on black", t.steel, t.black],
  ])("%s", (_n, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA_NON_TEXT);
  });
});
```
- [ ] **Step 3: Run it to see it fail** — Run: `npm test` — Expected: FAIL, cannot resolve `@/lib/contrast`.
- [ ] **Step 4: Implement** `src/lib/contrast.ts`
```ts
function channel(v: number): number {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex)) {
    throw new Error(`Invalid color "${hex}": use #rgb or #rrggbb`);
  }
  const h = hex.slice(1);
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 2.x contrast ratio between two hex colors (1 to 21). */
export function contrastRatio(fg: string, bg: string): number {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
```
- [ ] **Step 5: Run tests** — `npm test` — Expected: PASS (all).
- [ ] **Step 6: Fonts (self-hosted, changed during execution).** `next/font/google` downloads fonts at build time; that fails in networks without Google access and makes Cloudflare builds depend on it. Use Fontsource npm packages instead (same subsets, files served from the site, unicode-range so only needed subsets download):
```bash
npm i @fontsource-variable/montserrat @fontsource-variable/inter
```
They declare the families `"Montserrat Variable"` and `"Inter Variable"` with `font-display: swap`.

To stop text jumping when the fonts arrive (CLS), add metric-matched fallbacks: `npm i -D @capsizecss/core @capsizecss/metrics`, create `scripts/font-fallbacks.mjs`:
```js
// Prints @font-face rules for metric-matched fallback fonts, so text does not jump
// when Montserrat / Inter finish loading (less layout shift, better Lighthouse CLS).
// Usage: node scripts/font-fallbacks.mjs   → paste the output into src/app/globals.css
import { createFontStack } from "@capsizecss/core";
import arial from "@capsizecss/metrics/arial";
import inter from "@capsizecss/metrics/inter";
import montserrat from "@capsizecss/metrics/montserrat";

const parts = [];
for (const font of [montserrat, inter]) {
  const { fontFaces } = createFontStack([font, arial], { fontFaceFormat: "styleString" });
  // Arial is not installed on most Linux/Android devices; Liberation Sans has the same metrics.
  parts.push(fontFaces.replace("local('ArialMT');", "local('ArialMT'), local('Liberation Sans'), local('Helvetica');"));
}
console.log(parts.join("\n"));
```
Run `node scripts/font-fallbacks.mjs` and paste its output into `globals.css` (Step 7 already contains it). Measured: fallback width within 2% of the real fonts (plain Arial was ~10% narrower), same line height.
- [ ] **Step 7: Tokens.** Replace `src/app/globals.css`:
```css
@import "tailwindcss";

@theme inline {
  --color-black: #000000;
  --color-graphite: #39434b;
  --color-steel: #59636b;
  --color-field-line: #8a949c;
  --color-silver: #c6cbcf;
  --color-silver-light: #f8f9f9;
  --color-headlight: #a9d4ff;
  --color-signal-red: #d0021b;
  --color-white: #ffffff;

  --font-heading: "Montserrat Variable", "Montserrat Fallback", sans-serif;
  --font-body: "Inter Variable", "Inter Fallback", sans-serif;
}

/* Metric-matched fallbacks: generated by `node scripts/font-fallbacks.mjs` */
@font-face {
  font-family: "Montserrat Fallback";
  src: local('Arial'), local('ArialMT'), local('Liberation Sans'), local('Helvetica');
  ascent-override: 85.7923%;
  descent-override: 22.2457%;
  line-gap-override: 0%;
  size-adjust: 112.8307%;
}
@font-face {
  font-family: "Inter Fallback";
  src: local('Arial'), local('ArialMT'), local('Liberation Sans'), local('Helvetica');
  ascent-override: 90.4365%;
  descent-override: 22.518%;
  line-gap-override: 0%;
  size-adjust: 107.1194%;
}

:root {
  color-scheme: dark;
}

html {
  scroll-behavior: smooth;
  scroll-padding-top: 5rem; /* sticky header height */
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto !important;
  }
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* In the base layer so component styles (.glow) and utilities (outline-none) can override it. */
@layer base {
  :focus-visible {
    outline: 2px solid var(--color-headlight);
    outline-offset: 3px;
    border-radius: 2px;
  }
}

.text-metal {
  background: linear-gradient(180deg, var(--color-silver-light), var(--color-silver));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
```
- [ ] **Step 8: Temporary token page.** `src/app/layout.tsx`:
```tsx
import "@fontsource-variable/montserrat";
import "@fontsource-variable/inter";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro">
      <body className="bg-black font-body text-white antialiased">{children}</body>
    </html>
  );
}
```
`src/app/page.tsx`:
```tsx
const swatches = [
  ["black", "bg-black border border-steel"],
  ["graphite", "bg-graphite"],
  ["steel", "bg-steel"],
  ["field-line", "bg-field-line"],
  ["silver", "bg-silver"],
  ["headlight", "bg-headlight"],
  ["signal-red", "bg-signal-red"],
  ["white", "bg-white"],
];

export default function TokenPreview() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="font-heading text-metal text-4xl font-bold tracking-[0.2em]">AUTO VIT</h1>
      <p className="mt-4 text-silver">Ș ț ă î â — Привет, автомобиль из США.</p>
      <ul className="mt-8 grid grid-cols-4 gap-4">
        {swatches.map(([name, cls]) => (
          <li key={name}>
            <div className={`h-16 rounded ${cls}`} />
            <p className="mt-2 text-sm text-silver">{name}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
```
- [ ] **Step 9: Verify** — Run: `npm run dev`, open `http://localhost:3000/`. Expected: dark page, silver heading in Montserrat, Romanian and Cyrillic characters render in Inter, 8 swatches. Then `npm run lint && npm run build` — Expected: no errors.
- [ ] **Step 10: Commit**
```bash
git add -A
git commit -m "feat: add color tokens, fonts and contrast tests"
```

### Task 3: Extract the logos to clean SVG

**Files:** Create: `scripts/extract-logos.py`, `public/brand/*.svg`, `tests/e2e/` not needed yet (visual check is manual with screenshots).

Each `.dc.html` file holds 1–7 `<svg>` pieces absolutely positioned on an artboard (1254×1254, 1080×1080, 1254×1020 or 363×212). The script merges them into one SVG: each piece becomes a nested `<svg x y width height viewBox>` so nothing is redrawn. Gradient/filter IDs are prefixed per piece to avoid collisions.

- [ ] **Step 1: Write the script** `scripts/extract-logos.py` (it prints a WARNING if a positioned element is neither an svg piece, a solid rect nor a text label)
```python
#!/usr/bin/env python3
"""Merge the positioned <svg> pieces of Auto VIT .dc.html files into clean SVG files.

Usage: python3 -I scripts/extract-logos.py SRC_DIR OUT_DIR
"""
import html as htmllib
import re
import sys
from pathlib import Path

SVG_RE = re.compile(r"<svg\b([^>]*)>(.*?)</svg>", re.S)
# Solid shapes drawn as HTML divs (e.g. the red bar in the square profile logos)
RECT_RE = re.compile(
    r'<div style="position: absolute; left: (-?[\d.]+)px; top: (-?[\d.]+)px; '
    r'width: ([\d.]+)px; height: ([\d.]+)px; background: (#[0-9A-Fa-f]{3,8})">'
)
BOARD_RE = re.compile(
    r'<div style="position: relative; width: ([\d.]+)px; height: ([\d.]+)px; background: ([^;"]+)'
)


def attr(attrs: str, name: str):
    m = re.search(rf'\b{name}="([^"]*)"', attrs)
    return m.group(1) if m else None


def px(style: str, prop: str) -> float:
    m = re.search(rf"(?<![-\w]){prop}:\s*(-?[\d.]+)px", style)
    if not m:
        raise ValueError(f"missing {prop} in style: {style}")
    return float(m.group(1))


def fmt(n: float) -> str:
    return f"{n:.2f}".rstrip("0").rstrip(".")


def prefix_ids(svg_inner: str, pre: str) -> str:
    """Prefix every id and every reference to it, in one pass (safe when one id is a prefix of another)."""
    ids = set(re.findall(r'(?<![\w-])id="([^"]+)"', svg_inner))
    if not ids:
        return svg_inner
    names = "|".join(re.escape(i) for i in sorted(ids, key=len, reverse=True))
    pattern = re.compile(
        rf'((?<![\w-])id="|url\(\s*[\'"]?#|href="#)({names})(?=["\'\s)])'
    )
    return pattern.sub(lambda m: f"{m.group(1)}{pre}{m.group(2)}", svg_inner)


def read(path: Path):
    html = path.read_text(encoding="utf-8")
    board = BOARD_RE.search(html)
    if not board:
        raise ValueError(f"{path.name}: artboard div not found")
    w, h, bg = float(board.group(1)), float(board.group(2)), board.group(3).strip()
    pieces = []
    for i, m in enumerate(SVG_RE.finditer(html)):
        attrs, inner = m.group(1), m.group(2)
        style = attr(attrs, "style") or ""
        if not attr(attrs, "viewBox"):
            raise ValueError(f"{path.name}: <svg> piece {i} has no viewBox")
        pieces.append(
            {
                "label": attr(attrs, "aria-label") or f"piece-{i}",
                "viewBox": attr(attrs, "viewBox"),
                "fill_rule": attr(attrs, "fill-rule") or "nonzero",
                "x": px(style, "left"),
                "y": px(style, "top"),
                "w": px(style, "width"),
                "h": px(style, "height"),
                "inner": prefix_ids(inner, f"p{i}-"),
            }
        )
    rects = [
        {"x": float(x), "y": float(y), "w": float(rw), "h": float(rh), "fill": fill}
        for x, y, rw, rh, fill in RECT_RE.findall(html)
    ]
    # Every absolutely positioned element must be understood: an svg piece, a solid rect,
    # or a text label (designer annotations in Elemente, intentionally skipped).
    absolute = len(re.findall(r"position:\s*absolute", html))
    labels = len(re.findall(r'<div style="position: absolute;[^"]*font-size', html))
    if absolute != len(pieces) + len(rects) + labels:
        print(
            f"WARNING {path.name}: {absolute} positioned elements, but only "
            f"{len(pieces)} svg + {len(rects)} rects + {labels} labels recognised",
            file=sys.stderr,
        )
    return (w, h, bg), pieces, rects


def build(pieces, box, bg=None, label="Auto VIT", rects=()) -> str:
    x, y, w, h = box
    out = [
        f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
        f'viewBox="{fmt(x)} {fmt(y)} {fmt(w)} {fmt(h)}" role="img" aria-label="{htmllib.escape(label, quote=True)}">'
    ]
    if bg:
        out.append(f'<rect x="{fmt(x)}" y="{fmt(y)}" width="{fmt(w)}" height="{fmt(h)}" fill="{bg}"/>')
    for p in pieces:
        out.append(
            f'<svg x="{fmt(p["x"])}" y="{fmt(p["y"])}" width="{fmt(p["w"])}" height="{fmt(p["h"])}" '
            f'viewBox="{p["viewBox"]}" fill-rule="{p["fill_rule"]}" overflow="visible">{p["inner"]}</svg>'
        )
    for r in rects:
        out.append(
            f'<rect x="{fmt(r["x"])}" y="{fmt(r["y"])}" width="{fmt(r["w"])}" height="{fmt(r["h"])}" fill="{r["fill"]}"/>'
        )
    out.append("</svg>")
    return "\n".join(out) + "\n"


def bbox(pieces, pad=0.0):
    """Tight box around pieces (and rects, which have the same x/y/w/h keys)."""
    x0 = min(p["x"] for p in pieces) - pad
    y0 = min(p["y"] for p in pieces) - pad
    x1 = max(p["x"] + p["w"] for p in pieces) + pad
    y1 = max(p["y"] + p["h"] for p in pieces) + pad
    return (x0, y0, x1 - x0, y1 - y0)


# (source file, output file, mode) — "crop": tight box, transparent; "board": full artboard with background
JOBS = [
    ("PlatInchis.dc.html", "logo-dark.svg", "crop"),
    ("PlatDeschis.dc.html", "logo-light.svg", "crop"),
    ("Main.dc.html", "logo-silver.svg", "crop"),
    ("VitMetalic.dc.html", "logo-silver-vit.svg", "crop"),
    ("LogoFaruri.dc.html", "logo-headlights.svg", "crop"),
    ("PozaProfil.dc.html", "profile.svg", "board"),
    ("PozaProfilFaruri.dc.html", "profile-headlights.svg", "board"),
]

ELEMENT_NAMES = {"Mașină": "car", "AUTO": "word-auto", "VIT": "word-vit",
                 "Linie roșie": "red-line", "IMPORT AUTO": "tagline"}


def main(src: Path, dst: Path) -> None:
    dst.mkdir(parents=True, exist_ok=True)
    for name, out, mode in JOBS:
        (w, h, bg), pieces, rects = read(src / name)
        if mode == "board":
            svg = build(pieces, (0, 0, w, h), bg=bg, rects=rects)
        else:
            svg = build(pieces, bbox(pieces + rects, pad=4), rects=rects)
        (dst / out).write_text(svg, encoding="utf-8")
        print(f"{name} -> {out} ({len(pieces)} pieces, {len(rects)} rects)")
    _, pieces, _ = read(src / "Elemente.dc.html")
    for p in pieces:
        slug = ELEMENT_NAMES.get(p["label"], p["label"].lower().replace(" ", "-"))
        (dst / f"{slug}.svg").write_text(build([p], bbox([p]), label=p["label"]), encoding="utf-8")
        print(f"Elemente.dc.html [{p['label']}] -> {slug}.svg")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(Path(sys.argv[1]), Path(sys.argv[2]))
```
- [ ] **Step 2: Run it**
```bash
python3 -I scripts/extract-logos.py ../src/logo public/brand
ls -la public/brand
```
Expected: 7 logo files + `car.svg`, `word-auto.svg`, `word-vit.svg`, `red-line.svg`, `tagline.svg`.
- [ ] **Step 3: Visual check against the originals.** Serve the originals (`cd ../src/logo && python3 -I -m http.server 8000`), screenshot each artboard in headless Chrome, screenshot the extracted SVG placed at the same coordinates on the same background, and pixel-diff them (Pillow). Expected: the 5 logos are pixel-identical (max diff 0); the 2 square profile logos differ only by 1 px anti-aliasing on edges (~0.2% of pixels), because their pieces sit on fractional pixel positions. Also render a contact sheet of all 12 SVGs (`docs/screenshots/phase1-logos.png`). Use the SVGs through `<img>` (as this plan does), not inlined: the per-piece id prefixes (`p0-`, `p1-`…) repeat across files, so two inlined logos on one page would clash. Note found during execution: the red bar in `PozaProfil*.dc.html` is an HTML `<div>`, not an SVG piece; the script converts such solid `<div>`s into `<rect>`s.
- [ ] **Step 4: Commit**
```bash
git add scripts/extract-logos.py public/brand
git commit -m "feat: extract logo SVGs from the logo project"
```

### Task 4: Compress the hero video and make the poster

**Files:** Create: `scripts/compress-video.sh`, `public/video/headlights.mp4`, `public/video/headlights.webm`, `public/video/headlights-poster.webp`.

- [ ] **Step 1: Script** `scripts/compress-video.sh`
```bash
#!/usr/bin/env bash
# Makes the web versions of the hero video: H.264 MP4, VP9 WebM and a poster from the last frame.
# Usage: scripts/compress-video.sh path/to/autovit-faruri-video.mp4   (works from any folder)
set -euo pipefail

if [ $# -ne 1 ] || [ ! -f "$1" ]; then
  echo "Usage: $0 path/to/source-video.mp4" >&2
  exit 1
fi
IN="$1"
OUT="$(cd "$(dirname "$0")/.." && pwd)/public/video"
mkdir -p "$OUT"

# The hero expects a vertical 9:16 clip; refuse anything else instead of stretching it.
IFS=x read -r W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$IN")
if [ $((W * 16)) -ne $((H * 9)) ]; then
  echo "Expected a 9:16 video, got ${W}x${H}" >&2
  exit 1
fi
SCALE="scale=720:-2"

# H.264, no audio, fast start for streaming
ffmpeg -y -loglevel error -i "$IN" -an -vf "$SCALE" -c:v libx264 -preset veryfast -crf 24 \
  -pix_fmt yuv420p -movflags +faststart "$OUT/headlights.mp4"

# VP9 WebM, no audio
ffmpeg -y -loglevel error -i "$IN" -an -vf "$SCALE" -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 \
  "$OUT/headlights.webm"

# Poster = last frame (headlights on)
ffmpeg -y -loglevel error -sseof -0.1 -i "$IN" -frames:v 1 -vf "$SCALE" -c:v libwebp -quality 82 \
  "$OUT/headlights-poster.webp"

ls -lh "$OUT"
```
- [ ] **Step 2: Run** — `chmod +x scripts/compress-video.sh && scripts/compress-video.sh ~/Downloads/autovit-faruri-video.mp4` — Expected: three files, each MP4/WebM well under 1.5 MB (source is 134 KB). Run `ffprobe -v error -show_streams public/video/headlights.mp4 | grep codec_type` — Expected: only `codec_type=video`.
- [ ] **Step 2b: Compare quality and size** — measured during execution: MP4 31 KB (SSIM 0.9977 vs source), WebM 66 KB (SSIM 0.9983); WebM at crf 42 was 47 KB and SSIM 0.9971 (worse and still larger). So the hero lists MP4 first and keeps WebM as a fallback.
- [ ] **Step 3: Check the poster** — open `public/video/headlights-poster.webp`. Expected: logo with headlights on, not a black frame. If black, change `-sseof -0.1` to `-sseof -0.3`.
- [ ] **Step 4: Commit**
```bash
git add scripts/compress-video.sh public/video
git commit -m "feat: add web versions of the headlights video and poster"
```

**CHECKPOINT — Phase 1.** Show: `npm run dev` token page screenshot, `ls -lh public/brand public/video`, `npm test` output. Wait for "OK".

---

# PHASE 2: Design plan

### Task 5: Write `docs/design.md`

**Files:** Create: `docs/design.md`.

- [ ] **Step 1:** Load the design skill (the "ultimate design skill" if installed; otherwise `frontend-design`).
- [ ] **Step 2:** Write `docs/design.md` with these sections (each filled in, no empty headings):
  1. **Concept** — "a car in a dark garage, lights turning on"; what is premium-calm and what is forbidden (list from the brief's "Things to avoid").
  2. **Color usage** — the token table from Global Constraints, where each token is used, the contrast results from `npm test` output, the steel/field-line rule.
  3. **Type scale** — Montserrat sizes/weights/letter-spacing for h1–h3 at 360 and 1440; Inter body 16–18 px, line-height 1.6, `max-w-[65ch]`.
  4. **Spacing & grid** — container widths, section vertical rhythm, the 4 breakpoints.
  5. **The one motion moment** — hero sequence (poster shown → video plays once → ends on the lit logo; glow spills onto the page with a radial `headlight` gradient at low opacity), reduced-motion behaviour.
  6. **ASCII wireframes** — full page at 1440 and at 360, every section from Header to Footer, showing where CTAs sit.
  7. **Per-section layout notes** — how each section avoids "identical card grid": e.g. countries as a 2×2 list with large country names, steps as a vertical line with numbers, cars as a horizontal scroll on mobile, FAQ as `<details>`.
  8. **Review against the brief** — a checklist of every brief rule with ✓/✗.
- [ ] **Step 3: Commit** — `git add docs/design.md && git commit -m "docs: add design plan and wireframes"`

**CHECKPOINT — Phase 2.** Show `docs/design.md`. Wait for "OK". Apply any change the owner asks for before Phase 3.

---

# PHASE 3: Header + Hero

### Task 6: Locale helpers

**Files:** Create: `src/lib/locale.ts`, `tests/unit/locale.test.ts`.

**Interfaces:** Produces `locales: readonly ["ro","ru"]`, `type Locale`, `defaultLocale: "ro"`, `isLocale(v: string): v is Locale`, `switchLocaleHref(pathname: string, target: Locale): string`.

- [ ] **Step 1: Failing test** `tests/unit/locale.test.ts`
```ts
import { describe, expect, it } from "vitest";
import { isLocale, switchLocaleHref } from "@/lib/locale";

describe("isLocale", () => {
  it("accepts ro and ru", () => {
    expect(isLocale("ro")).toBe(true);
    expect(isLocale("ru")).toBe(true);
  });
  it("rejects anything else", () => {
    expect(isLocale("en")).toBe(false);
    expect(isLocale("")).toBe(false);
  });
});

describe("switchLocaleHref", () => {
  it("swaps the home page", () => {
    expect(switchLocaleHref("/ro/", "ru")).toBe("/ru/");
  });
  it("keeps the rest of the path", () => {
    expect(switchLocaleHref("/ru/confidentialitate/", "ro")).toBe("/ro/confidentialitate/");
  });
  it("handles a path without trailing slash", () => {
    expect(switchLocaleHref("/ro", "ru")).toBe("/ru/");
  });
  it("falls back to the target home for unknown paths", () => {
    expect(switchLocaleHref("/", "ru")).toBe("/ru/");
  });
});
```
- [ ] **Step 2:** `npm test` — Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `src/lib/locale.ts`
```ts
export const locales = ["ro", "ru"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ro";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** "/ro/confidentialitate/" + "ru" -> "/ru/confidentialitate/" */
export function switchLocaleHref(pathname: string, target: Locale): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0 || !isLocale(parts[0])) return `/${target}/`;
  parts[0] = target;
  return `/${parts.join("/")}/`;
}
```
- [ ] **Step 4:** `npm test` — Expected: PASS.
- [ ] **Step 5:** `git add src/lib/locale.ts tests/unit/locale.test.ts && git commit -m "feat: add locale helpers"`

### Task 7: Dictionaries and locale routes

**Files:**
- Create: `src/messages/ro.json`, `src/messages/ru.json` (copy of ro.json for now; translated in Task 17), `src/lib/i18n.ts`, `tests/unit/i18n.test.ts`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `src/app/not-found.tsx`, `public/_redirects`
- Modify: `src/app/layout.tsx` (pass-through), Delete: `src/app/page.tsx` (token preview)

**Interfaces:** Produces `getDictionary(locale: Locale): Dictionary`, `type Dictionary = typeof ro`.

- [ ] **Step 1: Write `src/messages/ro.json`**
```json
{
  "meta": {
    "title": "Auto VIT — import auto la comandă din SUA, Europa, Coreea de Sud și China",
    "description": "Aducem în Moldova mașina pe care o vrei, din SUA, Europa, Coreea de Sud sau China. Ne ocupăm de cumpărare, transport, vămuire și înmatriculare."
  },
  "skipLink": "Sari la conținut",
  "nav": {
    "label": "Navigare principală",
    "import": "Import",
    "how": "Cum lucrăm",
    "cars": "Mașini",
    "faq": "Întrebări",
    "contact": "Contact",
    "openMenu": "Deschide meniul",
    "closeMenu": "Închide meniul",
    "language": "Limba site-ului"
  },
  "actions": {
    "call": "Sună acum",
    "quote": "Cere o ofertă",
    "send": "Trimite cererea",
    "sending": "Se trimite…"
  },
  "hero": {
    "title": "Mașina pe care o vrei, adusă din străinătate",
    "lead": "Găsim, cumpărăm și aducem mașina din SUA, Europa, Coreea de Sud sau China. Tu primești cheile în Moldova.",
    "videoLabel": "Logo Auto VIT cu farurile aprinzându-se"
  },
  "import": {
    "title": "De unde aducem",
    "countries": [
      { "id": "usa", "name": "SUA", "text": "[PLACEHOLDER] Licitații și dealeri; modele populare." },
      { "id": "europe", "name": "Europa", "text": "[PLACEHOLDER] Dealeri și licitații; modele populare." },
      { "id": "korea", "name": "Coreea de Sud", "text": "[PLACEHOLDER] Dealeri și licitații; modele populare." },
      { "id": "china", "name": "China", "text": "[PLACEHOLDER] Dealeri; modele populare." }
    ]
  },
  "how": {
    "title": "Cum lucrăm",
    "steps": [
      { "title": "Cererea și bugetul", "text": "Ne spui ce mașină vrei și cât vrei să cheltui.", "time": "[PLACEHOLDER] termen" },
      { "title": "Căutare și selecție", "text": "Căutăm variante potrivite și ți le arătăm înainte de cumpărare.", "time": "[PLACEHOLDER] termen" },
      { "title": "Cumpărare sau licitație", "text": "Cumpărăm mașina aleasă de la dealer sau la licitație.", "time": "[PLACEHOLDER] termen" },
      { "title": "Transport", "text": "Organizăm transportul până în Moldova.", "time": "[PLACEHOLDER] termen" },
      { "title": "Vămuire", "text": "Ne ocupăm de actele vamale și de plata taxelor.", "time": "[PLACEHOLDER] termen" },
      { "title": "Predare în Moldova", "text": "Primești mașina și actele, gata de înmatriculare.", "time": "[PLACEHOLDER] termen" }
    ]
  },
  "cars": {
    "title": "Mașini aduse și disponibile",
    "priceOnRequest": "Preț la cerere",
    "year": "An",
    "origin": "Origine",
    "status": { "available": "Disponibilă acum", "delivered": "Adusă pentru client" },
    "askAbout": "Întreabă de această mașină"
  },
  "countryNames": { "usa": "SUA", "europe": "Europa", "korea": "Coreea de Sud", "china": "China", "any": "Oricare" },
  "why": {
    "title": "De ce Auto VIT",
    "points": [
      { "title": "[PLACEHOLDER] Costuri transparente", "text": "[PLACEHOLDER] Vezi fiecare cost înainte de cumpărare." },
      { "title": "[PLACEHOLDER] Vămuire și înmatriculare", "text": "[PLACEHOLDER] Ne ocupăm de acte până la numere." },
      { "title": "[PLACEHOLDER] O singură persoană de contact", "text": "[PLACEHOLDER] Vorbești direct cu Vitalie, de la cerere la predare." },
      { "title": "[PLACEHOLDER] Patru piețe", "text": "[PLACEHOLDER] Alegem piața unde mașina ta e mai avantajoasă." }
    ]
  },
  "form": {
    "title": "Trimite o cerere",
    "lead": "Completează formularul și te sunăm înapoi în orele de lucru.",
    "fields": {
      "name": "Nume",
      "phone": "Telefon",
      "car": "Marca și modelul dorit",
      "budget": "Buget",
      "country": "Țara de origine (opțional)",
      "message": "Mesaj (opțional)"
    },
    "hints": { "phone": "De exemplu: +373 68 519 822", "budget": "De exemplu: 15 000 €" },
    "errors": {
      "required": "Completează acest câmp.",
      "tooShort": "Textul este prea scurt.",
      "tooLong": "Textul este prea lung.",
      "invalidPhone": "Scrie un număr de telefon valid, de exemplu +373 68 519 822.",
      "invalidCountry": "Alege o țară din listă."
    },
    "errorSummary": "Verifică câmpurile marcate.",
    "success": "Cererea a fost trimisă. Te contactăm în curând.",
    "failure": "Cererea nu a fost trimisă. Încearcă din nou sau sună la +373 68 519 822."
  },
  "faq": {
    "title": "Întrebări frecvente",
    "items": [
      { "q": "Cât costă importul unei mașini?", "a": "[PLACEHOLDER]" },
      { "q": "Cât durează până primesc mașina?", "a": "[PLACEHOLDER]" },
      { "q": "Ce documente sunt necesare?", "a": "[PLACEHOLDER]" },
      { "q": "Cum se face plata?", "a": "[PLACEHOLDER]" },
      { "q": "Mașina are garanție?", "a": "[PLACEHOLDER]" },
      { "q": "Ce se întâmplă dacă mașina ajunge avariată?", "a": "[PLACEHOLDER]" }
    ]
  },
  "contact": {
    "title": "Contact",
    "phone": "Telefon",
    "address": "Adresa",
    "addressValue": "str. Cucorilor 16/1, Chișinău",
    "hours": "Program",
    "hoursValue": ["Lun–Vin 09:00–18:00", "Sâm 10:00–14:00", "Dum închis"],
    "map": "Deschide pe hartă",
    "writeOn": "Scrie-ne pe"
  },
  "footer": {
    "rights": "© 2026 Auto VIT",
    "privacy": "Politica de confidențialitate"
  },
  "privacy": {
    "title": "Politica de confidențialitate",
    "body": "[PLACEHOLDER] Textul politicii de confidențialitate: ce date colectează formularul (nume, telefon, mașina dorită, buget, mesaj), în ce scop și cât timp le păstrăm."
  }
}
```
`cp src/messages/ro.json src/messages/ru.json` (translated in Task 18).
- [ ] **Step 2: Failing test** `tests/unit/i18n.test.ts`
```ts
import { describe, expect, it } from "vitest";
import ro from "@/messages/ro.json";
import ru from "@/messages/ru.json";
import { getDictionary } from "@/lib/i18n";

function keyPaths(obj: unknown, prefix = ""): string[] {
  if (Array.isArray(obj)) return obj.flatMap((v, i) => keyPaths(v, `${prefix}[${i}]`));
  if (obj && typeof obj === "object")
    return Object.entries(obj).flatMap(([k, v]) => keyPaths(v, prefix ? `${prefix}.${k}` : k));
  return [prefix];
}

describe("dictionaries", () => {
  it("ru has exactly the same keys as ro", () => {
    expect(keyPaths(ru).sort()).toEqual(keyPaths(ro).sort());
  });
  it("getDictionary returns the right language", () => {
    expect(getDictionary("ro")).toBe(ro);
    expect(getDictionary("ru")).toBe(ru);
  });
});
```
- [ ] **Step 3:** `npm test` — Expected: FAIL (`@/lib/i18n` missing).
- [ ] **Step 4: Implement** `src/lib/i18n.ts`
```ts
import ro from "@/messages/ro.json";
import ru from "@/messages/ru.json";
import type { Locale } from "./locale";

export type Dictionary = typeof ro;

const dictionaries: Record<Locale, Dictionary> = { ro, ru };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
```
- [ ] **Step 5:** `npm test` — Expected: PASS.
- [ ] **Step 6: Layouts and routes.** `src/app/layout.tsx` (pass-through; `<html>` and the font imports live in the locale layout):
```tsx
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```
`src/app/[locale]/layout.tsx`:
```tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/inter";
import { getDictionary } from "@/lib/i18n";
import { isLocale, locales, type Locale } from "@/lib/locale";

export const dynamicParams = false;

// Title and description per language (Task 19 adds hreflang, Open Graph and JSON-LD).
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getDictionary(locale);
  return { title: t.meta.title, description: t.meta.description };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale}>
      <body className="bg-black font-body text-white antialiased">{children}</body>
    </html>
  );
}
```
`src/app/[locale]/page.tsx` (sections are added in later tasks):
```tsx
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return (
    <main id="main">
      <h1 className="font-heading text-4xl">{t.hero.title}</h1>
    </main>
  );
}
```
`src/app/not-found.tsx`:
```tsx
import Link from "next/link";
import "@fontsource-variable/inter";
import "./globals.css";

export default function NotFound() {
  return (
    <html lang="ro">
      <body className="grid min-h-screen place-items-center bg-black font-body text-white">
        <p>
          Pagina nu există.{" "}
          <Link className="text-headlight underline" href="/ro/">
            Înapoi la Auto VIT
          </Link>
        </p>
      </body>
    </html>
  );
}
```
`public/_redirects`:
```
/  /ro/  302
```
Delete the token preview: `git rm src/app/page.tsx`.
- [ ] **Step 7: Verify** — `npm run build && ls out out/ro out/ru` — Expected: `out/ro/index.html`, `out/ru/index.html`, `out/_redirects`. `npm run dev` → `http://localhost:3000/ro/` shows the headline.
- [ ] **Step 8:** `git add -A && git commit -m "feat: add RO/RU routes and dictionaries"`

### Task 8: Contact links

**Files:** Create: `src/lib/contact.ts`, `tests/unit/contact.test.ts`.

**Interfaces:** Produces `CONTACT` (`phoneDisplay`, `phoneE164`, `tiktok`, `mapsQuery`) and `contactLinks(): { tel; viber; whatsapp; telegram; tiktok; map }` (all strings).

- [ ] **Step 1: Failing test**
```ts
import { describe, expect, it } from "vitest";
import { CONTACT, contactLinks } from "@/lib/contact";

describe("contactLinks", () => {
  const l = contactLinks();
  it("builds the phone link", () => expect(l.tel).toBe("tel:+37368519822"));
  it("builds the Viber link", () => expect(l.viber).toBe("viber://chat?number=%2B37368519822"));
  it("builds the WhatsApp link", () => expect(l.whatsapp).toBe("https://wa.me/37368519822"));
  it("builds the Telegram link from the username", () => expect(l.telegram).toBe("https://t.me/Turik_007"));
  it("uses the TikTok profile", () => expect(l.tiktok).toBe("https://www.tiktok.com/@autovit5"));
  it("builds the map search link with ș and ă encoded", () =>
    expect(l.map).toBe(
      "https://www.google.com/maps/search/?api=1&query=str.%20Cucorilor%2016%2F1%2C%20Chi%C8%99in%C4%83u",
    ));
  it("shows the phone in readable form", () => expect(CONTACT.phoneDisplay).toBe("+373 68 519 822"));
});
```
- [ ] **Step 2:** `npm test` — Expected: FAIL.
- [ ] **Step 3: Implement** `src/lib/contact.ts`
```ts
export const CONTACT = {
  phoneDisplay: "+373 68 519 822",
  phoneE164: "+37368519822",
  telegram: "Turik_007", // Vitalie's Telegram username (a phone-number link only works if his privacy settings allow it)
  tiktok: "https://www.tiktok.com/@autovit5",
  mapsQuery: "str. Cucorilor 16/1, Chișinău",
} as const;

export type ContactLinks = {
  tel: string;
  viber: string;
  whatsapp: string;
  telegram: string;
  tiktok: string;
  map: string;
};

export function contactLinks(): ContactLinks {
  const digits = CONTACT.phoneE164.replace("+", "");
  return {
    tel: `tel:${CONTACT.phoneE164}`,
    viber: `viber://chat?number=${encodeURIComponent(CONTACT.phoneE164)}`,
    whatsapp: `https://wa.me/${digits}`,
    telegram: `https://t.me/${CONTACT.telegram}`,
    tiktok: CONTACT.tiktok,
    map: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`,
  };
}
```
- [ ] **Step 4:** `npm test` — Expected: PASS. Then manually confirm on a phone (Phase 3 checkpoint): Viber opens a chat with the number and Telegram opens `@Turik_007`.
- [ ] **Step 5:** `git add src/lib/contact.ts tests/unit/contact.test.ts && git commit -m "feat: add contact link builders"`

### Task 9: Header (skip link, nav, language switch, call button, mobile menu)

**Files:** Create: `src/components/SkipLink.tsx`, `src/components/Header.tsx`, `src/components/LanguageSwitch.tsx`, `src/components/Logo.tsx`. Modify: `src/app/[locale]/page.tsx`.

**Interfaces:** `Header({ locale: Locale; t: Dictionary })` (client component). `LanguageSwitch({ locale: Locale; label: string })`. `Logo({ className?: string; label?: string })` renders `/brand/logo-dark.svg`.

- [ ] **Step 0: Button and glow styles** (design.md §2). Append to `src/app/globals.css`:
```css
/* Buttons and the "light up" interaction (docs/design.md §2). */
@layer components {
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 3rem;
    padding: 0 1.5rem;
    border-radius: 6px;
    font-family: var(--font-heading);
    font-weight: 600;
    letter-spacing: 0.02em;
    line-height: 1;
    white-space: nowrap;
    transition: box-shadow 150ms ease-out, color 150ms ease-out, border-color 150ms ease-out;
  }
  .btn-sm {
    min-height: 2.5rem;
    padding: 0 1rem;
    font-size: 0.875rem;
  }
  .btn-primary {
    background: var(--color-signal-red);
    color: var(--color-white);
  }
  .btn-secondary {
    border: 1px solid var(--color-headlight);
    color: var(--color-headlight);
  }

  /* Light, not fill: an ice-blue ring and soft glow on hover and keyboard focus.
     The transparent outline keeps focus visible in Windows high-contrast mode, where box-shadow is removed. */
  .glow:focus-visible {
    box-shadow:
      0 0 0 1px var(--color-headlight),
      0 0 24px rgb(169 212 255 / 0.35);
    outline: 2px solid transparent;
  }
  /* Only on devices with a real pointer: on touch screens :hover sticks after a tap. */
  @media (hover: hover) {
    .glow:hover {
      box-shadow:
        0 0 0 1px var(--color-headlight),
        0 0 24px rgb(169 212 255 / 0.35);
    }
  }
}
```
Changed during execution (design.md): the header is `fixed` (the mobile video sits behind it), gets a steel hairline when solid, and on < 1024 px the logo is invisible until the header is solid.
- [ ] **Step 1: `src/components/SkipLink.tsx`**
```tsx
export function SkipLink({ label }: { label: string }) {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:text-black"
    >
      {label}
    </a>
  );
}
```
- [ ] **Step 2: `src/components/Logo.tsx`**
```tsx
/** The flat logo for dark backgrounds. 1032×588 is the SVG's own viewBox, so the browser reserves the right space (no layout shift). */
export function Logo({ className = "", label = "Auto VIT" }: { className?: string; label?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/logo-dark.svg" alt={label} width={1032} height={588} className={className} />;
}
```
(1032×588 is the `viewBox` of `public/brand/logo-dark.svg`.)
- [ ] **Step 3: `src/components/LanguageSwitch.tsx`**
```tsx
"use client";
import { usePathname } from "next/navigation";
import { locales, switchLocaleHref, type Locale } from "@/lib/locale";

// Each language named in itself, so a screen reader announces "RU Русский", not just "R U".
const NAMES: Record<Locale, string> = { ro: "Română", ru: "Русский" };

export function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() ?? `/${locale}/`;
  return (
    <nav aria-label={label} className="flex items-center font-heading text-sm font-semibold">
      {locales.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && (
            <span aria-hidden="true" className="px-0.5 text-steel">
              |
            </span>
          )}
          {l === locale ? (
            <span className="px-2 py-2 text-white">
              <span aria-hidden="true">{l.toUpperCase()}</span>
              <span className="sr-only" lang={l}>
                {NAMES[l]}
              </span>
            </span>
          ) : (
            <a
              href={switchLocaleHref(pathname, l)}
              hrefLang={l}
              lang={l}
              className="glow rounded px-2 py-2 text-silver transition-colors hover:text-white"
            >
              {/* Visible "RU" stays part of the name (voice control: "click RU"); the full name is added for screen readers. */}
              {l.toUpperCase()}
              <span className="sr-only"> {NAMES[l]}</span>
            </a>
          )}
        </span>
      ))}
    </nav>
  );
}
```
- [ ] **Step 4: `src/components/Header.tsx`**
```tsx
"use client";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import { contactLinks } from "@/lib/contact";
import { LanguageSwitch } from "./LanguageSwitch";
import { Logo } from "./Logo";

const SECTIONS = ["import", "how", "cars", "faq", "contact"] as const;

/** Gets only the texts it needs: a client component's props are serialized into every page. */
export function Header({
  locale,
  nav,
  actions,
}: {
  locale: Locale;
  nav: Dictionary["nav"];
  actions: Dictionary["actions"];
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const links = contactLinks();
  const solid = scrolled || open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const navItems = (className: string) =>
    SECTIONS.map((id) => (
      <li key={id}>
        <a href={`/${locale}/#${id}`} onClick={() => setOpen(false)} className={className}>
          {nav[id]}
        </a>
      </li>
    ));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-200 ${
        solid ? "border-steel bg-black" : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 md:px-8 lg:h-20 xl:px-10">
        {/* On mobile the hero video already shows the logo, so the header logo waits until the header turns solid. */}
        <a
          href={`/${locale}/`}
          className={`glow shrink-0 rounded ${solid ? "visible" : "invisible lg:visible"}`}
        >
          <Logo className="h-10 w-auto lg:h-[52px]" />
        </a>

        <nav aria-label={nav.label} className="hidden lg:block">
          <ul className="flex gap-1 text-[0.9375rem]">
            {navItems("glow block rounded px-3 py-2 text-silver transition-colors hover:text-white")}
          </ul>
        </nav>

        <div className="flex items-center gap-2 lg:gap-4">
          <LanguageSwitch locale={locale} label={nav.language} />
          <a href={links.tel} className="btn btn-sm btn-primary glow hidden lg:inline-flex">
            {actions.call}
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="glow -mr-2 grid h-12 w-12 place-items-center rounded lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? nav.closeMenu : nav.openMenu}</span>
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      <nav id="mobile-menu" aria-label={nav.label} hidden={!open} className="bg-black px-5 pb-6 md:px-8 lg:hidden">
        <ul className="font-heading text-xl font-semibold">
          {navItems("glow flex min-h-12 items-center rounded text-silver-light")}
        </ul>
        <a href={links.tel} className="btn btn-primary glow mt-4 w-full">
          {actions.call}
        </a>
      </nav>
    </header>
  );
}
```
- [ ] **Step 5: Use it** in `src/app/[locale]/page.tsx`:
```tsx
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { SkipLink } from "@/components/SkipLink";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return (
    <>
      <SkipLink label={t.skipLink} />
      <Header locale={locale} nav={t.nav} actions={t.actions} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero t={t} />
        {/* sections added in Tasks 13, 16, 17 */}
      </main>
    </>
  );
}
```
- [ ] **Step 6: Verify** — `npm run lint && npm run build`; `npm run dev`, check at 360 and 1440 widths: menu opens/closes, Escape closes and returns focus, RO|RU switches URL. (Automated in Task 11.)
- [ ] **Step 7:** `git add -A && git commit -m "feat: add header with nav, language switch and mobile menu"`

### Task 10: Hero with the headlights video

**Files:** Create: `src/components/Hero.tsx`, `src/components/HeroVideo.tsx`. Modify: `src/app/[locale]/page.tsx` (render `<Hero>` first inside `<main>`).

**Interfaces:** `Hero({ t: Dictionary })` (server). `HeroVideo({ label: string })` (client). Behaviour: poster `<img>` renders immediately (LCP element); after `load`, if the user does NOT prefer reduced motion, a muted `<video>` is mounted over it, plays once, and stays on the last frame (same image as the poster).

- [ ] **Step 0: Glow styles.** Append to `src/app/globals.css` (headlight positions measured from the poster: 29.9% / 69.9% across, 46.3% down; flicker keyed to the measured brightness of the video):
```css
/* Hero headlight glow (docs/design.md §5).
   Two soft ellipses centred on the headlights (30% / 70% across, 46% down in the video frame),
   larger than the video so the light spills onto the page. Default = lit (poster, no JS, reduced motion). */
.hero-glow {
  position: absolute;
  inset: -40% -60%;
  pointer-events: none;
  mix-blend-mode: screen;
  background:
    radial-gradient(closest-side, rgb(169 212 255 / 0.3), rgb(169 212 255 / 0.12) 40%, rgb(169 212 255 / 0.03) 75%, transparent),
    radial-gradient(closest-side, rgb(169 212 255 / 0.3), rgb(169 212 255 / 0.12) 40%, rgb(169 212 255 / 0.03) 75%, transparent),
    /* the spill: one wide, faint wash between the headlights that reaches the page around the video */
    radial-gradient(closest-side, rgb(169 212 255 / 0.1), rgb(169 212 255 / 0.04) 50%, transparent);
  /* Hot spots: 34% x 20% of the layer (about 3/4 of the video's width), centred on the headlights.
     Video (29.9%, 46.3%) and (69.9%, 46.3%) → layer (40.9%, 47.9%) and (59.0%, 47.9%).
     background-position p% puts the image's p% point on the layer's p% point, so p = (centre − size/2) / (1 − size).
     Wash: 100% x 55% of the layer, centred between the headlights. */
  background-size: 34% 20%, 34% 20%, 100% 55%;
  background-position: 36.2% 47.4%, 63.6% 47.4%, 50% 45.3%;
  background-repeat: no-repeat;
}
.hero-glow[data-state="playing"] {
  /* keyed to the measured video: flashes at 1.0 s and 1.6 s, on for good from 2.4 s */
  animation: headlights 2.6s linear forwards;
}
@keyframes headlights {
  0%, 36.5% { opacity: 0; }
  38.5% { opacity: 1; }
  46% { opacity: 0.6; }
  54%, 59.6% { opacity: 0; }
  61.5% { opacity: 1; }
  69% { opacity: 0.6; }
  77%, 88.5% { opacity: 0; }
  92% { opacity: 0.85; }
  100% { opacity: 1; }
}
```
Changed during execution: on mobile the video is fitted to the width (never cropped; the page and video edges are both pure black), not `object-cover` full screen, because cover cut off "AUTO VIT" on tall phones. Autoplay blocked → back to the lit poster.
- [ ] **Step 1: `src/components/HeroVideo.tsx`**
```tsx
"use client";
import { useEffect, useRef, useState } from "react";

/**
 * static  = poster + glow fully on (first paint, no JS, reduced motion, autoplay blocked)
 * waiting = video mounted, glow off until the video really plays
 * playing = glow flickers in sync with the headlights (CSS keyframes in globals.css)
 */
type State = "static" | "waiting" | "playing";

export function HeroVideo({ label }: { label: string }) {
  const [state, setState] = useState<State>("static");
  const videoRef = useRef<HTMLVideoElement>(null);

  // Start only after the page has loaded, so the poster (the LCP image) is never delayed by the video.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = () => setState("waiting");
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  useEffect(() => {
    if (state !== "waiting") return;
    const video = videoRef.current;
    if (!video) return;
    // If the video never starts (battery saver, blocked autoplay), fall back to the lit poster.
    const giveUp = window.setTimeout(() => setState("static"), 3000);
    const onPlaying = () => {
      window.clearTimeout(giveUp);
      setState("playing");
    };
    video.addEventListener("playing", onPlaying, { once: true });
    video.play().catch(() => {
      window.clearTimeout(giveUp);
      setState("static");
    });
    return () => {
      window.clearTimeout(giveUp);
      video.removeEventListener("playing", onPlaying);
    };
  }, [state]);

  return (
    // The inner box keeps the video's exact 9:16 frame while covering the outer box (like object-fit: cover),
    // so the glow stays aligned with the headlights at every screen size.
    <div className="relative h-full w-full [container-type:size]">
      <div className="absolute left-1/2 top-1/2 aspect-[9/16] w-[max(100cqw,calc(100cqh*0.5625))] -translate-x-1/2 -translate-y-1/2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/video/headlights-poster.webp"
          alt={label}
          width={720}
          height={1280}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full"
        />
        {state !== "static" && (
          <video
            ref={videoRef}
            data-testid="hero-video"
            className="absolute inset-0 h-full w-full"
            muted
            playsInline
            preload="auto"
            poster="/video/headlights-poster.webp"
            aria-hidden="true"
          >
            {/* MP4 first: at the same quality (SSIM 0.998) it is half the size of the WebM for this clip */}
            <source src="/video/headlights.mp4" type="video/mp4" />
            <source src="/video/headlights.webm" type="video/webm" />
          </video>
        )}
        <div aria-hidden="true" data-testid="hero-glow" data-state={state} className="hero-glow" />
      </div>
    </div>
  );
}
```
- [ ] **Step 2: `src/components/Hero.tsx`** (layout per `docs/design.md`; this is the baseline: full-screen video on mobile, video panel right of the headline on desktop, headlight glow behind)
```tsx
import type { Dictionary } from "@/lib/i18n";
import { contactLinks } from "@/lib/contact";
import { HeroVideo } from "./HeroVideo";

/*
 Mobile portrait (< 1024): the video fills the screen width (rows 1–3); the headline and buttons sit on its
 black lower third (rows 2–3); the lead paragraph follows below (row 4).
 Mobile landscape (phones turned sideways, small tablets): the video is too short to hold the text, so it takes
 row 1 only and the text stacks below it.
 overflow-clip (both axes) keeps the glow layer, which is larger than the video, from adding scroll height
 or covering the next section.
 Desktop: text in the left 7/12, the video panel in the right 5/12, vertically centred.
*/
export function Hero({ t }: { t: Dictionary }) {
  const links = contactLinks();
  return (
    <section aria-labelledby="hero-title" className="relative overflow-clip">
      <div className="hero-grid mx-auto grid max-w-[1200px] grid-rows-[1fr_auto_auto_auto] lg:min-h-svh lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:grid-rows-[1fr_auto_auto_auto_1fr] lg:gap-x-6 lg:px-10 lg:pt-20">
        <h1
          id="hero-title"
          className="text-metal relative z-10 col-start-1 row-start-2 max-w-[15ch] px-5 font-heading text-[2.125rem] font-semibold leading-[1.08] tracking-[0.06em] text-balance md:px-8 md:text-5xl lg:row-start-2 lg:px-0 lg:text-[3.75rem]"
        >
          {t.hero.title}
        </h1>

        <p className="col-start-1 row-start-4 max-w-[58ch] px-5 pb-4 pt-8 text-lg leading-[1.55] text-silver md:px-8 lg:row-start-3 lg:px-0 lg:pb-0 lg:pt-6 lg:text-[1.3125rem]">
          {t.hero.lead}
        </p>

        <div className="relative z-10 col-start-1 row-start-3 flex flex-wrap gap-3 px-5 pb-10 pt-6 md:px-8 lg:row-start-4 lg:px-0 lg:pb-0 lg:pt-10">
          <a href={links.tel} className="btn btn-primary glow">
            {t.actions.call}
          </a>
          <a href="#cerere" className="btn btn-secondary glow">
            {t.actions.quote}
          </a>
        </div>

        {/* The page and the video's edges are both pure black, so the video is fitted (never cropped):
            full width on phones, limited by the screen height on tablets. self-start: it keeps its own
            9:16 height instead of stretching over the text rows (which would enlarge it and move the logo down). */}
        <div className="col-start-1 row-span-3 row-start-1 max-lg:landscape:row-span-1 mx-auto aspect-[9/16] w-[min(100%,calc(100svh*0.5625))] lg:col-start-2 lg:row-span-5 lg:mx-0 lg:h-[min(640px,calc(100svh-10rem))] lg:w-auto self-start lg:self-center lg:justify-self-end">
          <HeroVideo label={t.hero.videoLabel} />
        </div>
      </div>
    </section>
  );
}
```
- [ ] **Step 3:** Add `<Hero t={t} />` as the first child of `<main>`.
- [ ] **Step 4: Verify** — `npm run build && npx serve@14 out -l 4173`, open `/ro/`: poster appears instantly, video plays once, ends lit. In Chrome DevTools → Rendering → "Emulate prefers-reduced-motion: reduce" → reload: only the poster, no `<video>` in the DOM.
- [ ] **Step 5:** `git add -A && git commit -m "feat: add hero with headlights video"`

### Task 11: Browser tests and screenshots

**Files:** Create: `playwright.config.ts`, `tests/e2e/header.spec.ts`, `tests/e2e/hero.spec.ts`, `tests/e2e/screenshots.spec.ts`. Modify: `package.json`.

- [ ] **Step 1: Install**
```bash
npm i -D @playwright/test @axe-core/playwright serve
npx playwright install chromium
```
(If the browser download is blocked on your network, use an installed Chrome: `CHROME_PATH=/usr/bin/google-chrome npm run test:e2e`.)
`package.json` scripts: `"test:e2e": "playwright test"`, `"serve:out": "serve out -l 4173"`, `"screenshots": "SCREENSHOTS=1 playwright test screenshots"` (screenshots only run on request).
`playwright.config.ts`:
```ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  use: {
    baseURL: "http://localhost:4173",
    // Optional: use an installed Chrome instead of Playwright's own browser (e.g. CHROME_PATH=/usr/bin/google-chrome).
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  webServer: { command: "npm run serve:out", url: "http://localhost:4173/ro/", reuseExistingServer: !process.env.CI },
});
```
- [ ] **Step 2: `tests/e2e/header.spec.ts`**
```ts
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
```
- [ ] **Step 3: `tests/e2e/hero.spec.ts`**
```ts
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
```
- [ ] **Step 4: `tests/e2e/screenshots.spec.ts`**
```ts
import { test } from "@playwright/test";

// Only with `npm run screenshots` (they write files to docs/screenshots and assert nothing).
test.skip(!process.env.SCREENSHOTS, "set SCREENSHOTS=1 to take screenshots");

// realistic screen heights for each width
const sizes = [
  [360, 780],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  // short landscape screens: phone sideways, small tablet / laptop window
  [740, 360],
  [900, 600],
] as const;

for (const locale of ["ro", "ru"]) {
  for (const [width, height] of sizes) {
    test(`screenshot ${locale} @${width}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height });
      await page.goto(`/${locale}/`);
      // lazy images below the fold would be blank in a full-page screenshot: load them all first
      await page.evaluate(async () => {
        const imgs = [...document.querySelectorAll<HTMLImageElement>("img[loading=lazy]")];
        imgs.forEach((img) => (img.loading = "eager"));
        await Promise.all(imgs.map((img) => (img.complete ? null : img.decode().catch(() => null))));
      });
      await page.waitForLoadState("networkidle");
      await page.screenshot({ path: `docs/screenshots/${locale}-${width}.png`, fullPage: true });
    });
  }
}
```
- [ ] **Step 5: Run** — `npm run build && npm run test:e2e && npm run screenshots` — Expected: all pass; PNGs in `docs/screenshots/`.
- [ ] **Step 6:** `git add -A && git commit -m "test: add browser tests and screenshots for header and hero"`

**CHECKPOINT — Phase 3.** Show `docs/screenshots/ro-360.png` and `ro-1440.png`, test output, and run `requesting-code-review`. Wait for "OK".

---

# PHASE 4: Content sections

### Task 12: Car data

**Files:** Create: `content/cars.json`, `src/lib/cars.ts`, `tests/unit/cars.test.ts`.

**Interfaces:** `type Origin = "usa" | "europe" | "korea" | "china"`; `type Car = { id: string; model: string; year: number; origin: Origin; status: "available" | "delivered"; image: string; imageAlt: { ro: string; ru: string } }`; `parseCars(data: unknown): Car[]` (throws `Error` with the car index and field on bad data, so a broken edit fails the build).

- [ ] **Step 1: `content/cars.json`** (image = the logo's car silhouette until real photos exist; no stock photos)
```json
[
  {
    "id": "placeholder-1",
    "model": "[PLACEHOLDER] Marca Model",
    "year": 2022,
    "origin": "usa",
    "status": "delivered",
    "image": "/brand/car.svg",
    "imageAlt": { "ro": "[PLACEHOLDER] Fotografia mașinii", "ru": "[PLACEHOLDER] Фото автомобиля" }
  },
  {
    "id": "placeholder-2",
    "model": "[PLACEHOLDER] Marca Model",
    "year": 2021,
    "origin": "korea",
    "status": "delivered",
    "image": "/brand/car.svg",
    "imageAlt": { "ro": "[PLACEHOLDER] Fotografia mașinii", "ru": "[PLACEHOLDER] Фото автомобиля" }
  },
  {
    "id": "placeholder-3",
    "model": "[PLACEHOLDER] Marca Model",
    "year": 2023,
    "origin": "europe",
    "status": "available",
    "image": "/brand/car.svg",
    "imageAlt": { "ro": "[PLACEHOLDER] Fotografia mașinii", "ru": "[PLACEHOLDER] Фото автомобиля" }
  }
]
```
- [ ] **Step 2: Failing test** `tests/unit/cars.test.ts`
```ts
import { describe, expect, it } from "vitest";
import data from "../../content/cars.json";
import { parseCars } from "@/lib/cars";

const good = {
  id: "a",
  model: "Toyota RAV4",
  year: 2022,
  origin: "usa",
  status: "available",
  image: "/cars/a.webp",
  imageAlt: { ro: "x", ru: "y" },
};

describe("parseCars", () => {
  it("accepts the real content file", () => {
    expect(parseCars(data).length).toBeGreaterThan(0);
  });
  it("accepts a valid car", () => {
    expect(parseCars([good])[0].model).toBe("Toyota RAV4");
  });
  it("rejects an unknown origin", () => {
    expect(() => parseCars([{ ...good, origin: "japan" }])).toThrow(/car 1 \(id "a"\).*origin/);
  });
  it("rejects a missing alt text", () => {
    expect(() => parseCars([{ ...good, imageAlt: { ro: "x" } }])).toThrow(/car 1 \(id "a"\).*imageAlt/);
  });
  it("rejects a non-array", () => {
    expect(() => parseCars({})).toThrow(/array/);
  });
  it("names the position from 1 for the second car", () => {
    expect(() => parseCars([good, { ...good, id: "b", year: 1800 }])).toThrow(/car 2 \(id "b"\).*year/);
  });
  it("rejects an entry that is not an object", () => {
    expect(() => parseCars([null])).toThrow(/car 1 is not an object/);
  });
  it("rejects an empty list", () => {
    expect(() => parseCars([])).toThrow(/at least one car/);
  });
  it("rejects whitespace-only text", () => {
    expect(() => parseCars([{ ...good, model: "   " }])).toThrow(/model/);
  });
  it("rejects an image path that is not absolute", () => {
    expect(() => parseCars([{ ...good, image: "cars/a.webp" }])).toThrow(/image/);
  });
  it("rejects duplicate ids", () => {
    expect(() => parseCars([good, good])).toThrow(/duplicate id/);
  });
});
```
- [ ] **Step 3:** `npm test` — Expected: FAIL.
- [ ] **Step 4: Implement** `src/lib/cars.ts`
```ts
export const ORIGINS = ["usa", "europe", "korea", "china"] as const;
export type Origin = (typeof ORIGINS)[number];

export type Car = {
  id: string;
  model: string;
  year: number;
  origin: Origin;
  status: "available" | "delivered";
  image: string;
  imageAlt: { ro: string; ru: string };
};

const isText = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

/**
 * Validates content/cars.json. Runs at build time, so a mistake fails `npm run build` with a message
 * the owner can act on, e.g. `cars.json: car 2 (id "bmw-x5") has an invalid origin`.
 */
export function parseCars(data: unknown): Car[] {
  if (!Array.isArray(data)) throw new Error("cars.json must be an array: [ { ... }, { ... } ]");
  if (data.length === 0) throw new Error("cars.json must contain at least one car");
  const ids = new Set<string>();
  return data.map((raw, i) => {
    const n = i + 1;
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      throw new Error(`cars.json: car ${n} is not an object`);
    }
    const c = raw as Record<string, unknown>;
    const label = isText(c.id) ? `car ${n} (id "${c.id}")` : `car ${n}`;
    const fail = (field: string): never => {
      throw new Error(`cars.json: ${label} has an invalid ${field}`);
    };
    if (!isText(c.id)) fail("id");
    if (ids.has(c.id as string)) throw new Error(`cars.json: duplicate id "${c.id}"`);
    ids.add(c.id as string);
    if (!isText(c.model)) fail("model");
    if (!Number.isInteger(c.year) || (c.year as number) < 1990 || (c.year as number) > 2100) fail("year");
    if (!ORIGINS.includes(c.origin as Origin)) fail("origin");
    if (c.status !== "available" && c.status !== "delivered") fail("status");
    if (!isText(c.image) || !(c.image as string).startsWith("/")) fail("image");
    const alt = c.imageAlt as Record<string, unknown> | undefined;
    if (!alt || typeof alt !== "object" || !isText(alt.ro) || !isText(alt.ru)) fail("imageAlt");
    return c as unknown as Car;
  });
}
```
- [ ] **Step 5:** `npm test` — Expected: PASS.
- [ ] **Step 6:** `git add content src/lib/cars.ts tests/unit/cars.test.ts && git commit -m "feat: add car data file with validation"`

### Task 13: Sections 3–6

**Files:** Create: `src/components/SplitSection.tsx`, `src/components/ImportCountries.tsx`, `src/components/HowItWorks.tsx`, `src/components/Cars.tsx`, `src/components/WhyUs.tsx`, `tests/e2e/sections.spec.ts`, `tests/e2e/layout.spec.ts`. Modify: `src/app/[locale]/page.tsx`, `tests/e2e/screenshots.spec.ts` (load lazy images first).

Changed during execution (design.md §4/§8): the 5/7 split is one shared component, `SplitSection`; no `→` on links; the car list is `relative` because the absolutely positioned `sr-only` text inside a horizontally scrolling list otherwise escapes it and makes the whole page wider than the phone (caught by `layout.spec.ts`).

Section ids used by the nav: `import`, `how`, `cars`, (why has no nav link: `why`), `faq`, `contact`; the form is `cerere`. Every section ends with one clear action (per brief). Exact styling follows `docs/design.md`; the markup below is the required structure.

- [ ] **Step 0: `SplitSection.tsx`**
```tsx
import type { ReactNode } from "react";

/**
 * The page's section layout (docs/design.md §4).
 * DOM order = reading and Tab order on every screen: heading (+ intro) → content → action.
 * Mobile: one column in that order, so every section ends in its action.
 * Desktop: heading block in the left 5/12 (sticky while the content scrolls, if `sticky`),
 * content in the right 7/12, action at the bottom of the left column, level with the end of the content.
 */
export function SplitSection({
  id,
  title,
  intro,
  action,
  sticky = false,
  children,
}: {
  id: string;
  title: string;
  intro?: ReactNode;
  action?: ReactNode;
  sticky?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mx-auto grid max-w-[1200px] gap-y-8 px-5 py-16 md:px-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr_auto] lg:gap-x-6 lg:gap-y-0 lg:py-20 xl:px-10"
    >
      <div className={`lg:col-span-5 lg:row-span-2 lg:row-start-1 lg:self-start ${sticky ? "lg:sticky lg:top-28" : ""}`}>
        <h2
          id={`${id}-title`}
          className="max-w-[18ch] text-balance font-heading text-[1.75rem] font-semibold leading-[1.15] tracking-[0.01em] text-silver-light lg:text-[2.625rem]"
        >
          {title}
        </h2>
        {intro && <div className="mt-4 max-w-[40ch] text-silver lg:mt-6">{intro}</div>}
      </div>
      <div className="lg:col-span-7 lg:col-start-6 lg:row-span-3 lg:row-start-1">{children}</div>
      {action && <div className="lg:col-span-5 lg:col-start-1 lg:row-start-3 lg:self-end lg:pt-8">{action}</div>}
    </section>
  );
}
```
- [ ] **Step 1: `ImportCountries.tsx`**
```tsx
import type { Dictionary } from "@/lib/i18n";
import { SplitSection } from "./SplitSection";

/** A route list, not cards: each country name runs into a hairline, with one line under it. */
export function ImportCountries({ t }: { t: Dictionary }) {
  return (
    <SplitSection
      id="import"
      title={t.import.title}
      action={
        <a href="#cerere" className="btn btn-secondary glow">
          {t.actions.quote}
        </a>
      }
    >
      <ul role="list">
        {t.import.countries.map((c) => (
          <li key={c.id} className="py-6 first:pt-0 lg:py-8">
            <div className="flex items-center gap-6">
              <h3 className="font-heading text-[1.1875rem] font-semibold leading-[1.3] lg:text-[1.375rem]">{c.name}</h3>
              <span aria-hidden="true" className="h-px flex-1 bg-steel" />
            </div>
            <p className="mt-2 max-w-[60ch] text-silver lg:text-lg lg:leading-[1.6]">{c.text}</p>
          </li>
        ))}
      </ul>
    </SplitSection>
  );
}
```
- [ ] **Step 2: `HowItWorks.tsx`** (a real sequence → `<ol>`)
```tsx
import type { Dictionary } from "@/lib/i18n";
import { SplitSection } from "./SplitSection";

/** The page's only numbered element: a real sequence, drawn as stops on a vertical line. */
export function HowItWorks({ t }: { t: Dictionary }) {
  return (
    <SplitSection
      id="how"
      title={t.how.title}
      sticky
      action={
        <a href="#cerere" className="btn btn-secondary glow">
          {t.actions.quote}
        </a>
      }
    >
      <ol role="list">
        {t.how.steps.map((s, i) => (
          <li
            key={s.title}
            className="relative pb-10 pl-14 last:pb-0 before:absolute before:bottom-2 before:left-[17.5px] before:top-11 before:w-px before:bg-steel last:before:hidden"
          >
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full border border-headlight font-heading text-sm font-semibold tabular-nums text-headlight"
            >
              {i + 1}
            </span>
            <h3 className="pt-1 font-heading text-[1.1875rem] font-semibold leading-[1.3] lg:text-[1.375rem]">
              <span className="sr-only">{i + 1}. </span>
              {s.title}
            </h3>
            <p className="mt-2 max-w-[60ch] text-silver lg:text-lg lg:leading-[1.6]">{s.text}</p>
            <p className="mt-1 text-sm leading-normal text-silver lg:text-[0.9375rem]">{s.time}</p>
          </li>
        ))}
      </ol>
    </SplitSection>
  );
}
```
- [ ] **Step 3: `Cars.tsx`**
```tsx
import { existsSync } from "node:fs";
import path from "node:path";
import data from "../../content/cars.json";
import { parseCars } from "@/lib/cars";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";

// Validated at build time: a broken edit to content/cars.json fails `npm run build` with the car and field.
const cars = parseCars(data);
for (const car of cars) {
  // The owner's most likely mistake: a photo path that does not exist in public/.
  if (!existsSync(path.join(process.cwd(), "public", car.image))) {
    throw new Error(`cars.json: car "${car.id}" points to ${car.image}, but public${car.image} does not exist`);
  }
}

/** The only cards on the page, because cars are objects. Horizontal scroll on mobile, 3 columns on desktop. */
export function Cars({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <section id="cars" aria-labelledby="cars-title" className="mx-auto max-w-[1200px] py-16 lg:px-8 lg:py-20 xl:px-10">
      <h2
        id="cars-title"
        className="max-w-[18ch] text-balance px-5 font-heading text-[1.75rem] font-semibold leading-[1.15] tracking-[0.01em] text-silver-light md:px-8 lg:px-0 lg:text-[2.625rem]"
      >
        {t.cars.title}
      </h2>
      <ul role="list" className="relative mt-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 md:scroll-px-8 md:px-8 lg:mt-12 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0">
        {cars.map((car) => (
          <li key={car.id} className="w-[min(80vw,320px)] shrink-0 snap-start lg:w-auto">
            <article className="glow-card relative flex h-full flex-col rounded-xl bg-graphite p-4 lg:p-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={car.image}
                alt={car.imageAlt[locale]}
                width={640}
                height={400}
                loading="lazy"
                className="aspect-[16/10] w-full object-contain p-6"
              />
              <p className="mt-4 text-sm leading-normal text-headlight">{t.cars.status[car.status]}</p>
              <h3 className="mt-1 font-heading text-[1.1875rem] font-semibold leading-[1.3] lg:text-[1.375rem]">{car.model}</h3>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 text-sm leading-normal">
                <div>
                  <dt className="text-silver">{t.cars.year}</dt>
                  <dd className="mt-0.5 text-white">{car.year}</dd>
                </div>
                <div>
                  <dt className="text-silver">{t.cars.origin}</dt>
                  <dd className="mt-0.5 text-white">{t.countryNames[car.origin]}</dd>
                </div>
              </dl>
              <p className="mt-4 font-semibold">{t.cars.priceOnRequest}</p>
              <p className="mt-auto pt-3 text-sm leading-normal">
                {/* Stretched link: its ::after covers the whole card, so the card is the target and its edge lights up. */}
                <a
                  href="#cerere"
                  className="text-headlight underline underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-xl"
                >
                  {t.cars.askAbout}
                  <span className="sr-only">: {car.model}</span>
                </a>
              </p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
```
- [ ] **Step 4: `WhyUs.tsx`**
```tsx
import type { Dictionary } from "@/lib/i18n";
import { contactLinks } from "@/lib/contact";
import { SplitSection } from "./SplitSection";

/** Four short, concrete points as plain text: no icons, no boxes. */
export function WhyUs({ t }: { t: Dictionary }) {
  return (
    <SplitSection
      id="why"
      title={t.why.title}
      action={
        <a href={contactLinks().tel} className="btn btn-primary glow">
          {t.actions.call}
        </a>
      }
    >
      <ul role="list" className="grid gap-x-12 gap-y-12 md:grid-cols-2">
        {t.why.points.map((p) => (
          <li key={p.title}>
            <h3 className="font-heading text-[1.1875rem] font-semibold leading-[1.3] lg:text-[1.375rem]">{p.title}</h3>
            <p className="mt-2 max-w-[45ch] text-silver lg:text-lg lg:leading-[1.6]">{p.text}</p>
          </li>
        ))}
      </ul>
    </SplitSection>
  );
}
```
- [ ] **Step 5:** Add to `page.tsx` inside `<main>`, after `<Hero>`: `<ImportCountries t={t} />`, `<HowItWorks t={t} />`, `<Cars t={t} locale={locale} />`, `<WhyUs t={t} />`.
- [ ] **Step 6: Tests** — `tests/e2e/sections.spec.ts`:
```ts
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
```
`tests/e2e/layout.spec.ts`:
```ts
import { expect, test } from "@playwright/test";

// A page wider than the screen scrolls sideways on phones. Absolutely positioned children of a
// scrolling strip (e.g. sr-only text) can escape it, so check the document, not just sections.
for (const [width, height] of [
  [360, 780],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [740, 360],
]) {
  test(`no horizontal overflow at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const locale of ["ro", "ru"]) {
      await page.goto(`/${locale}/`);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, `/${locale}/ is wider than the screen`).toBeLessThanOrEqual(width);
    }
  });
}
```
Verify: `npm run lint && npm test && npm run build && npm run test:e2e && npm run screenshots` — Expected: all pass; new screenshots.
- [ ] **Step 7:** `git add -A && git commit -m "feat: add import, steps, cars and why-us sections"`

**CHECKPOINT — Phase 4.** Show screenshots at 360/768/1024/1440, run `requesting-code-review`. Wait for "OK".

---

# PHASE 5: Form, FAQ, contact, footer

### Task 14: Request validation

**Files:** Create: `src/lib/validate-request.ts`, `tests/unit/validate-request.test.ts`.

**Interfaces:**
```ts
type RequestInput = { name: string; phone: string; car: string; budget: string; country: string; message: string; website: string };
type ErrorCode = "required" | "tooShort" | "tooLong" | "invalidPhone" | "invalidCountry";
type RequestErrors = Partial<Record<keyof RequestInput, ErrorCode>>;
normalizePhone(raw: string): string            // "+373 68-519-822" -> "+37368519822"
validateRequest(input: RequestInput): { ok: true; data: RequestInput } | { ok: false; errors: RequestErrors; spam?: true }
```
Rules: name 2–60; phone after normalizing must match `^\+?\d{8,15}$`; car 2–80; budget 1–40; country `""|usa|europe|korea|china|any`; message ≤ 1000; `website` is a hidden honeypot and must be empty (otherwise `spam: true`). All strings are trimmed.

- [ ] **Step 1: Failing test**
```ts
import { describe, expect, it } from "vitest";
import { normalizePhone, validateRequest, type RequestInput } from "@/lib/validate-request";

const valid: RequestInput = {
  name: "Ion Popescu",
  phone: "+373 68 519 822",
  car: "Toyota RAV4 2021",
  budget: "20 000 €",
  country: "usa",
  message: "",
  website: "",
};

describe("normalizePhone", () => {
  it("removes spaces, dashes and brackets", () => {
    expect(normalizePhone(" +373 (68) 519-822 ")).toBe("+37368519822");
  });
});

describe("validateRequest", () => {
  it("accepts a valid request and trims values", () => {
    const r = validateRequest({ ...valid, name: "  Ion  " });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.name).toBe("Ion");
  });
  it("accepts a local number starting with 0", () => {
    expect(validateRequest({ ...valid, phone: "068519822" }).ok).toBe(true);
  });
  it("requires name, phone, car and budget", () => {
    const r = validateRequest({ ...valid, name: "", phone: "", car: " ", budget: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toEqual({ name: "required", phone: "required", car: "required", budget: "required" });
  });
  it("rejects a too short name", () => {
    const r = validateRequest({ ...valid, name: "I" });
    expect(!r.ok && r.errors.name).toBe("tooShort");
  });
  it("rejects letters in the phone", () => {
    const r = validateRequest({ ...valid, phone: "068 ABC 822" });
    expect(!r.ok && r.errors.phone).toBe("invalidPhone");
  });
  it("rejects a too short phone", () => {
    const r = validateRequest({ ...valid, phone: "12345" });
    expect(!r.ok && r.errors.phone).toBe("invalidPhone");
  });
  it("allows an empty country but rejects an unknown one", () => {
    expect(validateRequest({ ...valid, country: "" }).ok).toBe(true);
    const r = validateRequest({ ...valid, country: "japan" });
    expect(!r.ok && r.errors.country).toBe("invalidCountry");
  });
  it("rejects a message over 1000 characters", () => {
    const r = validateRequest({ ...valid, message: "a".repeat(1001) });
    expect(!r.ok && r.errors.message).toBe("tooLong");
  });
  it("flags spam when the honeypot is filled", () => {
    const r = validateRequest({ ...valid, website: "http://spam" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.spam).toBe(true);
  });
});
```
- [ ] **Step 2:** `npm test` — Expected: FAIL.
- [ ] **Step 3: Implement** `src/lib/validate-request.ts`
```ts
export type RequestInput = {
  name: string;
  phone: string;
  car: string;
  budget: string;
  country: string;
  message: string;
  website: string;
};

export type ErrorCode = "required" | "tooShort" | "tooLong" | "invalidPhone" | "invalidCountry";
export type RequestErrors = Partial<Record<keyof RequestInput, ErrorCode>>;
export type ValidationResult =
  | { ok: true; data: RequestInput }
  | { ok: false; errors: RequestErrors; spam?: true };

export const COUNTRY_VALUES = ["", "usa", "europe", "korea", "china", "any"] as const;

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s\-().]/g, "");
}

function lengthCheck(value: string, min: number, max: number, required: boolean): ErrorCode | undefined {
  if (value.length === 0) return required ? "required" : undefined;
  if (value.length < min) return "tooShort";
  if (value.length > max) return "tooLong";
  return undefined;
}

export function validateRequest(input: RequestInput): ValidationResult {
  const d: RequestInput = {
    name: (input.name ?? "").trim(),
    phone: normalizePhone((input.phone ?? "").trim()),
    car: (input.car ?? "").trim(),
    budget: (input.budget ?? "").trim(),
    country: (input.country ?? "").trim(),
    message: (input.message ?? "").trim(),
    website: (input.website ?? "").trim(),
  };

  if (d.website !== "") return { ok: false, errors: {}, spam: true };

  const errors: RequestErrors = {};
  const set = (k: keyof RequestInput, e: ErrorCode | undefined) => {
    if (e) errors[k] = e;
  };

  set("name", lengthCheck(d.name, 2, 60, true));
  if (d.phone === "") errors.phone = "required";
  else if (!/^\+?\d{8,15}$/.test(d.phone)) errors.phone = "invalidPhone";
  set("car", lengthCheck(d.car, 2, 80, true));
  set("budget", lengthCheck(d.budget, 1, 40, true));
  if (!(COUNTRY_VALUES as readonly string[]).includes(d.country)) errors.country = "invalidCountry";
  set("message", lengthCheck(d.message, 0, 1000, false));

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: d };
}
```
- [ ] **Step 4:** `npm test` — Expected: PASS.
- [ ] **Step 5:** `git add src/lib/validate-request.ts tests/unit/validate-request.test.ts && git commit -m "feat: add request form validation"`

### Task 15: Telegram message + Pages Function

**Files:** Create: `src/lib/telegram.ts`, `tests/unit/telegram.test.ts`, `functions/api/request.ts`, `functions/tsconfig.json`. Modify: `package.json`.

**Interfaces:** `escapeHtml(s: string): string`; `formatTelegramMessage(d: RequestInput, locale: string): string` (Telegram `parse_mode: "HTML"`). Endpoint `POST /api/request` with JSON `RequestInput & { locale: "ro" | "ru" }` → `200 {ok:true}` | `400 {ok:false, errors}` | `502 {ok:false}` (Telegram failed). Spam → `200 {ok:true}` (silently dropped).

- [ ] **Step 1: Failing test** `tests/unit/telegram.test.ts`
```ts
import { describe, expect, it } from "vitest";
import { escapeHtml, formatTelegramMessage } from "@/lib/telegram";

describe("escapeHtml", () => {
  it("escapes <, > and &", () => {
    expect(escapeHtml("<b>A & B</b>")).toBe("&lt;b&gt;A &amp; B&lt;/b&gt;");
  });
});

describe("formatTelegramMessage", () => {
  const msg = formatTelegramMessage(
    { name: "Ion <script>", phone: "+37368519822", car: "BMW X5", budget: "30 000 €", country: "europe", message: "", website: "" },
    "ru",
  );
  it("contains the escaped name", () => expect(msg).toContain("Ion &lt;script&gt;"));
  it("contains a clickable phone", () => expect(msg).toContain("+37368519822"));
  it("names the page language", () => expect(msg).toContain("RU"));
  it("translates the country code", () => expect(msg).toContain("Europa"));
  it("omits empty optional fields", () => expect(msg).not.toContain("Mesaj"));
});
```
- [ ] **Step 2:** `npm test` — Expected: FAIL.
- [ ] **Step 3: Implement** `src/lib/telegram.ts`
```ts
import type { RequestInput } from "./validate-request";

const COUNTRY_RO: Record<string, string> = {
  usa: "SUA",
  europe: "Europa",
  korea: "Coreea de Sud",
  china: "China",
  any: "Oricare",
};

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function formatTelegramMessage(d: RequestInput, locale: string): string {
  const lines = [
    `<b>Cerere nouă de pe site</b> (${locale.toUpperCase()})`,
    `<b>Nume:</b> ${escapeHtml(d.name)}`,
    `<b>Telefon:</b> ${escapeHtml(d.phone)}`,
    `<b>Mașina:</b> ${escapeHtml(d.car)}`,
    `<b>Buget:</b> ${escapeHtml(d.budget)}`,
  ];
  if (d.country) lines.push(`<b>Țara:</b> ${escapeHtml(COUNTRY_RO[d.country] ?? d.country)}`);
  if (d.message) lines.push(`<b>Mesaj:</b> ${escapeHtml(d.message)}`);
  return lines.join("\n");
}
```
- [ ] **Step 4:** `npm test` — Expected: PASS.
- [ ] **Step 5: Install wrangler + types**
```bash
npm i -D wrangler @cloudflare/workers-types
```
`package.json` scripts: `"preview": "wrangler pages dev out"`.
`functions/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "Bundler",
    "lib": ["ES2022"],
    "types": ["@cloudflare/workers-types"],
    "strict": true,
    "resolveJsonModule": true,
    "noEmit": true
  },
  "include": ["./**/*.ts"]
}
```
Also add `"functions"` to the `exclude` array of the root `tsconfig.json` so Next does not type-check it with DOM types.
- [ ] **Step 6: `functions/api/request.ts`**
```ts
// Cloudflare Pages Function: POST /api/request
// Validates the request form (same rules as the browser) and forwards it to Vitalie's Telegram via a bot.
import { formatTelegramMessage } from "../../src/lib/telegram";
import { validateRequest, type RequestInput } from "../../src/lib/validate-request";

interface Env {
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_CHAT_ID: string;
  /** Only for local tests against a fake Telegram. Leave unset in production. */
  TELEGRAM_API_BASE?: string;
}

// The part of Cloudflare's EventContext this handler uses. Typed locally (instead of the global
// PagesFunction type) so the file also type-checks in the app's TypeScript setup, where tests import it.
type Context = { request: Request; env: Env };

const MAX_BODY_BYTES = 8_000; // the form is small; refuse anything bigger
const TELEGRAM_TIMEOUT_MS = 8_000;

/** "null" (sandboxed frames) or anything unparsable counts as a foreign origin. */
function sameHost(origin: string, url: string): boolean {
  try {
    return new URL(origin).host === new URL(url).host;
  } catch {
    return false;
  }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    console.error("request form: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set");
    return json({ ok: false }, 500);
  }

  // Only our own page may post. A plain HTML form on another site cannot send application/json
  // without a CORS preflight (which this endpoint never answers), and a browser always sends Origin
  // on cross-site POSTs. Requests without Origin (curl, server-to-server) pass; the honeypot and a
  // Cloudflare rate-limiting rule cover those.
  if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) {
    return json({ ok: false, errors: {} }, 415);
  }
  const origin = request.headers.get("origin");
  if (origin && !sameHost(origin, request.url)) return json({ ok: false, errors: {} }, 403);

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return json({ ok: false, errors: {} }, 413);
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return json({ ok: false, errors: {} }, 413);

  let body: Partial<Record<keyof RequestInput | "locale", unknown>>;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, errors: {} }, 400);
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return json({ ok: false, errors: {} }, 400);
  }

  const result = validateRequest({
    name: String(body.name ?? ""),
    phone: String(body.phone ?? ""),
    car: String(body.car ?? ""),
    budget: String(body.budget ?? ""),
    country: String(body.country ?? ""),
    message: String(body.message ?? ""),
    website: String(body.website ?? ""),
  });

  if (!result.ok) {
    // Honeypot filled: pretend success so bots learn nothing.
    if (result.spam) return json({ ok: true });
    return json({ ok: false, errors: result.errors }, 400);
  }

  const locale = body.locale === "ru" ? "ru" : "ro";
  const base = env.TELEGRAM_API_BASE ?? "https://api.telegram.org";
  let res: Response;
  try {
    res = await fetch(`${base}/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text: formatTelegramMessage(result.data, locale),
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      // A hanging Telegram must not leave the visitor's button on "Se trimite…" forever.
      signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
    });
  } catch (err) {
    console.error("request form: Telegram not reachable", String(err));
    return json({ ok: false }, 502);
  }

  if (!res.ok) {
    console.error("request form: Telegram answered", res.status, await res.text());
    return json({ ok: false }, 502);
  }
  return json({ ok: true });
}
```
- [ ] **Step 6b: Unit-test the function** (changed during execution: the handler is typed with a local `Context` type instead of the global `PagesFunction`, so tests can import it under the app's TypeScript config; `TELEGRAM_API_BASE` lets local tests use a fake Telegram). `tests/unit/request-function.test.ts`:
```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequestPost } from "../../functions/api/request";

const env = { TELEGRAM_BOT_TOKEN: "123:abc", TELEGRAM_CHAT_ID: "42" };
const valid = { name: "Ion", phone: "068519822", car: "Toyota RAV4", budget: "20 000 €", locale: "ru" };

function call(body: unknown, e: Partial<typeof env> = env, headers: Record<string, string> = {}) {
  const request = new Request("https://autovit.pages.dev/api/request", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  return onRequestPost({ request, env: e as typeof env });
}

afterEach(() => vi.unstubAllGlobals());

describe("POST /api/request", () => {
  it("sends a valid request to the Telegram bot and answers ok", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const res = await call(valid);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.telegram.org/bot123:abc/sendMessage");
    const sent = JSON.parse(init.body);
    expect(sent.chat_id).toBe("42");
    expect(sent.parse_mode).toBe("HTML");
    expect(sent.text).toContain("Toyota RAV4");
    expect(sent.text).toContain("(RU)");
  });

  it("answers 400 with field errors and does not call Telegram", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await call({ ...valid, phone: "abc", name: "" });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, errors: { name: "required", phone: "invalidPhone" } });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("silently drops spam (honeypot filled)", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await call({ ...valid, website: "http://spam.example" });
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers 400 to a body that is not JSON", async () => {
    vi.stubGlobal("fetch", vi.fn());
    expect((await call("not json")).status).toBe(400);
  });

  it("answers 413 to an oversized body", async () => {
    vi.stubGlobal("fetch", vi.fn());
    expect((await call({ ...valid, message: "a".repeat(9000) })).status).toBe(413);
  });

  it("answers 502 when Telegram refuses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Unauthorized", { status: 401 })));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await call(valid)).status).toBe(502);
  });

  it("answers 500 when the secrets are missing", async () => {
    vi.stubGlobal("fetch", vi.fn());
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await call(valid, {})).status).toBe(500);
  });

  it("escapes HTML the visitor typed", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await call({ ...valid, name: "<b>Ion</b>" });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).text).toContain("&lt;b&gt;Ion&lt;/b&gt;");
  });

  it("refuses a body that is not JSON by content type (415), so other sites' plain forms can't post", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await call(valid, env, { "content-type": "text/plain" });
    expect(res.status).toBe(415);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses requests from another website (403)", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await call(valid, env, { origin: "https://evil.example" });
    expect(res.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("treats Origin: null as foreign (403), not a crash", async () => {
    vi.stubGlobal("fetch", vi.fn());
    expect((await call(valid, env, { origin: "null" })).status).toBe(403);
  });

  it("accepts requests from its own site", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));
    expect((await call(valid, env, { origin: "https://autovit.pages.dev" })).status).toBe(200);
  });

  it("answers 400 (not a crash) to a JSON body that is not an object", async () => {
    vi.stubGlobal("fetch", vi.fn());
    expect((await call("null")).status).toBe(400);
    expect((await call("[1,2]")).status).toBe(400);
  });

  it("answers 502 (not a crash) when Telegram can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Network connection lost")));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await call(valid);
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false });
  });

  it("gives up on Telegram after a timeout", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await call(valid);
    expect(fetchMock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
  });

  it("measures the size limit in bytes", async () => {
    vi.stubGlobal("fetch", vi.fn());
    // 3000 Cyrillic letters = 3000 characters but 6000 bytes, plus the rest of the JSON
    expect((await call({ ...valid, message: "я".repeat(4500) })).status).toBe(413);
  });
});
```
Add `"typecheck": "tsc --noEmit && tsc -p functions/tsconfig.json"` to `package.json`. Fake Telegram for manual checks: `scripts/mock-telegram.mjs`:
```js
// A fake Telegram Bot API for testing the request form locally, without sending real messages.
// 1. node scripts/mock-telegram.mjs            (listens on http://localhost:9999)
// 2. in .dev.vars:  TELEGRAM_API_BASE=http://localhost:9999  (plus any TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID)
// 3. npm run build && npm run preview, then submit the form: the message is printed here.
import { createServer } from "node:http";

createServer((req, res) => {
  let body = "";
  req.on("data", (chunk) => (body += chunk));
  req.on("end", () => {
    console.log(`${req.method} ${req.url}`);
    try {
      const { chat_id, text } = JSON.parse(body);
      console.log(`→ chat ${chat_id}:\n${text}\n`);
    } catch {
      console.log(body);
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end('{"ok":true,"result":{}}');
  });
}).listen(9999, () => console.log("fake Telegram on http://localhost:9999"));
```
- [ ] **Step 7: Create the bot (owner does this, ~5 min)**
  1. In Telegram, open `@BotFather` → `/newbot` → name "Auto VIT Cereri", username e.g. `autovit_cereri_bot`. Copy the token.
  2. Vitalie opens the bot and presses **Start**.
  3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates` in a browser; copy `message.chat.id`.
  4. Create `.dev.vars` (git-ignored) with `TELEGRAM_BOT_TOKEN=...` and `TELEGRAM_CHAT_ID=...`.
- [ ] **Step 8: Verify** — `npm run build && npm run preview`, then in another terminal:
```bash
curl -s -X POST http://localhost:8788/api/request -H 'content-type: application/json' \
  --data '{"name":"Test","phone":"068519822","car":"Test car","budget":"1","locale":"ro"}'
curl -s -X POST http://localhost:8788/api/request -H 'content-type: application/json' --data '{"name":""}'
```
Expected: first → `{"ok":true}` and a message arrives in Telegram; second → `400` with `errors`.
- [ ] **Step 9:** `git add -A && git commit -m "feat: send form requests to Telegram via Pages Function"`

### Task 16: Request form component

**Files:** Create: `src/components/RequestForm.tsx`, `tests/e2e/form.spec.ts`. Modify: `src/app/[locale]/page.tsx` (after `<WhyUs>`).

**Before writing this task's code (Phase 4 review):** build the section with `SplitSection` (`id="cerere"`, `intro` = `form.lead` + the "Preferi să vorbești?" phone/messenger block from design.md §8, content = the form on a graphite panel) and the §3 type scale; the code below shows the form logic, its outer `<section>`/heading markup is replaced by `SplitSection`. Same for Task 17: `Faq` and `Contact` use `SplitSection`, FAQ gets a "Cere o ofertă" action (§7).

**Interfaces:** `RequestForm({ t: Dictionary; locale: Locale })` (client). Uses `validateRequest` on submit (same rules as the server), shows errors under each field with `aria-invalid` + `aria-describedby`, moves focus to the first invalid field, shows a status message in an `aria-live="polite"` region.

- [ ] **Step 1: Failing e2e test** `tests/e2e/form.spec.ts`
```ts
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

test("keyboard focus stays on the button while sending and after the answer", async ({ page }) => {
  let release: () => void = () => {};
  const answered = new Promise<void>((r) => (release = r));
  await page.route("**/api/request", async (route) => {
    await answered;
    await route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
  });
  await page.goto("/ro/#cerere");
  await fillValid(page);
  const button = page.getByRole("button", { name: "Trimite cererea" });
  await button.focus();
  await page.keyboard.press("Enter");
  const sending = page.getByRole("button", { name: "Se trimite…" });
  await expect(sending).toBeFocused();
  await expect(sending).toHaveAttribute("aria-disabled", "true");
  release();
  await expect(page.getByRole("status")).toHaveText(/Cererea a fost trimisă/);
  await expect(page.getByRole("button", { name: "Trimite cererea" })).toBeFocused();
});

test("a second click while sending does not send twice", async ({ page }) => {
  let calls = 0;
  let release: () => void = () => {};
  const answered = new Promise<void>((r) => (release = r));
  await page.route("**/api/request", async (route) => {
    calls++;
    await answered;
    await route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
  });
  await page.goto("/ro/#cerere");
  await fillValid(page);
  await page.getByRole("button", { name: "Trimite cererea" }).click();
  // force: Playwright itself refuses to click aria-disabled buttons; a person can still press it
  await page.getByRole("button", { name: "Se trimite…" }).click({ force: true });
  release();
  await expect(page.getByRole("status")).toHaveText(/Cererea a fost trimisă/);
  expect(calls).toBe(1);
});

test("fields cannot be typed past the server's limits", async ({ page }) => {
  await page.goto("/ro/#cerere");
  await expect(page.getByLabel("Nume")).toHaveAttribute("maxlength", "60");
  await expect(page.getByLabel("Marca și modelul dorit")).toHaveAttribute("maxlength", "80");
  await expect(page.getByLabel("Buget")).toHaveAttribute("maxlength", "40");
});

test("the visitor is told how their data is used, next to the button", async ({ page }) => {
  await page.goto("/ro/#cerere");
  const form = page.locator("#cerere form");
  await expect(form.getByText(/Trimițând cererea, ești de acord cu/)).toBeVisible();
  await expect(form.getByRole("link", { name: "Politica de confidențialitate" })).toHaveAttribute("href", "/ro/confidentialitate/");
});

test("the country list starts with a readable empty choice", async ({ page }) => {
  await page.goto("/ro/#cerere");
  await expect(page.getByLabel("Țara de origine (opțional)").locator("option").first()).toHaveText("Alege țara");
});
```
- [ ] **Step 2:** `npm run build && npx playwright test form` — Expected: FAIL (no form).
- [ ] **Step 3: Implement** `src/components/RequestForm.tsx`
```tsx
"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import { validateRequest, type RequestErrors, type RequestInput } from "@/lib/validate-request";

type Status = "idle" | "sending" | "success" | "failure";
type Field = Exclude<keyof RequestInput, "website">;

const FIELD_ORDER: Field[] = ["name", "phone", "car", "budget", "country", "message"];
const COUNTRIES = ["usa", "europe", "korea", "china", "any"] as const;
// Same limits as validateRequest, so nobody can type past them.
const MAX_LENGTH = { name: 60, phone: 30, car: 80, budget: 40 } as const;
// Spam trap field name: deliberately unlike anything browsers or password managers autofill.
const TRAP_NAME = "fax_number_2";

const inputClass =
  "glow mt-2 block w-full rounded-md border border-field-line bg-black px-3 py-3 text-white placeholder:text-silver aria-[invalid=true]:border-signal-red";

/** Gets only the texts it needs: a client component's props are serialized into every page. */
export function RequestForm({
  form,
  actions,
  privacyLabel,
  countryNames,
  locale,
}: {
  form: Dictionary["form"];
  actions: Pick<Dictionary["actions"], "send" | "sending">;
  privacyLabel: string;
  countryNames: Dictionary["countryNames"];
  locale: Locale;
}) {
  const [errors, setErrors] = useState<RequestErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const formRef = useRef<HTMLFormElement>(null);

  function showErrors(next: RequestErrors) {
    setErrors(next);
    const first = FIELD_ORDER.find((k) => next[k]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return; // the button stays enabled (keeps focus), so guard double sends here
    const fd = new FormData(e.currentTarget);
    const input = {
      ...Object.fromEntries(FIELD_ORDER.map((k) => [k, String(fd.get(k) ?? "")])),
      website: String(fd.get(TRAP_NAME) ?? ""),
    } as RequestInput;

    const result = validateRequest(input);
    if (!result.ok && !result.spam) {
      setStatus("idle");
      showErrors(result.errors);
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch("/api/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...input, locale }),
      });
      if (res.status === 400) {
        // The server uses the same rules; if it still disagrees, show its field errors.
        const body = (await res.json().catch(() => ({}))) as { errors?: RequestErrors };
        if (body.errors && Object.keys(body.errors).length) {
          setStatus("idle");
          showErrors(body.errors);
          return;
        }
      }
      setStatus(res.ok ? "success" : "failure");
      if (res.ok) formRef.current?.reset();
    } catch {
      setStatus("failure");
    }
  }

  // Error and hint ids are wired to the field with aria-describedby, so they are read with it.
  const describe = (key: Field, hint?: string) =>
    [hint ? `${key}-hint` : "", errors[key] ? `${key}-error` : ""].filter(Boolean).join(" ") || undefined;

  const error = (key: Field) =>
    errors[key] && (
      <p id={`${key}-error`} className="mt-2 flex gap-2 text-sm leading-normal text-white">
        <span aria-hidden="true" className="text-signal-red">
          ●
        </span>
        {form.errors[errors[key]!]}
      </p>
    );

  const text = (
    key: "name" | "phone" | "car" | "budget",
    opts: { type?: string; autoComplete?: string; hint?: string; inputMode?: "tel" } = {},
  ) => (
    <div>
      <label htmlFor={key} className="block font-medium">
        {form.fields[key]}
      </label>
      <input
        id={key}
        name={key}
        type={opts.type ?? "text"}
        inputMode={opts.inputMode}
        autoComplete={opts.autoComplete}
        maxLength={MAX_LENGTH[key]}
        aria-required="true"
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={describe(key, opts.hint)}
        className={inputClass}
      />
      {/* Hint under the field, so inputs in the two columns line up. */}
      {opts.hint && (
        <p id={`${key}-hint`} className="mt-1.5 text-sm leading-normal text-silver">
          {opts.hint}
        </p>
      )}
      {error(key)}
    </div>
  );

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="relative grid gap-6 rounded-xl bg-graphite p-5 md:grid-cols-2 lg:p-8">
      {text("name", { autoComplete: "name" })}
      {text("phone", { type: "tel", inputMode: "tel", autoComplete: "tel", hint: form.hints.phone })}
      {text("car")}
      {text("budget", { hint: form.hints.budget })}

      <div className="md:col-span-2">
        <label htmlFor="country" className="block font-medium">
          {form.fields.country}
        </label>
        <select
          id="country"
          name="country"
          defaultValue=""
          aria-invalid={errors.country ? true : undefined}
          aria-describedby={describe("country")}
          className={`${inputClass} md:max-w-[calc(50%-0.75rem)]`}
        >
          <option value="">{form.countryEmpty}</option>
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {countryNames[c]}
            </option>
          ))}
        </select>
        {error("country")}
      </div>

      <div className="md:col-span-2">
        <label htmlFor="message" className="block font-medium">
          {form.fields.message}
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          maxLength={1000}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describe("message")}
          className={inputClass}
        />
        {error("message")}
      </div>

      {/* Spam trap: invisible, out of the Tab order and hidden from screen readers. Bots fill it; people never see it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={TRAP_NAME}>Fax</label>
        <input id={TRAP_NAME} name={TRAP_NAME} tabIndex={-1} autoComplete="off" />
      </div>

      <div className="md:col-span-2">
        {/* aria-disabled instead of disabled: a disabled button drops keyboard focus to the page body. */}
        <button
          type="submit"
          aria-disabled={status === "sending" ? true : undefined}
          className="btn btn-primary glow w-full aria-disabled:cursor-wait aria-disabled:opacity-60 md:w-auto"
        >
          {status === "sending" ? actions.sending : actions.send}
        </button>
        <p className="mt-3 text-sm leading-normal text-silver">
          {form.consent}{" "}
          <Link href={`/${locale}/confidentialitate/`} className="glow rounded text-headlight underline underline-offset-4">
            {privacyLabel}
          </Link>
          .
        </p>
        <p role="status" className="mt-4 min-h-6 leading-normal">
          {status === "success" && form.success}
          {status === "failure" && form.failure}
        </p>
      </div>
    </form>
  );
}
```
- [ ] **Step 3b: Section** `src/components/RequestSection.tsx` (server component; the client `RequestForm` gets only the texts it needs). Add `form.altTitle` / `form.altText` to both dictionaries. `ContactButtons` (Task 17 Step 1) is created here already, because the "Preferi să vorbești?" block uses it.
```tsx
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import { CONTACT, contactLinks } from "@/lib/contact";
import { ContactButtons } from "./ContactButtons";
import { RequestForm } from "./RequestForm";
import { SplitSection } from "./SplitSection";

/** The conversion block (design.md §8): the form, and next to it the same request by phone or messenger. */
export function RequestSection({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <SplitSection
      id="cerere"
      title={t.form.title}
      intro={<p className="lg:text-lg lg:leading-[1.6]">{t.form.lead}</p>}
      action={
        <div>
          <h3 className="font-heading text-[1.1875rem] font-semibold leading-[1.3] lg:text-[1.375rem]">{t.form.altTitle}</h3>
          <p className="mt-2 max-w-[40ch] text-silver">{t.form.altText}</p>
          <a
            href={contactLinks().tel}
            className="glow mt-4 inline-block rounded font-heading text-[1.375rem] font-semibold tabular-nums text-white"
          >
            {CONTACT.phoneDisplay}
          </a>
          <div className="mt-4">
            <ContactButtons writeOn={t.contact.writeOn} />
          </div>
        </div>
      }
    >
      <RequestForm
        form={t.form}
        actions={{ send: t.actions.send, sending: t.actions.sending }}
        privacyLabel={t.footer.privacy}
        countryNames={t.countryNames}
        locale={locale}
      />
    </SplitSection>
  );
}
```
- [ ] **Step 4:** Add `<RequestSection t={t} locale={locale} />` after `<WhyUs>`. Run `npm run build && npx playwright test form` — Expected: PASS.
- [ ] **Step 5:** `git add -A && git commit -m "feat: add request form with validation"`

### Task 17: FAQ, Contact, Footer, privacy page

**Files:** Create: `src/components/Faq.tsx`, `src/components/Contact.tsx`, `src/components/ContactButtons.tsx`, `src/components/Footer.tsx`, `src/app/[locale]/confidentialitate/page.tsx`, `tests/e2e/contact.spec.ts`. Modify: `src/app/[locale]/page.tsx`.

**Interfaces:** `ContactButtons({ t: Dictionary; compact?: boolean })` renders call, Viber, WhatsApp, Telegram, TikTok links (used in Contact and Footer).

- [ ] **Step 1: `ContactButtons.tsx`**
```tsx
import type { Dictionary } from "@/lib/i18n";
import { contactLinks, type ContactLinks } from "@/lib/contact";

type Channel = "viber" | "whatsapp" | "telegram" | "tiktok";

const LABELS: Record<Channel, string> = {
  viber: "Viber",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  tiktok: "TikTok",
};

/**
 * Messenger / social buttons. The visible label is the app name; screen readers hear
 * "Scrie-ne pe Viber" (the visible word stays part of the name, for voice control).
 * variant "buttons": outlined buttons. variant "links": plain text links (footer).
 */
export function ContactButtons({
  writeOn,
  channels = ["viber", "whatsapp", "telegram"],
  variant = "buttons",
}: {
  writeOn: Dictionary["contact"]["writeOn"];
  channels?: Channel[];
  variant?: "buttons" | "links";
}) {
  const links: ContactLinks = contactLinks();
  return (
    <ul role="list" className={variant === "buttons" ? "flex flex-wrap gap-3" : "flex flex-wrap gap-x-5 gap-y-2"}>
      {channels.map((c) => (
        <li key={c}>
          <a
            href={links[c]}
            className={
              variant === "buttons"
                ? "btn btn-sm glow border border-steel text-white hover:border-headlight"
                : "glow rounded text-silver transition-colors hover:text-white"
            }
          >
            {c !== "tiktok" && <span className="sr-only">{writeOn} </span>}
            {LABELS[c]}
          </a>
        </li>
      ))}
    </ul>
  );
}
```
- [ ] **Step 2: `Faq.tsx`** (native `<details>`: keyboard and screen-reader support built in, no JS)
```tsx
import type { Dictionary } from "@/lib/i18n";
import { SplitSection } from "./SplitSection";

/** Native <details>: keyboard and screen-reader support built in, no JavaScript. */
export function Faq({ t }: { t: Dictionary }) {
  return (
    <SplitSection
      id="faq"
      title={t.faq.title}
      action={
        <a href="#cerere" className="btn btn-secondary glow">
          {t.actions.quote}
        </a>
      }
    >
      <div className="border-y border-steel">
        {t.faq.items.map((item) => (
          <details key={item.q} className="group border-b border-steel last:border-b-0">
            <summary className="glow flex cursor-pointer list-none items-start gap-4 rounded py-5 font-heading text-[1.1875rem] font-semibold leading-[1.3] lg:text-[1.375rem] [&::-webkit-details-marker]:hidden">
              <span
                aria-hidden="true"
                className="mt-0.5 inline-block text-headlight transition-transform duration-200 ease-out group-open:rotate-45"
              >
                +
              </span>
              <span>{item.q}</span>
            </summary>
            <p className="max-w-[60ch] pb-6 pl-8 text-silver lg:text-lg lg:leading-[1.6]">{item.a}</p>
          </details>
        ))}
      </div>
    </SplitSection>
  );
}
```
- [ ] **Step 3: `Contact.tsx`**
```tsx
import type { Dictionary } from "@/lib/i18n";
import { CONTACT, contactLinks } from "@/lib/contact";
import { ContactButtons } from "./ContactButtons";
import { SplitSection } from "./SplitSection";

/** Plain facts and every channel. The map is a link, not an embed: faster, and no cookies or consent banner. */
export function Contact({ t }: { t: Dictionary }) {
  const l = contactLinks();
  return (
    <SplitSection
      id="contact"
      title={t.contact.title}
      action={
        <a href={l.tel} className="btn btn-primary glow">
          {t.actions.call}
        </a>
      }
    >
      <dl className="grid gap-8 sm:grid-cols-2">
        <div>
          <dt className="text-sm leading-normal text-silver">{t.contact.phone}</dt>
          <dd className="mt-1">
            <a href={l.tel} className="glow rounded font-heading text-[1.375rem] font-semibold tabular-nums">
              {CONTACT.phoneDisplay}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-sm leading-normal text-silver">{t.contact.hours}</dt>
          <dd className="mt-1">
            <ul role="list">
              {t.contact.hoursValue.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-sm leading-normal text-silver">{t.contact.address}</dt>
          <dd className="mt-1">
            <address className="not-italic">{t.contact.addressValue}</address>
            <a href={l.map} className="glow mt-1 inline-block rounded text-headlight underline underline-offset-4">
              {t.contact.map}
            </a>
          </dd>
        </div>
      </dl>
      <div className="mt-10">
        <ContactButtons writeOn={t.contact.writeOn} channels={["viber", "whatsapp", "telegram", "tiktok"]} />
      </div>
    </SplitSection>
  );
}
```
- [ ] **Step 4: `Footer.tsx`**
```tsx
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import { CONTACT, contactLinks } from "@/lib/contact";
import { ContactButtons } from "./ContactButtons";
import { Logo } from "./Logo";

const SECTIONS = ["import", "how", "cars", "faq", "contact"] as const;

export function Footer({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <footer className="mx-auto max-w-[1200px] px-5 pb-10 md:px-8 xl:px-10">
      {/* The page's one thin red line, echoing the line under the wordmark (design.md §2). */}
      <div aria-hidden="true" className="h-px bg-signal-red" />
      <div className="grid gap-10 pt-12 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-4">
          <Logo className="h-14 w-auto" />
        </div>
        <nav aria-label={t.nav.footerLabel} className="md:col-span-4">
          <ul role="list" className="space-y-1">
            {SECTIONS.map((id) => (
              <li key={id}>
                <a href={`/${locale}/#${id}`} className="glow inline-block rounded py-1 text-silver transition-colors hover:text-white">
                  {t.nav[id]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <a href={contactLinks().tel} className="glow inline-block rounded font-heading font-semibold tabular-nums">
            <span className="sr-only">{t.actions.call}: </span>
            {CONTACT.phoneDisplay}
          </a>
          <div className="mt-3">
            <ContactButtons writeOn={t.contact.writeOn} channels={["viber", "whatsapp", "telegram", "tiktok"]} variant="links" />
          </div>
          <p className="mt-3 text-sm leading-normal text-silver">{t.contact.addressValue}</p>
        </div>
      </div>
      <div className="mt-12 flex flex-wrap justify-between gap-4 text-sm leading-normal text-silver">
        <p>{t.footer.rights}</p>
        <Link href={`/${locale}/confidentialitate/`} className="glow rounded transition-colors hover:text-white">
          {t.footer.privacy}
        </Link>
      </div>
    </footer>
  );
}
```
- [ ] **Step 5: Privacy page** `src/app/[locale]/confidentialitate/page.tsx`
```tsx
import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SkipLink } from "@/components/SkipLink";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getDictionary(locale);
  return { title: `${t.privacy.title} — Auto VIT`, robots: { index: false } };
}

export default async function Privacy({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return (
    <>
      <SkipLink label={t.skipLink} />
      <Header locale={locale} nav={t.nav} actions={t.actions} />
      <main id="main" tabIndex={-1} className="mx-auto max-w-[1200px] px-5 pb-20 pt-32 outline-none md:px-8 lg:pt-40 xl:px-10">
        <h1 className="font-heading text-[2.125rem] font-semibold leading-[1.15] text-silver-light lg:text-[2.625rem]">
          {t.privacy.title}
        </h1>
        <p className="mt-6 max-w-[65ch] text-silver lg:text-lg lg:leading-[1.6]">{t.privacy.body}</p>
      </main>
      <Footer t={t} locale={locale} />
    </>
  );
}
```
The header's in-page links already use `/${locale}/#${id}`, so they work from this page too.
- [ ] **Step 6:** In `page.tsx`, add `<Faq t={t} />` and `<Contact t={t} />` after `<RequestForm>`, and `<Footer t={t} locale={locale} />` after `</main>`.
- [ ] **Step 7: Test** `tests/e2e/contact.spec.ts`
```ts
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
  await expect(contact.getByRole("link", { name: "Deschide pe hartă" })).toHaveAttribute(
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
  await expect(page.locator("#faq").getByRole("link", { name: "Cere o ofertă" })).toHaveAttribute("href", "#cerere");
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
```
- [ ] **Step 8: Verify** — `npm run lint && npm test && npm run build && npm run test:e2e` — Expected: all pass.
- [ ] **Step 9:** `git add -A && git commit -m "feat: add FAQ, contact, footer and privacy page"`

**CHECKPOINT — Phase 5.** Show unit + e2e test output (form validation tests), screenshots, one real Telegram message received via `npm run preview`. Run `requesting-code-review`. Wait for "OK".

---

# PHASE 6: Russian version + SEO

### Task 18: Russian translation

**Files:** Modify: `src/messages/ru.json`.

- [ ] **Step 1:** Replace `src/messages/ru.json` with:
```json
{
  "meta": {
    "title": "Auto VIT — пригон авто на заказ из США, Европы, Южной Кореи и Китая",
    "description": "Привезём в Молдову автомобиль, который вы хотите, из США, Европы, Южной Кореи или Китая. Берём на себя покупку, доставку, растаможку и регистрацию."
  },
  "skipLink": "Перейти к содержимому",
  "nav": {
    "label": "Основная навигация",
    "import": "Импорт",
    "how": "Как мы работаем",
    "cars": "Автомобили",
    "faq": "Вопросы",
    "contact": "Контакты",
    "openMenu": "Открыть меню",
    "closeMenu": "Закрыть меню",
    "language": "Язык сайта"
  },
  "actions": {
    "call": "Позвонить",
    "quote": "Запросить предложение",
    "send": "Отправить заявку",
    "sending": "Отправляем…"
  },
  "hero": {
    "title": "Автомобиль, который вы хотите, — из-за границы",
    "lead": "Найдём, купим и привезём автомобиль из США, Европы, Южной Кореи или Китая. Вы получаете ключи в Молдове.",
    "videoLabel": "Логотип Auto VIT с включающимися фарами"
  },
  "import": {
    "title": "Откуда мы привозим",
    "countries": [
      { "id": "usa", "name": "США", "text": "[PLACEHOLDER] Аукционы и дилеры; популярные модели." },
      { "id": "europe", "name": "Европа", "text": "[PLACEHOLDER] Дилеры и аукционы; популярные модели." },
      { "id": "korea", "name": "Южная Корея", "text": "[PLACEHOLDER] Дилеры и аукционы; популярные модели." },
      { "id": "china", "name": "Китай", "text": "[PLACEHOLDER] Дилеры; популярные модели." }
    ]
  },
  "how": {
    "title": "Как мы работаем",
    "steps": [
      { "title": "Заявка и бюджет", "text": "Вы говорите, какой автомобиль хотите и на какую сумму рассчитываете.", "time": "[PLACEHOLDER] срок" },
      { "title": "Поиск и подбор", "text": "Ищем подходящие варианты и показываем их вам до покупки.", "time": "[PLACEHOLDER] срок" },
      { "title": "Покупка или аукцион", "text": "Покупаем выбранный автомобиль у дилера или на аукционе.", "time": "[PLACEHOLDER] срок" },
      { "title": "Доставка", "text": "Организуем доставку до Молдовы.", "time": "[PLACEHOLDER] срок" },
      { "title": "Растаможка", "text": "Оформляем таможенные документы и оплату пошлин.", "time": "[PLACEHOLDER] срок" },
      { "title": "Передача в Молдове", "text": "Вы получаете автомобиль и документы, готовые к регистрации.", "time": "[PLACEHOLDER] срок" }
    ]
  },
  "cars": {
    "title": "Привезённые и доступные автомобили",
    "priceOnRequest": "Цена по запросу",
    "year": "Год",
    "origin": "Откуда",
    "status": { "available": "Доступен сейчас", "delivered": "Привезён для клиента" },
    "askAbout": "Спросить об этом автомобиле"
  },
  "countryNames": { "usa": "США", "europe": "Европа", "korea": "Южная Корея", "china": "Китай", "any": "Любая" },
  "why": {
    "title": "Почему Auto VIT",
    "points": [
      { "title": "[PLACEHOLDER] Прозрачные расходы", "text": "[PLACEHOLDER] Вы видите каждую статью расходов до покупки." },
      { "title": "[PLACEHOLDER] Растаможка и регистрация", "text": "[PLACEHOLDER] Берём на себя документы до получения номеров." },
      { "title": "[PLACEHOLDER] Один контакт", "text": "[PLACEHOLDER] Вы общаетесь напрямую с Виталием — от заявки до передачи." },
      { "title": "[PLACEHOLDER] Четыре рынка", "text": "[PLACEHOLDER] Выбираем рынок, где ваш автомобиль выгоднее." }
    ]
  },
  "form": {
    "title": "Оставить заявку",
    "lead": "Заполните форму, и мы перезвоним вам в рабочее время.",
    "fields": {
      "name": "Имя",
      "phone": "Телефон",
      "car": "Желаемая марка и модель",
      "budget": "Бюджет",
      "country": "Страна (необязательно)",
      "message": "Сообщение (необязательно)"
    },
    "hints": { "phone": "Например: +373 68 519 822", "budget": "Например: 15 000 €" },
    "errors": {
      "required": "Заполните это поле.",
      "tooShort": "Слишком короткий текст.",
      "tooLong": "Слишком длинный текст.",
      "invalidPhone": "Введите правильный номер телефона, например +373 68 519 822.",
      "invalidCountry": "Выберите страну из списка."
    },
    "errorSummary": "Проверьте отмеченные поля.",
    "success": "Заявка отправлена. Мы скоро свяжемся с вами.",
    "failure": "Заявка не отправлена. Попробуйте ещё раз или позвоните по номеру +373 68 519 822."
  },
  "faq": {
    "title": "Частые вопросы",
    "items": [
      { "q": "Сколько стоит пригон автомобиля?", "a": "[PLACEHOLDER]" },
      { "q": "Сколько времени занимает доставка?", "a": "[PLACEHOLDER]" },
      { "q": "Какие документы нужны?", "a": "[PLACEHOLDER]" },
      { "q": "Как происходит оплата?", "a": "[PLACEHOLDER]" },
      { "q": "Есть ли гарантия на автомобиль?", "a": "[PLACEHOLDER]" },
      { "q": "Что будет, если автомобиль приедет повреждённым?", "a": "[PLACEHOLDER]" }
    ]
  },
  "contact": {
    "title": "Контакты",
    "phone": "Телефон",
    "address": "Адрес",
    "addressValue": "ул. Кукорилор 16/1, Кишинёв",
    "hours": "Время работы",
    "hoursValue": ["Пн–Пт 09:00–18:00", "Сб 10:00–14:00", "Вс выходной"],
    "map": "Открыть на карте",
    "writeOn": "Написать в"
  },
  "footer": {
    "rights": "© 2026 Auto VIT",
    "privacy": "Политика конфиденциальности"
  },
  "privacy": {
    "title": "Политика конфиденциальности",
    "body": "[PLACEHOLDER] Текст политики конфиденциальности: какие данные собирает форма (имя, телефон, желаемый автомобиль, бюджет, сообщение), для чего и как долго мы их храним."
  }
}
```
(The owner should check the Russian street name; Moldovan addresses are often written as `ул. Кукорилор` or left in Romanian.)
- [ ] **Step 2:** `npm test` — Expected: PASS (`ru has exactly the same keys as ro`).
- [ ] **Step 3:** Add a RU form-error case to `tests/e2e/form.spec.ts`:
```ts
test("errors are in Russian on /ru/", async ({ page }) => {
  await page.goto("/ru/#cerere");
  await page.getByRole("button", { name: "Отправить заявку" }).click();
  await expect(page.getByText("Заполните это поле.").first()).toBeVisible();
});
```
Run `npm run build && npm run test:e2e` — Expected: PASS. Note: the hero heading's wide letter-spacing must not break Cyrillic words at 360 px — check `docs/screenshots/ru-360.png`.
- [ ] **Step 3b: Russian layout check (found during execution).** The Russian headline needs 4 lines at 360 px and covered the logo in the video. Fix in `globals.css` (`.hero-grid` reserves 63% of the video's height in portrait) and `self-start` on the video box (otherwise it stretches over the text rows and the logo moves down). Test: "the headline never covers the logo in the video" in `tests/e2e/hero.spec.ts` (ro + ru at 360, 390, 768). In the Russian title use a non-breaking hyphen in "из‑за" (U+2011, in Montserrat).
- [ ] **Step 4:** `git add -A && git commit -m "feat: add Russian translation"`

### Task 19: SEO — metadata, hreflang, JSON-LD, favicon, OG image, sitemap

**Files:** Create: `src/lib/seo.ts`, `tests/unit/seo.test.ts`, `scripts/render-brand.mjs`, `src/app/sitemap.ts`, `src/app/robots.ts`, `public/brand/og.png`, `src/app/icon.png`, `src/app/apple-icon.png`, `src/app/favicon.ico`. Modify: `src/app/[locale]/layout.tsx`, `src/app/[locale]/confidentialitate/page.tsx`.

**Interfaces:** `SITE_URL: string` (from `NEXT_PUBLIC_SITE_URL`, default `https://autovit.pages.dev`); `alternates(locale: Locale, path?: string)` → Next `Metadata["alternates"]`; `localBusinessJsonLd(): Record<string, unknown>`.

- [ ] **Step 1: Failing test** `tests/unit/seo.test.ts`
```ts
import { describe, expect, it } from "vitest";
import { alternates, jsonLdScript, localBusinessJsonLd, SITE_URL } from "@/lib/seo";

describe("alternates", () => {
  it("points canonical at the current language and lists both + x-default", () => {
    expect(alternates("ru")).toEqual({
      canonical: `${SITE_URL}/ru/`,
      languages: { ro: `${SITE_URL}/ro/`, ru: `${SITE_URL}/ru/`, "x-default": `${SITE_URL}/ro/` },
    });
  });
  it("supports sub-pages", () => {
    expect(alternates("ro", "confidentialitate/").canonical).toBe(`${SITE_URL}/ro/confidentialitate/`);
  });
});

describe("localBusinessJsonLd", () => {
  const ld = localBusinessJsonLd();
  it("is an AutoDealer with the phone", () => {
    expect(ld["@type"]).toBe("AutoDealer");
    expect(ld.telephone).toBe("+37368519822");
  });
  it("has the Chișinău address", () => {
    expect(ld.address).toMatchObject({ streetAddress: "str. Cucorilor 16/1", addressLocality: "Chișinău", addressCountry: "MD" });
  });
  it("has the opening hours", () => {
    expect(ld.openingHoursSpecification).toEqual([
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "18:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday"], opens: "10:00", closes: "14:00" },
    ]);
  });
  it("links TikTok", () => {
    expect(ld.sameAs).toEqual(["https://www.tiktok.com/@autovit5"]);
  });
});

describe("jsonLdScript", () => {
  it("never lets data close the <script> tag", () => {
    const out = jsonLdScript({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("</script>");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
  });
});
```
- [ ] **Step 2:** `npm test` — Expected: FAIL.
- [ ] **Step 3: Implement** `src/lib/seo.ts`
```ts
import { CONTACT } from "./contact";
import type { Locale } from "./locale";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://autovit.pages.dev").replace(/\/$/, "");

export function alternates(locale: Locale, path = "") {
  const url = (l: Locale) => `${SITE_URL}/${l}/${path}`;
  return {
    canonical: url(locale),
    languages: { ro: url("ro"), ru: url("ru"), "x-default": url("ro") },
  };
}

export function localBusinessJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: "Auto VIT",
    slogan: "IMPORT AUTO",
    url: `${SITE_URL}/ro/`,
    // PNG on black: Google shows logos on white backgrounds, where the white SVG logo would be invisible
    logo: `${SITE_URL}/brand/logo-square.png`,
    image: `${SITE_URL}/brand/og.png`,
    telephone: CONTACT.phoneE164,
    founder: { "@type": "Person", name: "Vitalie Țurcanu" },
    address: {
      "@type": "PostalAddress",
      streetAddress: "str. Cucorilor 16/1",
      addressLocality: "Chișinău",
      addressCountry: "MD",
    },
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "18:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday"], opens: "10:00", closes: "14:00" },
    ],
    areaServed: { "@type": "Country", name: "Moldova" },
    sameAs: [CONTACT.tiktok],
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so no value can end the script tag. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
```
- [ ] **Step 4:** `npm test` — Expected: PASS.
- [ ] **Step 5: Metadata + JSON-LD in `src/app/[locale]/layout.tsx`.** Replace the short `generateMetadata` added in Phase 3 (title + description only) with:
```tsx
import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n";
import { alternates, localBusinessJsonLd, SITE_URL } from "@/lib/seo";
import type { Locale } from "@/lib/locale";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: t.meta.title,
    description: t.meta.description,
    alternates: alternates(locale),
    openGraph: {
      type: "website",
      siteName: "Auto VIT",
      locale: locale === "ro" ? "ro_MD" : "ru_MD",
      url: `${SITE_URL}/${locale}/`,
      title: t.meta.title,
      description: t.meta.description,
      images: [{ url: "/brand/og.png", width: 1200, height: 630, alt: "Auto VIT" }],
    },
    themeColor: "#000000",
  };
}
```
and inside `<body>`, before `{children}`:
```tsx
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd()) }}
/>
```
(If Next warns that `themeColor` belongs in `viewport`, move it to `export const viewport = { themeColor: "#000000" };`.) In `confidentialitate/page.tsx` add `generateMetadata` returning `{ title: t.privacy.title + " — Auto VIT", alternates: alternates(locale, "confidentialitate/"), robots: { index: false } }`.
- [ ] **Step 6: `src/app/sitemap.ts` and `src/app/robots.ts`**
```ts
// sitemap.ts
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return (["ro", "ru"] as const).map((l) => ({
    url: `${SITE_URL}/${l}/`,
    alternates: { languages: { ro: `${SITE_URL}/ro/`, ru: `${SITE_URL}/ru/` } },
  }));
}
```
```ts
// robots.ts
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
```
- [ ] **Step 7: Raster brand assets.** `npm i -D sharp`. `scripts/render-brand.mjs`:
```js
// Renders the favicon, Apple touch icon and Open Graph share image from the extracted logo SVGs.
// Usage: node scripts/render-brand.mjs   (uses Playwright's Chromium, or CHROME_PATH=/path/to/chrome)
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage();
const tmp = await mkdtemp(path.join(tmpdir(), "autovit-brand-"));

async function shot(html, width, height, out) {
  await page.setViewportSize({ width, height });
  await page.setContent(html, { waitUntil: "load" });
  await page.screenshot({ path: out });
}
const svg = (file, style) => readFile(file, "utf8").then((s) => s.replace("<svg ", `<svg style="${style}" `));

// Square icon: the headlights logo, cropped tight, on black.
const logo = await svg("public/brand/logo-headlights.svg", "width:88%;height:auto");
await shot(`<body style="margin:0;width:1024px;height:1024px;background:#000;display:grid;place-items:center">${logo}</body>`, 1024, 1024, `${tmp}/square.png`);

// Share image 1200x630: logo centred with a soft headlight glow behind it.
const ogLogo = await svg("public/brand/logo-headlights.svg", "width:760px;height:auto;position:relative");
await shot(
  `<body style="margin:0;width:1200px;height:630px;background:#000;display:grid;place-items:center;overflow:hidden">
     <div style="position:absolute;inset:0;background:radial-gradient(50% 45% at 50% 50%,rgba(169,212,255,.16),transparent 70%)"></div>
     ${ogLogo}
   </body>`,
  1200, 630, "public/brand/og.png",
);
await browser.close();

// Small icons show only the car front with its lit headlights: the full logo's text is unreadable at 16-512 px.
// Find the car: bright pixels from the top, down to the first empty band above the wordmark.
const { data, info } = await sharp(`${tmp}/square.png`).raw().toBuffer({ resolveWithObject: true });
const fail = (why) => {
  console.error(`render-brand: ${why}. Check public/brand/logo-headlights.svg renders, then run again.`);
  process.exit(1);
};
const bright = (x, y) => {
  const i = (y * info.width + x) * info.channels;
  return data[i] + data[i + 1] + data[i + 2] > 150;
};
const rowLit = (y) => {
  if (y >= info.height) return false;
  for (let x = 0; x < info.width; x += 2) if (bright(x, y)) return true;
  return false;
};
let top = 0;
while (top < info.height && !rowLit(top)) top++;
if (top >= info.height / 2) fail("no logo found in the upper half of the render");
let bottom = top;
while (bottom < info.height && [0, 1, 2, 3, 4, 5].some((d) => rowLit(bottom + d))) bottom++;
let left = info.width, right = 0;
for (let y = top; y < bottom; y++) for (let x = 0; x < info.width; x++) if (bright(x, y)) { left = Math.min(left, x); right = Math.max(right, x); }
const ratio = (right - left) / (bottom - top);
// the car front is about 2.75:1; outside 2-4 the crop caught the wordmark or a stray glow
if (!(ratio > 2 && ratio < 4)) fail(`the car crop has an unexpected shape (${ratio.toFixed(2)}:1)`);
const pad = Math.round((right - left) * 0.07);
const box = {
  left: Math.max(0, left - pad),
  top: Math.max(0, top - pad),
  width: Math.min(info.width, right + pad) - Math.max(0, left - pad),
  height: Math.min(info.height, bottom + Math.round(pad / 2)) - Math.max(0, top - pad),
};
// brighten the thin silver lines a little, so the car still reads at 32 px
const car = await sharp(`${tmp}/square.png`).extract(box).modulate({ brightness: 1.35 }).toBuffer();
const side = box.width;
const carSquare = await sharp({ create: { width: side, height: side, channels: 3, background: "#000" } })
  .composite([{ input: car, gravity: "center" }])
  .png()
  .toBuffer();

await sharp(carSquare).resize(512).png().toFile("src/app/icon.png");
await sharp(carSquare).resize(180).png().toFile("src/app/apple-icon.png");
// Full logo with wordmark, square, on black: the logo search engines show (schema.org "logo").
await sharp(`${tmp}/square.png`).resize(512).png().toFile("public/brand/logo-square.png");
// favicon.ico holding one 32x32 PNG (ICO header + one directory entry + the PNG)
const png32 = await sharp(carSquare).resize(32).png().toBuffer();
const header = Buffer.from([0, 0, 1, 0, 1, 0]);
const entry = Buffer.alloc(16);
entry.writeUInt8(32, 0);
entry.writeUInt8(32, 1);
entry.writeUInt16LE(1, 4);
entry.writeUInt16LE(32, 6);
entry.writeUInt32LE(png32.length, 8);
entry.writeUInt32LE(22, 12);
await writeFile("src/app/favicon.ico", Buffer.concat([header, entry, png32]));
console.log("written: public/brand/og.png, public/brand/logo-square.png, src/app/icon.png, src/app/apple-icon.png, src/app/favicon.ico");
```
Run: `rm -f src/app/favicon.ico && node scripts/render-brand.mjs` (removes the default Next favicon first). Expected: `public/brand/og.png` (1200×630), `src/app/icon.png`, `src/app/apple-icon.png`, `src/app/favicon.ico`. Open `og.png` and check the logo is centred and the glow is not cut.
- [ ] **Step 7b: Layout as built** (changed during execution: `viewport.themeColor`, Twitter card, `jsonLdScript()` escapes `<`; small icons use only the car front because the full logo is unreadable at 32–180 px). `src/app/[locale]/layout.tsx`:
```tsx
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/inter";
import { getDictionary } from "@/lib/i18n";
import { isLocale, locales, type Locale } from "@/lib/locale";
import { alternates, jsonLdScript, localBusinessJsonLd, SITE_URL } from "@/lib/seo";

export const dynamicParams = false;

export const viewport: Viewport = { themeColor: "#000000" };

// Per language: title, description, canonical + hreflang (ro, ru, x-default) and the share preview.
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: t.meta.title,
    description: t.meta.description,
    alternates: alternates(locale),
    openGraph: {
      type: "website",
      siteName: "Auto VIT",
      // Facebook only accepts its own locale list, which has ro_RO / ru_RU but no _MD variants
      locale: locale === "ro" ? "ro_RO" : "ru_RU",
      alternateLocale: locale === "ro" ? ["ru_RU"] : ["ro_RO"],
      url: `${SITE_URL}/${locale}/`,
      title: t.meta.title,
      description: t.meta.description,
      images: [{ url: "/brand/og.png", width: 1200, height: 630, alt: "Auto VIT — Import Auto" }],
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: ["/brand/og.png"] },
  };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale}>
      <body className="bg-black font-body text-white antialiased">
        {/* Business details for search engines: name, phone, address, hours (schema.org AutoDealer). */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(localBusinessJsonLd()) }} />
        {children}
      </body>
    </html>
  );
}
```
Browser test `tests/e2e/seo.spec.ts`:
```ts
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
```
- [ ] **Step 8: Verify** —
```bash
npm run build
grep -o 'hreflang="[a-z-]*"' out/ro/index.html | sort -u     # ro, ru, x-default
grep -c 'application/ld+json' out/ro/index.html              # 1
grep -o '<title>[^<]*' out/ru/index.html                      # Russian title
ls out/sitemap.xml out/robots.txt out/favicon.ico
```
Paste the JSON-LD into https://validator.schema.org/ — Expected: AutoDealer, no errors.
- [ ] **Step 9:** `git add -A && git commit -m "feat: add SEO metadata, hreflang, JSON-LD and brand icons"`

**CHECKPOINT — Phase 6.** Show both languages (screenshots `ro-*` and `ru-*`), the grep output, validator result. Run `requesting-code-review`. Wait for "OK".

---

# PHASE 7: Quality check

### Task 20: QA report

**Files:** Create: `tests/e2e/a11y.spec.ts`, `tests/e2e/keyboard.spec.ts`, `docs/qa.md`, `docs/lighthouse/*`.

- [ ] **Step 1: axe test** `tests/e2e/a11y.spec.ts` (already added in Phase 4 as a guard; extend it with `/ro/confidentialitate/`)
```ts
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
```
- [ ] **Step 2: keyboard-only test** `tests/e2e/keyboard.spec.ts`
```ts
import { expect, test } from "@playwright/test";

test("every interactive element shows a visible focus outline", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ro/");
  const seen: string[] = [];
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      return { tag: el.tagName, text: (el.textContent ?? "").trim().slice(0, 30), outline: s.outlineStyle, width: s.outlineWidth };
    });
    if (!info) break;
    if (info.tag === "INPUT" && (await page.evaluate(() => (document.activeElement as HTMLInputElement).name === "website"))) continue;
    expect(info.outline, `${info.tag} "${info.text}" has no focus outline`).not.toBe("none");
    seen.push(`${info.tag}:${info.text}`);
  }
  expect(seen.length).toBeGreaterThan(15);
});
```
- [ ] **Step 3: Run** — `npm run build && npm run test:e2e` — Expected: PASS. Fix every violation before continuing (commit each fix separately: `fix: ...`).
- [ ] **Step 4: Lighthouse (mobile is the default form factor)**
```bash
npm run serve:out &
mkdir -p docs/lighthouse
for l in ro ru; do
  npx lighthouse "http://localhost:4173/$l/" --only-categories=performance,accessibility,best-practices,seo \
    --output=html --output=json --output-path="docs/lighthouse/$l-mobile" --chrome-flags="--headless=new"
done
kill %1
node -e 'for (const l of ["ro","ru"]) { const r = require(`./docs/lighthouse/${l}-mobile.report.json`); console.log(l, Object.fromEntries(Object.entries(r.categories).map(([k,v]) => [k, Math.round(v.score*100)]))) }'
```
Expected: every score ≥ 90. If Performance < 90: check the LCP element is the hero poster (`fetchPriority="high"`), that the video starts only after `load`, and that fonts use `display: swap`.
- [ ] **Step 5: Manual keyboard pass** at 360 and 1440: Tab through the whole page, open and close the menu, submit the form with errors, open FAQ items, switch language. Note anything odd.
- [ ] **Step 6: Design self-critique** — load the `apple-design` skill and `frontend-ui-engineering`; review the 8 screenshots against `docs/design.md` and the brief's "Things to avoid". Remove exactly one decoration that does not earn its place; commit it as `refactor: remove <thing>`.
- [ ] **Step 7: Write `docs/qa.md`** with: Lighthouse table (RO/RU × 4 categories), contrast table (copy `npm test` contrast output), axe result, keyboard test result + manual notes, responsive check (links to the 8 screenshots), design critique (what was removed and why), list of open `[PLACEHOLDER]` items (`grep -rn "\[PLACEHOLDER\]" src/messages content`).
- [ ] **Step 8:** `git add -A && git commit -m "docs: add QA report"`

**CHECKPOINT — Phase 7.** Show `docs/qa.md`. Wait for "OK".

---

# PHASE 8: Deploy

### Task 21: Cloudflare Pages preview

**Files:** Modify: `README.md` (Deploy section).

- [ ] **Step 1: Log in** — `npx wrangler login` (opens a browser; use the same Cloudflare account as Chira Sweets).
- [ ] **Step 2: Create the project** — `npx wrangler pages project create autovit --production-branch main`
- [ ] **Step 3: Set secrets** (production and preview):
```bash
npx wrangler pages secret put TELEGRAM_BOT_TOKEN --project-name autovit
npx wrangler pages secret put TELEGRAM_CHAT_ID --project-name autovit
```
For preview deployments, also add both variables in the Cloudflare dashboard → Pages → autovit → Settings → Variables and Secrets → Preview.
- [ ] **Step 4: Deploy a preview** (from the repo root so `functions/` is included)
```bash
NEXT_PUBLIC_SITE_URL=https://autovit.pages.dev npm run build
npx wrangler pages deploy out --project-name autovit --branch preview
```
Expected: a URL like `https://<hash>.autovit.pages.dev` and `https://preview.autovit.pages.dev`.
- [ ] **Step 5: Verify on the preview URL**
  - `/` redirects to `/ro/`; `/ru/` works; language switch works.
  - Submit the form with real data → message arrives in Vitalie's Telegram.
  - On a real phone: Call, Viber, WhatsApp, Telegram, TikTok buttons open the right app.
  - `curl -sI https://preview.autovit.pages.dev/ro/ | head -1` → `HTTP/2 200`.
- [ ] **Step 6: README Deploy section**
````md
## Deploy (Cloudflare Pages)
```bash
NEXT_PUBLIC_SITE_URL=https://autovit.pages.dev npm run build
npx wrangler pages deploy out --project-name autovit --branch preview   # preview
npx wrangler pages deploy out --project-name autovit --branch main      # production
```
Secrets (set once): `npx wrangler pages secret put TELEGRAM_BOT_TOKEN --project-name autovit` and the same for `TELEGRAM_CHAT_ID`.
When a custom domain is connected, rebuild with `NEXT_PUBLIC_SITE_URL=https://<domain>` so canonical, hreflang and OG URLs are correct.
````
- [ ] **Step 7:** `git add README.md && git commit -m "docs: add deploy instructions"`

**CHECKPOINT — Phase 8.** Give the preview URL and the verification results. Run `verification-before-completion` and `finishing-a-development-branch`. Wait for "OK".

---

## Self-review (done while writing)

**Spec coverage**
| Brief requirement | Task |
|---|---|
| Logos extracted to `public/brand/`, not redrawn | 3 |
| Video H.264 + WebM < 1.5 MB, no audio, poster from last frame | 4 |
| Tokens in Tailwind, contrast results shown | 2, 20 |
| Montserrat + chosen body font (Inter), RO + Cyrillic | 2 |
| Design plan + ASCII wireframes | 5 |
| Header: logo, 5 anchors, RO\|RU, red "Sună acum", sticky + solid on scroll, hamburger | 9 |
| Hero: video full-screen on mobile, panel on desktop, glow, two actions | 10 |
| Countries / steps / cars JSON / why us, placeholders, each section ends in an action | 12, 13 |
| Form with validation + TDD, Telegram delivery | 14, 15, 16 |
| FAQ, contact (phone, messengers, address, hours, map), footer, privacy link | 17 |
| `/ro` default + `/ru`, translations in JSON | 7, 18 |
| Responsive 360/768/1024/1440 | 11, 20 |
| Accessibility: semantic HTML, alt, focus ring, skip link, labels | 2, 9, 16, 20 |
| Lighthouse ≥ 90 mobile, video after poster, WebP | 10, 20 |
| SEO: title/description per language, OG, favicon, hreflang, LocalBusiness | 19 |
| Git from first commit, README | 1, 21 |
| Stop after each phase | every CHECKPOINT |
| Reduced motion | 2, 10, 11 |

**Placeholder scan:** the only `[PLACEHOLDER]` strings are content the owner chose to supply later (JSON files); every code step is complete.

**Type consistency:** `Locale`, `Dictionary`, `RequestInput`, `RequestErrors`, `ErrorCode`, `Car`, `contactLinks()` keys (`tel viber whatsapp telegram tiktok map`) are used with the same names in all tasks. Form field keys match `form.fields` keys and `validateRequest` keys (`name phone car budget country message`, plus `website`).

## Before launch (Phase 8)

- Cloudflare dashboard → the site's zone → Security → WAF → Rate limiting rules: one rule on path `/api/request`, e.g. 5 requests per 10 minutes per IP, action Block (the free plan includes one rule). The function already refuses other websites (403), non-JSON posts (415) and bodies over 8 KB (413), and has a honeypot; the rate limit covers scripts that post directly.
- Real privacy policy text (Moldova Law 133/2011 on personal data): the form now says "Trimițând cererea, ești de acord cu Politica de confidențialitate" with a link, but the page text is still `[PLACEHOLDER]`.
- Optional if spam appears: Cloudflare Turnstile (free) on the form.
- Site address: set `NEXT_PUBLIC_SITE_URL` in the Cloudflare Pages build settings to the real address (the project's actual `*.pages.dev` subdomain, later the custom domain). It is baked in at build time and drives canonical, hreflang, og:url, sitemap and JSON-LD; the code falls back to `https://autovit.pages.dev`, which may not be ours. Rebuild after adding a custom domain.
- Once a custom domain exists: redirect the `*.pages.dev` address to it (Cloudflare Bulk Redirects), so search engines see one site.
- After deploy: check the share preview with the Facebook Sharing Debugger and the business data with Google's Rich Results Test, on the live URL.
- Real delivery times per country from Vitalie (the "Cum lucrăm" steps are descriptive until then).

## Open questions for the owner (do not block Phase 1)

1. ~~Contrast rule~~ — approved by the owner: steel only for borders on black, silver for secondary text, `field-line #8A949C` for form borders.
2. ~~Telegram link~~ — resolved: owner gave `@Turik_007`, link is `https://t.me/Turik_007`.
3. ~~Russian address~~ — approved: `ул. Кукорилор 16/1, Кишинёв`.

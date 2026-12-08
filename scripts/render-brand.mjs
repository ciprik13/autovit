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

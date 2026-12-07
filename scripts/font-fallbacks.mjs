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

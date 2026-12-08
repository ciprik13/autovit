// Land dots for the globe in "De unde aducem": a near-equal-area grid, kept where it falls on land.
// Output: src/content/globe-dots.json, a flat [lat*10, lon*10, ...] integer array. Run: node scripts/globe-dots.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoContains } from "d3-geo";

const world = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/land-110m.json", import.meta.url)));
const land = feature(world, world.objects.land);
const STEP = 2.0; // degrees between rows
const out = [];
for (let lat = -58; lat <= 80; lat += STEP) {
  const lonStep = STEP / Math.max(Math.cos((lat * Math.PI) / 180), 0.2);
  for (let lon = -180; lon < 180; lon += lonStep) {
    if (geoContains(land, [lon, lat])) out.push(Math.round(lat * 10), Math.round(lon * 10));
  }
}
writeFileSync(new URL("../src/content/globe-dots.json", import.meta.url), JSON.stringify(out));
console.log(`${out.length / 2} dots`);

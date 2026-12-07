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

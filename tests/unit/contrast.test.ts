import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/contrast";

const AA_TEXT = 4.5;
const AA_NON_TEXT = 3;

describe("contrastRatio", () => {
  it("is 21 for white on black", () => {
    expect(contrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21, 1);
  });
  it("is symmetric", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
  });
});

describe("Auto VIT token pairs used for text", () => {
  const textPairs: [string, string, string][] = [
    ["white on black", "#FFFFFF", "#000000"],
    ["silver on black", "#C6CBCF", "#000000"],
    ["headlight on black", "#A9D4FF", "#000000"],
    ["white on graphite", "#FFFFFF", "#39434B"],
    ["silver on graphite", "#C6CBCF", "#39434B"],
    ["headlight on graphite", "#A9D4FF", "#39434B"],
    ["white on signal-red (button)", "#FFFFFF", "#D0021B"],
  ];
  it.each(textPairs)("%s passes AA (4.5:1)", (_n, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it("steel is NOT allowed as text (documents the rule)", () => {
    expect(contrastRatio("#59636B", "#000000")).toBeLessThan(AA_TEXT);
  });
});

describe("Auto VIT non-text pairs (borders, focus ring)", () => {
  const pairs: [string, string, string][] = [
    ["field-line on graphite", "#8A949C", "#39434B"],
    ["headlight focus ring on black", "#A9D4FF", "#000000"],
    ["headlight focus ring on graphite", "#A9D4FF", "#39434B"],
    ["steel border on black", "#59636B", "#000000"],
  ];
  it.each(pairs)("%s passes 3:1", (_n, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA_NON_TEXT);
  });
});

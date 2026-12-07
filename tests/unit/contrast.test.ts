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

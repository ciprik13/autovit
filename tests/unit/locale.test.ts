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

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

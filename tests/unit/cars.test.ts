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
    expect(() => parseCars([{ ...good, origin: "japan" }])).toThrow(/car 0.*origin/);
  });
  it("rejects a missing alt text", () => {
    expect(() => parseCars([{ ...good, imageAlt: { ro: "x" } }])).toThrow(/car 0.*imageAlt/);
  });
  it("rejects a non-array", () => {
    expect(() => parseCars({})).toThrow(/array/);
  });
  it("rejects duplicate ids", () => {
    expect(() => parseCars([good, good])).toThrow(/duplicate id/);
  });
});

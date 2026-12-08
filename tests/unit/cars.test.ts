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
  it("accepts the optional details: mileage, engine and an estimated price", () => {
    const engine = { ro: "3.0 benzină", ru: "3.0 бензин" };
    const car = parseCars([{ ...good, status: "offer", mileageKm: 150000, engine, priceEur: 23800 }])[0];
    expect(car).toMatchObject({ status: "offer", mileageKm: 150000, engine, priceEur: 23800 });
  });
  it("needs the engine in both languages", () => {
    expect(() => parseCars([{ ...good, engine: "3.0 benzină" }])).toThrow(/engine/);
  });
  it("rejects a price that is not a positive whole number of euros", () => {
    expect(() => parseCars([{ ...good, priceEur: "23.800€" }])).toThrow(/priceEur/);
    expect(() => parseCars([{ ...good, priceEur: -5 }])).toThrow(/priceEur/);
  });
  it("rejects a mileage that is not a whole number of km", () => {
    expect(() => parseCars([{ ...good, mileageKm: "150.000km" }])).toThrow(/mileageKm/);
  });
  it("rejects duplicate ids", () => {
    expect(() => parseCars([good, good])).toThrow(/duplicate id/);
  });
  it("accepts a TikTok post as source and rejects any other address", () => {
    const base = parseCars([{ id: "a", model: "M", year: 2020, origin: "usa", status: "offer", image: "/cars/a.webp", imageAlt: { ro: "a", ru: "a" } }])[0];
    expect(parseCars([{ ...base, source: "https://www.tiktok.com/@autovit5/video/7400000000000000000" }])[0].source).toMatch(/tiktok/);
    expect(() => parseCars([{ ...base, source: "https://example.com/x" }])).toThrow(/invalid source/);
  });
});

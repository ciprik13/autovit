import { describe, expect, it } from "vitest";
import { arc, project, swingLongitude } from "@/lib/globe";

describe("globe projection", () => {
  it("puts the view centre in the middle, facing us", () => {
    const p = project(47, 29, { lon: 29, lat: 47 });
    expect(p.x).toBeCloseTo(0);
    expect(p.y).toBeCloseTo(0);
    expect(p.z).toBeCloseTo(1);
  });
  it("hides the far side", () => expect(project(-47, -151, { lon: 29, lat: 47 }).z).toBeLessThan(0));
  it("east is to the right, north is up", () => {
    const v = { lon: 0, lat: 0 };
    expect(project(0, 30, v).x).toBeGreaterThan(0);
    expect(project(30, 0, v).y).toBeGreaterThan(0);
  });
  it("an arc starts and ends on its places and rises off the surface between them", () => {
    const pts = arc([39, -98], [47, 29], 32, 0.2);
    expect(pts).toHaveLength(33);
    expect(pts[0].lat).toBeCloseTo(39);
    expect(pts[0].lon).toBeCloseTo(-98);
    expect(pts[32].lat).toBeCloseTo(47);
    expect(pts[32].lon).toBeCloseTo(29);
    expect(pts[0].h).toBeCloseTo(1);
    expect(pts[16].h).toBeCloseTo(1.2);
  });
  it("the swing keeps Chișinău on the visible side", () => {
    for (let t = 0; t < 60; t += 0.5) {
      expect(project(47, 28.86, { lon: swingLongitude(t), lat: 25 }).z).toBeGreaterThan(0);
    }
  });
});

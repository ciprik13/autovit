/** Orthographic globe maths for the "De unde aducem" globe (no map library at runtime). */

const RAD = Math.PI / 180;

export type View = { lon: number; lat: number };

/** Unit-sphere point → view space. x right, y up, z towards the viewer (z < 0 = far side). */
export function project(lat: number, lon: number, view: View, h = 1) {
  const φ = lat * RAD;
  const dλ = (lon - view.lon) * RAD;
  const φ0 = view.lat * RAD;
  const cosφ = Math.cos(φ);
  return {
    x: h * cosφ * Math.sin(dλ),
    y: h * (Math.cos(φ0) * Math.sin(φ) - Math.sin(φ0) * cosφ * Math.cos(dλ)),
    z: h * (Math.sin(φ0) * Math.sin(φ) + Math.cos(φ0) * cosφ * Math.cos(dλ)),
  };
}

function toVec(lat: number, lon: number): [number, number, number] {
  const φ = lat * RAD;
  const λ = lon * RAD;
  return [Math.cos(φ) * Math.cos(λ), Math.cos(φ) * Math.sin(λ), Math.sin(φ)];
}

/** Great-circle arc from a to b in `steps` segments, lifted by up to `lift` (h = 1 + lift·sin(πt)). */
export function arc(a: [number, number], b: [number, number], steps: number, lift: number) {
  const va = toVec(...a);
  const vb = toVec(...b);
  const dot = Math.min(1, Math.max(-1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  const ω = Math.acos(dot);
  const out: { lat: number; lon: number; h: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const s = Math.sin(ω) || 1;
    const k1 = ω ? Math.sin((1 - t) * ω) / s : 1 - t;
    const k2 = ω ? Math.sin(t * ω) / s : t;
    const v = [k1 * va[0] + k2 * vb[0], k1 * va[1] + k2 * vb[1], k1 * va[2] + k2 * vb[2]];
    out.push({
      lat: Math.asin(Math.max(-1, Math.min(1, v[2]))) / RAD,
      lon: Math.atan2(v[1], v[0]) / RAD,
      h: 1 + lift * Math.sin(Math.PI * t),
    });
  }
  return out;
}

/** The view swings west (towards the USA) and east (towards Korea) around Chișinău: one cycle every 26 s. */
export function swingLongitude(seconds: number) {
  return 29 + 60 * Math.sin((2 * Math.PI * seconds) / 26);
}

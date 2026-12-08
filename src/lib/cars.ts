export const ORIGINS = ["usa", "europe", "korea", "china"] as const;
export type Origin = (typeof ORIGINS)[number];

export type Car = {
  id: string;
  model: string;
  year: number;
  origin: Origin;
  /** available = in stock now; delivered = brought for a client; offer = can be brought to order */
  status: "available" | "delivered" | "offer";
  image: string;
  imageAlt: { ro: string; ru: string };
  mileageKm?: number;
  engine?: { ro: string; ru: string };
  /** estimated price, turnkey in Moldova, whole euros */
  priceEur?: number;
  /** the TikTok post the card was made from; lets the weekly import skip posts it already added */
  source?: string;
};

export const STATUSES = ["available", "delivered", "offer"] as const;
const isWhole = (v: unknown, min: number) => Number.isInteger(v) && (v as number) >= min;

const isText = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

/**
 * Validates content/cars.json. Runs at build time, so a mistake fails `npm run build` with a message
 * the owner can act on, e.g. `cars.json: car 2 (id "bmw-x5") has an invalid origin`.
 */
export function parseCars(data: unknown): Car[] {
  if (!Array.isArray(data)) throw new Error("cars.json must be an array: [ { ... }, { ... } ]");
  if (data.length === 0) throw new Error("cars.json must contain at least one car");
  const ids = new Set<string>();
  return data.map((raw, i) => {
    const n = i + 1;
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      throw new Error(`cars.json: car ${n} is not an object`);
    }
    const c = raw as Record<string, unknown>;
    const label = isText(c.id) ? `car ${n} (id "${c.id}")` : `car ${n}`;
    const fail = (field: string): never => {
      throw new Error(`cars.json: ${label} has an invalid ${field}`);
    };
    if (!isText(c.id)) fail("id");
    if (ids.has(c.id as string)) throw new Error(`cars.json: duplicate id "${c.id}"`);
    ids.add(c.id as string);
    if (!isText(c.model)) fail("model");
    if (!Number.isInteger(c.year) || (c.year as number) < 1990 || (c.year as number) > 2100) fail("year");
    if (!ORIGINS.includes(c.origin as Origin)) fail("origin");
    if (!STATUSES.includes(c.status as Car["status"])) fail("status");
    if (!isText(c.image) || !(c.image as string).startsWith("/")) fail("image");
    const alt = c.imageAlt as Record<string, unknown> | undefined;
    if (!alt || typeof alt !== "object" || !isText(alt.ro) || !isText(alt.ru)) fail("imageAlt");
    if (c.mileageKm !== undefined && !isWhole(c.mileageKm, 0)) fail("mileageKm (whole km, e.g. 150000)");
    const eng = c.engine as Record<string, unknown> | undefined;
    if (eng !== undefined && (typeof eng !== "object" || eng === null || !isText(eng.ro) || !isText(eng.ru))) {
      fail("engine (needs ro and ru)");
    }
    if (c.priceEur !== undefined && !isWhole(c.priceEur, 1)) fail("priceEur (whole euros, e.g. 23800)");
    if (c.source !== undefined && !(isText(c.source) && /^https:\/\/(www\.)?tiktok\.com\//.test(c.source as string))) {
      fail("source (a https://www.tiktok.com/... post link)");
    }
    return c as unknown as Car;
  });
}

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { ro: `${SITE_URL}/ro/`, ru: `${SITE_URL}/ru/`, "x-default": `${SITE_URL}/ro/` };
  return (["ro", "ru"] as const).map((l) => ({ url: `${SITE_URL}/${l}/`, alternates: { languages } }));
}

import { describe, expect, it } from "vitest";
import { alternates, jsonLdScript, localBusinessJsonLd, SITE_URL } from "@/lib/seo";

describe("alternates", () => {
  it("points canonical at the current language and lists both + x-default", () => {
    expect(alternates("ru")).toEqual({
      canonical: `${SITE_URL}/ru/`,
      languages: { ro: `${SITE_URL}/ro/`, ru: `${SITE_URL}/ru/`, "x-default": `${SITE_URL}/ro/` },
    });
  });
  it("supports sub-pages", () => {
    expect(alternates("ro", "confidentialitate/").canonical).toBe(`${SITE_URL}/ro/confidentialitate/`);
  });
});

describe("localBusinessJsonLd", () => {
  const ld = localBusinessJsonLd();
  it("is an AutoDealer with the phone", () => {
    expect(ld["@type"]).toBe("AutoDealer");
    expect(ld.telephone).toBe("+37368519822");
  });
  it("has the Chișinău address", () => {
    expect(ld.address).toMatchObject({ streetAddress: "str. Cucorilor 16/1", addressLocality: "Chișinău", addressCountry: "MD" });
  });
  it("has the opening hours", () => {
    expect(ld.openingHoursSpecification).toEqual([
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "18:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday"], opens: "10:00", closes: "14:00" },
    ]);
  });
  it("links TikTok", () => {
    expect(ld.sameAs).toEqual(["https://www.tiktok.com/@autovit5"]);
  });
});

describe("jsonLdScript", () => {
  it("never lets data close the <script> tag", () => {
    const out = jsonLdScript({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("</script>");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
  });
});

import { CONTACT } from "./contact";
import type { Locale } from "./locale";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://autovit.pages.dev").replace(/\/$/, "");

export function alternates(locale: Locale, path = "") {
  const url = (l: Locale) => `${SITE_URL}/${l}/${path}`;
  return {
    canonical: url(locale),
    languages: { ro: url("ro"), ru: url("ru"), "x-default": url("ro") },
  };
}

export function localBusinessJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: "Auto VIT",
    slogan: "IMPORT AUTO",
    url: `${SITE_URL}/ro/`,
    // PNG on black: Google shows logos on white backgrounds, where the white SVG logo would be invisible
    logo: `${SITE_URL}/brand/logo-square.png`,
    image: `${SITE_URL}/brand/og.png`,
    telephone: CONTACT.phoneE164,
    founder: { "@type": "Person", name: "Vitalie Țurcanu" },
    address: {
      "@type": "PostalAddress",
      streetAddress: "str. Cucorilor 16/1",
      addressLocality: "Chișinău",
      addressCountry: "MD",
    },
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "18:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday"], opens: "10:00", closes: "14:00" },
    ],
    areaServed: { "@type": "Country", name: "Moldova" },
    sameAs: [CONTACT.tiktok],
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so no value can end the script tag. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

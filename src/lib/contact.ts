export const CONTACT = {
  phoneDisplay: "+373 68 519 822",
  phoneE164: "+37368519822",
  telegram: "Turik_007", // Vitalie's Telegram username (a phone-number link only works if his privacy settings allow it)
  tiktok: "https://www.tiktok.com/@autovit5",
  mapsQuery: "str. Cucorilor 16/1, Chișinău",
} as const;

export type ContactLinks = {
  tel: string;
  viber: string;
  whatsapp: string;
  telegram: string;
  tiktok: string;
  map: string;
};

export function contactLinks(): ContactLinks {
  const digits = CONTACT.phoneE164.replace("+", "");
  return {
    tel: `tel:${CONTACT.phoneE164}`,
    viber: `viber://chat?number=${encodeURIComponent(CONTACT.phoneE164)}`,
    whatsapp: `https://wa.me/${digits}`,
    telegram: `https://t.me/${CONTACT.telegram}`,
    tiktok: CONTACT.tiktok,
    map: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`,
  };
}

/** Google Maps embed without an API key, labels in the page's language. */
export function mapEmbedUrl(locale: "ro" | "ru"): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(CONTACT.mapsQuery)}&hl=${locale}&z=16&output=embed`;
}

/** WhatsApp and Viber chats that open with `text` already typed (Telegram has no such link for a person). */
export function prefilledLinks(text: string): { whatsapp: string; viber: string } {
  const l = contactLinks();
  const t = encodeURIComponent(text);
  return { whatsapp: `${l.whatsapp}?text=${t}`, viber: `${l.viber}&draft=${t}` };
}

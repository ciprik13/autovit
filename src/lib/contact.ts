export const CONTACT = {
  phoneDisplay: "+373 68 519 822",
  phoneE164: "+37368519822",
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
    telegram: `https://t.me/${CONTACT.phoneE164}`,
    tiktok: CONTACT.tiktok,
    map: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`,
  };
}

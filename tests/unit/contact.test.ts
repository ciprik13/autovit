import { describe, expect, it } from "vitest";
import { CONTACT, contactLinks, mapEmbedUrl, prefilledLinks } from "@/lib/contact";

describe("contactLinks", () => {
  const l = contactLinks();
  it("builds the phone link", () => expect(l.tel).toBe("tel:+37368519822"));
  it("builds the Viber link", () => expect(l.viber).toBe("viber://chat?number=%2B37368519822"));
  it("builds the WhatsApp link", () => expect(l.whatsapp).toBe("https://wa.me/37368519822"));
  it("builds the Telegram link from the username", () => expect(l.telegram).toBe("https://t.me/Turik_007"));
  it("uses the TikTok profile", () => expect(l.tiktok).toBe("https://www.tiktok.com/@autovit5"));
  it("builds the map search link with ș and ă encoded", () =>
    expect(l.map).toBe(
      "https://www.google.com/maps/search/?api=1&query=str.%20Cucorilor%2016%2F1%2C%20Chi%C8%99in%C4%83u",
    ));
  it("builds the keyless map embed in the page's language", () => {
    expect(mapEmbedUrl("ro")).toBe(
      "https://www.google.com/maps?q=str.%20Cucorilor%2016%2F1%2C%20Chi%C8%99in%C4%83u&hl=ro&z=16&output=embed",
    );
    expect(mapEmbedUrl("ru")).toContain("&hl=ru&");
  });
  it("prefills a question for WhatsApp and Viber, encoded", () => {
    const p = prefilledLinks("Întrebare de pe site: Aduceți din China?");
    expect(p.whatsapp).toBe(
      "https://wa.me/37368519822?text=%C3%8Entrebare%20de%20pe%20site%3A%20Aduce%C8%9Bi%20din%20China%3F",
    );
    expect(p.viber).toBe(
      "viber://chat?number=%2B37368519822&draft=%C3%8Entrebare%20de%20pe%20site%3A%20Aduce%C8%9Bi%20din%20China%3F",
    );
  });
  it("shows the phone in readable form", () => expect(CONTACT.phoneDisplay).toBe("+373 68 519 822"));
});

import { describe, expect, it } from "vitest";
import { escapeHtml, formatTelegramMessage } from "@/lib/telegram";

describe("escapeHtml", () => {
  it("escapes <, > and &", () => {
    expect(escapeHtml("<b>A & B</b>")).toBe("&lt;b&gt;A &amp; B&lt;/b&gt;");
  });
});

describe("formatTelegramMessage", () => {
  const msg = formatTelegramMessage(
    { name: "Ion <script>", phone: "+37368519822", car: "BMW X5", budget: "30 000 €", country: "europe", message: "", website: "" },
    "ru",
  );
  it("contains the escaped name", () => expect(msg).toContain("Ion &lt;script&gt;"));
  it("contains a clickable phone", () => expect(msg).toContain("+37368519822"));
  it("names the page language", () => expect(msg).toContain("RU"));
  it("translates the country code", () => expect(msg).toContain("Europa"));
  it("omits empty optional fields", () => expect(msg).not.toContain("Mesaj"));
});

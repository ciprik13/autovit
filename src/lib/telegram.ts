import type { RequestInput } from "./validate-request";

const COUNTRY_RO: Record<string, string> = {
  usa: "SUA",
  europe: "Europa",
  korea: "Coreea de Sud",
  china: "China",
  any: "Oricare",
};

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function formatTelegramMessage(d: RequestInput, locale: string): string {
  const lines = [
    `<b>Cerere nouă de pe site</b> (${locale.toUpperCase()})`,
    `<b>Nume:</b> ${escapeHtml(d.name)}`,
    `<b>Telefon:</b> ${escapeHtml(d.phone)}`,
    `<b>Mașina:</b> ${escapeHtml(d.car)}`,
    `<b>Buget:</b> ${escapeHtml(d.budget)}`,
  ];
  if (d.country) lines.push(`<b>Țara:</b> ${escapeHtml(COUNTRY_RO[d.country] ?? d.country)}`);
  if (d.message) lines.push(`<b>Mesaj:</b> ${escapeHtml(d.message)}`);
  return lines.join("\n");
}

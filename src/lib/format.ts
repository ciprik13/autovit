import type { Locale } from "./locale";

const NBSP = " ";
const number = (n: number, locale: Locale) =>
  new Intl.NumberFormat(locale === "ro" ? "ro-RO" : "ru-RU", { maximumFractionDigits: 0 }).format(n);

/** 23800 → "23.800 €" (ro) / "23 800 €" (ru); never wraps between number and unit. */
export function formatEur(amount: number, locale: Locale): string {
  return `${number(amount, locale)}${NBSP}€`;
}

/** 150000 → "150.000 km" (ro) / "150 000 км" (ru). */
export function formatKm(km: number, locale: Locale): string {
  return `${number(km, locale)}${NBSP}${locale === "ro" ? "km" : "км"}`;
}

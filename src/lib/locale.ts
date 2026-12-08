export const locales = ["ro", "ru"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ro";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** "/ro/confidentialitate/" + "ru" -> "/ru/confidentialitate/" */
export function switchLocaleHref(pathname: string, target: Locale): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0 || !isLocale(parts[0])) return `/${target}/`;
  parts[0] = target;
  return `/${parts.join("/")}/`;
}

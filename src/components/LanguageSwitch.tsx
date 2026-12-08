"use client";
import { usePathname } from "next/navigation";
import { locales, switchLocaleHref, type Locale } from "@/lib/locale";

// Each language named in itself, so a screen reader announces "RU Русский", not just "R U".
const NAMES: Record<Locale, string> = { ro: "Română", ru: "Русский" };

export function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() ?? `/${locale}/`;
  return (
    <nav aria-label={label} className="flex items-center font-heading text-sm font-semibold">
      {locales.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && (
            <span aria-hidden="true" className="px-0.5 text-steel">
              |
            </span>
          )}
          {l === locale ? (
            <span className="px-2 py-2 text-white">
              <span aria-hidden="true">{l.toUpperCase()}</span>
              <span className="sr-only" lang={l}>
                {NAMES[l]}
              </span>
            </span>
          ) : (
            <a
              href={switchLocaleHref(pathname, l)}
              hrefLang={l}
              lang={l}
              className="glow rounded px-2 py-2 text-silver transition-colors hover:text-white"
            >
              {/* Visible "RU" stays part of the name (voice control: "click RU"); the full name is added for screen readers. */}
              {l.toUpperCase()}
              <span className="sr-only"> {NAMES[l]}</span>
            </a>
          )}
        </span>
      ))}
    </nav>
  );
}

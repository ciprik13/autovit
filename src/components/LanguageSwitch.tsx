"use client";
import { usePathname } from "next/navigation";
import { locales, switchLocaleHref, type Locale } from "@/lib/locale";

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
            <span aria-current="true" className="px-2 py-2 text-white">
              {l.toUpperCase()}
            </span>
          ) : (
            <a
              href={switchLocaleHref(pathname, l)}
              hrefLang={l}
              lang={l}
              className="glow rounded px-2 py-2 text-silver transition-colors hover:text-white"
            >
              {l.toUpperCase()}
            </a>
          )}
        </span>
      ))}
    </nav>
  );
}

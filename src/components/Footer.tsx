import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import { CONTACT, contactLinks } from "@/lib/contact";
import { ContactButtons } from "./ContactButtons";
import { Logo } from "./Logo";

const SECTIONS = ["import", "how", "cars", "faq", "contact"] as const;

export function Footer({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <footer className="mx-auto max-w-[1200px] px-5 pb-10 md:px-8 xl:px-10">
      {/* The page's one thin red line, echoing the line under the wordmark (design.md §2). */}
      <div aria-hidden="true" className="h-px bg-signal-red" />
      <div className="grid gap-10 pt-12 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-4">
          <Logo className="h-14 w-auto" />
        </div>
        <nav aria-label={t.nav.footerLabel} className="md:col-span-4">
          <ul role="list" className="space-y-1">
            {SECTIONS.map((id) => (
              <li key={id}>
                <a href={`/${locale}/#${id}`} className="glow inline-block rounded py-1 text-silver transition-colors hover:text-white">
                  {t.nav[id]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <a href={contactLinks().tel} className="glow inline-block rounded font-heading font-semibold tabular-nums">
            <span className="sr-only">{t.actions.call}: </span>
            {CONTACT.phoneDisplay}
          </a>
          <div className="mt-3">
            <ContactButtons writeOn={t.contact.writeOn} channels={["viber", "whatsapp", "telegram", "tiktok"]} variant="links" />
          </div>
          <p className="mt-3 text-sm leading-normal text-silver">{t.contact.addressValue}</p>
        </div>
      </div>
      <div className="mt-12 flex flex-wrap justify-between gap-4 text-sm leading-normal text-silver">
        <p>{t.footer.rights}</p>
        <Link href={`/${locale}/confidentialitate/`} className="glow rounded transition-colors hover:text-white">
          {t.footer.privacy}
        </Link>
      </div>
    </footer>
  );
}

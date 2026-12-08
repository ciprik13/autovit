import type { Dictionary } from "@/lib/i18n";
import { CONTACT, contactLinks, mapEmbedUrl } from "@/lib/contact";
import type { Locale } from "@/lib/locale";
import { ContactButtons } from "./ContactButtons";
import { SplitSection } from "./SplitSection";

/**
 * Left: the phone, large, and the call button (the one thing most visitors came here for), then hours and address.
 * Right: the map and every app. The map is Google's keyless embed, loaded lazily (only when
 * the visitor scrolls near it), darkened with a CSS filter to sit in the black page; the link under it
 * opens Google Maps for directions.
 */
export function Contact({ t, locale }: { t: Dictionary; locale: Locale }) {
  const l = contactLinks();
  return (
    <SplitSection
      id="contact"
      title={t.contact.title}
      aside={
        <div>
          <p className="text-sm leading-normal text-silver">{t.contact.phone}</p>
          <a
            href={l.tel}
            className="glow mt-1 inline-block rounded font-heading text-[2rem] font-semibold leading-tight tabular-nums text-white lg:text-[2.5rem]"
          >
            {CONTACT.phoneDisplay}
          </a>
          <div className="mt-6">
            <a href={l.tel} className="btn btn-primary glow">
              {t.actions.call}
            </a>
          </div>
          <dl className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <dt className="text-sm leading-normal text-silver">{t.contact.hours}</dt>
              <dd className="mt-1">
                <ul role="list">
                  {t.contact.hoursValue.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt className="text-sm leading-normal text-silver">{t.contact.address}</dt>
              <dd className="mt-1">
                <address className="not-italic">{t.contact.addressValue}</address>
                <a href={l.map} className="glow mt-1 inline-block rounded text-headlight underline underline-offset-4">
                  {t.contact.map}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      }
    >
      <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-steel bg-graphite">
        <iframe
          src={mapEmbedUrl(locale)}
          title={t.contact.mapTitle}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full w-full border-0 [filter:invert(0.92)_hue-rotate(180deg)_saturate(0.7)]"
        />
      </div>
      <div className="mt-10">
        <ContactButtons writeOn={t.contact.writeOn} channels={["viber", "whatsapp", "telegram", "tiktok"]} />
      </div>
    </SplitSection>
  );
}

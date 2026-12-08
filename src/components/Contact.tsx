import type { Dictionary } from "@/lib/i18n";
import { CONTACT, contactLinks } from "@/lib/contact";
import { ContactButtons } from "./ContactButtons";
import { SplitSection } from "./SplitSection";

/**
 * Left: the phone, large, and the call button: the one thing most visitors came here for.
 * Right: hours, address, every app. The map is a link, not an embed: faster, and no cookies or consent banner.
 */
export function Contact({ t }: { t: Dictionary }) {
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
        </div>
      }
    >
      <dl className="grid gap-8 sm:grid-cols-2">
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
      <div className="mt-10">
        <ContactButtons writeOn={t.contact.writeOn} channels={["viber", "whatsapp", "telegram", "tiktok"]} />
      </div>
    </SplitSection>
  );
}

import type { Dictionary } from "@/lib/i18n";
import { CONTACT, contactLinks } from "@/lib/contact";
import { ContactButtons } from "./ContactButtons";
import { SplitSection } from "./SplitSection";

/** Plain facts and every channel. The map is a link, not an embed: faster, and no cookies or consent banner. */
export function Contact({ t }: { t: Dictionary }) {
  const l = contactLinks();
  return (
    <SplitSection
      id="contact"
      title={t.contact.title}
      action={
        <a href={l.tel} className="btn btn-primary glow">
          {t.actions.call}
        </a>
      }
    >
      <dl className="grid gap-8 sm:grid-cols-2">
        <div>
          <dt className="text-sm leading-normal text-silver">{t.contact.phone}</dt>
          <dd className="mt-1">
            <a href={l.tel} className="glow rounded font-heading text-[1.375rem] font-semibold tabular-nums">
              {CONTACT.phoneDisplay}
            </a>
          </dd>
        </div>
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
        <div className="sm:col-span-2">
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

import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import { CONTACT, contactLinks } from "@/lib/contact";
import { ContactButtons } from "./ContactButtons";
import { RequestForm } from "./RequestForm";
import { SplitSection } from "./SplitSection";

/** The conversion block (design.md §8): the form, and next to it the same request by phone or messenger. */
export function RequestSection({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <SplitSection
      id="cerere"
      title={t.form.title}
      intro={<p className="lg:text-lg lg:leading-[1.6]">{t.form.lead}</p>}
      action={
        <div>
          <h3 className="font-heading text-[1.1875rem] font-semibold leading-[1.3] lg:text-[1.375rem]">{t.form.altTitle}</h3>
          <p className="mt-2 max-w-[40ch] text-silver">{t.form.altText}</p>
          <a
            href={contactLinks().tel}
            className="glow mt-4 inline-block rounded font-heading text-[1.375rem] font-semibold tabular-nums text-white"
          >
            {CONTACT.phoneDisplay}
          </a>
          <div className="mt-4">
            <ContactButtons writeOn={t.contact.writeOn} />
          </div>
        </div>
      }
    >
      <RequestForm
        form={t.form}
        actions={{ send: t.actions.send, sending: t.actions.sending }}
        privacyLabel={t.form.consentLink}
        countryNames={t.countryNames}
        locale={locale}
      />
    </SplitSection>
  );
}

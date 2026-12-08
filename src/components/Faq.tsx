import type { Dictionary } from "@/lib/i18n";
import { CONTACT, contactLinks } from "@/lib/contact";
import { ContactButtons } from "./ContactButtons";
import { SplitSection } from "./SplitSection";

/**
 * Native <details>: keyboard and screen-reader support built in, no JavaScript.
 * Left (desktop, under the heading): for a question the list does not answer, the phone and the messengers.
 * On phones the same block follows the questions.
 */
export function Faq({ t }: { t: Dictionary }) {
  return (
    <SplitSection
      id="faq"
      title={t.faq.title}
      actionAt="start"
      action={
        <div>
          <h3 className="font-heading text-[1.1875rem] font-semibold leading-[1.3] lg:text-[1.375rem]">{t.faq.helpTitle}</h3>
          <p className="mt-2 max-w-[40ch] text-silver">{t.faq.helpText}</p>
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
      <div className="border-y border-steel">
        {t.faq.items.map((item) => (
          <details key={item.q} className="group border-b border-steel last:border-b-0">
            <summary className="glow flex cursor-pointer list-none items-start gap-4 rounded py-5 font-heading text-[1.1875rem] font-semibold leading-[1.3] lg:text-[1.375rem] [&::-webkit-details-marker]:hidden">
              <span
                aria-hidden="true"
                className="mt-0.5 inline-block text-headlight transition-transform duration-200 ease-out group-open:rotate-45"
              >
                +
              </span>
              <span>{item.q}</span>
            </summary>
            <p className="max-w-[60ch] pb-6 pl-8 text-silver lg:text-lg lg:leading-[1.6]">{item.a}</p>
          </details>
        ))}
      </div>
    </SplitSection>
  );
}

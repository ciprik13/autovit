import type { Dictionary } from "@/lib/i18n";
import { SplitSection } from "./SplitSection";

/** Native <details>: keyboard and screen-reader support built in, no JavaScript. */
export function Faq({ t }: { t: Dictionary }) {
  return (
    <SplitSection
      id="faq"
      title={t.faq.title}
      action={
        <a href="#cerere" className="btn btn-secondary glow">
          {t.actions.quote}
        </a>
      }
    >
      <div className="border-y border-steel">
        {t.faq.items.map((item) => (
          <details key={item.q} className="group border-b border-steel last:border-b-0">
            <summary className="glow flex cursor-pointer list-none items-start gap-4 rounded py-5 font-heading text-[1.1875rem] font-semibold leading-[1.3] marker:hidden lg:text-[1.375rem] [&::-webkit-details-marker]:hidden">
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

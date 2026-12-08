import type { Dictionary } from "@/lib/i18n";
import { RouteMap } from "./RouteMap";
import { SplitSection } from "./SplitSection";

/**
 * A route list, not cards: each country name runs into a hairline, with one line under it.
 * Left (desktop, sticky): the routes drawn converging on Chișinău.
 */
export function ImportCountries({ t }: { t: Dictionary }) {
  return (
    <SplitSection
      id="import"
      title={t.import.title}
      intro={<p className="lg:text-lg lg:leading-[1.6]">{t.import.intro}</p>}
      aside={<RouteMap labels={t.import.map} />}
      asideDesktopOnly
      sticky
      action={
        <a href="#cerere" className="btn btn-secondary glow">
          {t.actions.quote}
        </a>
      }
    >
      <ul role="list">
        {t.import.countries.map((c) => (
          <li key={c.id} className="py-6 first:pt-0 lg:py-8">
            <div className="flex items-center gap-6">
              <h3 className="font-heading text-[1.1875rem] font-semibold leading-[1.3] lg:text-[1.375rem]">{c.name}</h3>
              <span aria-hidden="true" className="h-px flex-1 bg-steel" />
            </div>
            <p className="mt-2 max-w-[60ch] text-silver lg:text-lg lg:leading-[1.6]">{c.text}</p>
          </li>
        ))}
      </ul>
    </SplitSection>
  );
}

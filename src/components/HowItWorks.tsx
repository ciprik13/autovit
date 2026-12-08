import type { Dictionary } from "@/lib/i18n";
import { SplitSection } from "./SplitSection";
import { StepTracker } from "./StepTracker";

/**
 * The page's only numbered element: a real sequence, drawn as stops on a vertical line.
 * Left (desktop, sticky): the same six steps in small; the one being read lights up.
 */
export function HowItWorks({ t }: { t: Dictionary }) {
  return (
    <SplitSection
      id="how"
      title={t.how.title}
      sticky
      aside={<StepTracker steps={t.how.steps.map((s) => s.title)} listSelector="#how ol > li" />}
      asideDesktopOnly
      action={
        <a href="#cerere" className="btn btn-secondary glow">
          {t.actions.quote}
        </a>
      }
    >
      <ol role="list">
        {t.how.steps.map((s, i) => (
          <li
            key={s.title}
            className="relative pb-10 pl-14 last:pb-0 before:absolute before:bottom-2 before:left-[17.5px] before:top-11 before:w-px before:bg-steel last:before:hidden"
          >
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full border border-headlight font-heading text-sm font-semibold tabular-nums text-headlight"
            >
              {i + 1}
            </span>
            <h3 className="pt-1 font-heading text-[1.1875rem] font-semibold leading-[1.3] lg:text-[1.375rem]">
              <span className="sr-only">{i + 1}. </span>
              {s.title}
            </h3>
            <p className="mt-2 max-w-[60ch] text-silver lg:text-lg lg:leading-[1.6]">{s.text}</p>
            <p className="mt-1 text-sm leading-normal text-silver lg:text-[0.9375rem]">{s.time}</p>
          </li>
        ))}
      </ol>
    </SplitSection>
  );
}

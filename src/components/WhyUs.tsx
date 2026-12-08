import type { Dictionary } from "@/lib/i18n";
import { contactLinks } from "@/lib/contact";
import { SplitSection } from "./SplitSection";

/** Four short, concrete points as plain text: no icons, no boxes. */
export function WhyUs({ t }: { t: Dictionary }) {
  return (
    <SplitSection
      id="why"
      title={t.why.title}
      action={
        <a href={contactLinks().tel} className="btn btn-primary glow">
          {t.actions.call}
        </a>
      }
    >
      <ul role="list" className="grid gap-x-12 gap-y-12 md:grid-cols-2">
        {t.why.points.map((p) => (
          <li key={p.title}>
            <h3 className="font-heading text-[1.1875rem] font-semibold leading-[1.3] lg:text-[1.375rem]">{p.title}</h3>
            <p className="mt-2 max-w-[45ch] text-silver lg:text-lg lg:leading-[1.6]">{p.text}</p>
          </li>
        ))}
      </ul>
    </SplitSection>
  );
}

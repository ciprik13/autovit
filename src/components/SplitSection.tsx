import type { ReactNode } from "react";

/**
 * The page's section layout (docs/design.md §4).
 * DOM order = reading and Tab order on every screen: heading (+ intro) → content → action.
 * Mobile: one column in that order, so every section ends in its action.
 * Desktop: heading block in the left 5/12 (sticky while the content scrolls, if `sticky`),
 * content in the right 7/12, action at the bottom of the left column, level with the end of the content.
 */
export function SplitSection({
  id,
  title,
  intro,
  action,
  sticky = false,
  children,
}: {
  id: string;
  title: string;
  intro?: ReactNode;
  action?: ReactNode;
  sticky?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mx-auto grid max-w-[1200px] gap-y-8 px-5 py-16 md:px-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr_auto] lg:gap-x-6 lg:gap-y-0 lg:py-20 xl:px-10"
    >
      <div className={`lg:col-span-5 lg:row-span-2 lg:row-start-1 lg:self-start ${sticky ? "lg:sticky lg:top-28" : ""}`}>
        <h2
          id={`${id}-title`}
          className="max-w-[18ch] text-balance font-heading text-[1.75rem] font-semibold leading-[1.15] tracking-[0.01em] text-silver-light lg:text-[2.625rem]"
        >
          {title}
        </h2>
        {intro && <div className="mt-4 max-w-[40ch] text-silver lg:mt-6">{intro}</div>}
      </div>
      <div className="lg:col-span-7 lg:col-start-6 lg:row-span-3 lg:row-start-1">{children}</div>
      {action && <div className="lg:col-span-5 lg:col-start-1 lg:row-start-3 lg:self-end lg:pt-8">{action}</div>}
    </section>
  );
}

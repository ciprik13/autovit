import type { ReactNode } from "react";

/**
 * The page's section layout (docs/design.md §4).
 * DOM order = reading and Tab order on every screen: heading (+ intro, + aside) → content → action.
 * Mobile: one column in that order.
 * Desktop: heading block (title, intro, aside) in the left 5/12, sticky while the content scrolls if `sticky`;
 * content in the right 7/12. The action sits in the left column: at the bottom, level with the end of
 * the content (`actionAt="end"`), or right under the heading block (`actionAt="start"`), for sections
 * whose left column is the action itself. In a sticky section the action rides in the sticky column on desktop.
 */
export function SplitSection({
  id,
  title,
  intro,
  aside,
  asideDesktopOnly = false,
  action,
  actionAt = "end",
  sticky = false,
  children,
}: {
  id: string;
  title: string;
  intro?: ReactNode;
  aside?: ReactNode;
  /** The aside only adds to what the content already says: show it on desktop, skip it on phones. */
  asideDesktopOnly?: boolean;
  action?: ReactNode;
  actionAt?: "end" | "start";
  sticky?: boolean;
  children: ReactNode;
}) {
  const headRows = actionAt === "end" ? "lg:row-span-2" : "lg:row-span-1";
  // A sticky column slides down over anything placed below it, so on desktop its action travels inside it.
  // Phones keep the action after the content. Only one copy is ever displayed (the other is display:none).
  const stickyAction = sticky && action !== undefined;
  const actionPlace = actionAt === "end" ? "lg:row-start-3 lg:self-end" : "lg:row-start-2 lg:self-start";
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mx-auto grid max-w-[1200px] gap-y-8 px-5 py-16 md:px-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr_auto] lg:gap-x-6 lg:gap-y-0 lg:py-20 xl:px-10"
    >
      <div className={`lg:col-span-5 lg:row-start-1 lg:self-start ${headRows} ${sticky ? "lg:sticky lg:top-28" : ""}`}>
        <h2
          id={`${id}-title`}
          className="max-w-[18ch] text-balance font-heading text-[1.75rem] font-semibold leading-[1.15] tracking-[0.01em] text-silver-light lg:text-[2.625rem]"
        >
          {title}
        </h2>
        {intro && <div className="mt-4 max-w-[40ch] text-silver lg:mt-6">{intro}</div>}
        {aside && <div className={`mt-8 lg:mt-10 ${asideDesktopOnly ? "hidden lg:block" : ""}`}>{aside}</div>}
        {stickyAction && <div className="mt-10 hidden lg:block">{action}</div>}
      </div>
      <div className="lg:col-span-7 lg:col-start-6 lg:row-span-3 lg:row-start-1">{children}</div>
      {action && (
        <div className={stickyAction ? "lg:hidden" : `lg:col-span-5 lg:col-start-1 lg:pt-8 lg:pr-6 ${actionPlace}`}>{action}</div>
      )}
    </section>
  );
}

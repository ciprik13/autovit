import type { ReactNode } from "react";

/**
 * The page's section layout (docs/design.md §4): on desktop, heading + action in the left 5/12
 * (optionally sticky), content in the right 7/12. On mobile: heading, content, then the action.
 * The left wrapper is `display: contents` on mobile, so its heading and action become separate
 * grid items that `order` can place around the content, without rendering anything twice.
 */
export function SplitSection({
  id,
  title,
  action,
  sticky = false,
  children,
}: {
  id: string;
  title: string;
  action?: ReactNode;
  sticky?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mx-auto grid max-w-[1200px] gap-y-8 px-5 py-20 md:px-8 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-0 lg:py-32 xl:px-10"
    >
      <div className={`contents lg:col-span-5 lg:block ${sticky ? "lg:sticky lg:top-28 lg:self-start" : ""}`}>
        <h2 id={`${id}-title`} className="order-1 max-w-[18ch] text-balance font-heading text-[1.75rem] font-semibold leading-[1.15] tracking-[0.01em] text-silver-light lg:text-[2.625rem]">
          {title}
        </h2>
        {action && <div className="order-3 lg:mt-10">{action}</div>}
      </div>
      <div className="order-2 lg:col-span-7">{children}</div>
    </section>
  );
}

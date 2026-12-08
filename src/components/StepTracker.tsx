"use client";

import { useEffect, useState } from "react";

/**
 * The six steps in small, beside the full list. The step being read (the one crossing the middle
 * of the screen) lights up. Decorative and not focusable: the ordered list next to it is the content.
 * Without JavaScript the first step stays lit, which is still a correct picture.
 */
export function StepTracker({ steps, listSelector }: { steps: string[]; listSelector: string }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>(listSelector));
    if (items.length === 0 || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(items.indexOf(e.target as HTMLElement));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [listSelector]);

  return (
    <div aria-hidden="true" data-testid="step-tracker">
      {steps.map((title, i) => {
        const on = i === active;
        return (
          <div key={title} data-active={on || undefined} className="flex items-center gap-4 py-2">
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border font-heading text-xs font-semibold tabular-nums transition-[color,border-color,box-shadow] duration-300 ${
                on ? "border-headlight text-headlight shadow-[0_0_14px_rgba(169,212,255,0.45)]" : "border-steel text-field-line"
              }`}
            >
              {i + 1}
            </span>
            <span className={`transition-colors duration-300 ${on ? "text-white" : "text-field-line"}`}>{title}</span>
          </div>
        );
      })}
    </div>
  );
}

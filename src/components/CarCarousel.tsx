"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * One horizontal row of car cards with previous/next buttons. Cards are rendered on the server and passed in
 * as children; this component only scrolls the row. Touch users swipe, keyboard users Tab through the card links
 * (each focused card scrolls into view), mouse users press the arrows.
 */
export function CarCarousel({
  headingId,
  heading,
  count,
  prevLabel,
  nextLabel,
  children,
}: {
  headingId: string;
  heading: string;
  count: string;
  prevLabel: string;
  nextLabel: string;
  children: ReactNode;
}) {
  const list = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const el = list.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const page = (dir: 1 | -1) => {
    const el = list.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Move by whole cards, so the row always stops with a card edge on the left.
    const card = el.querySelector("li");
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = card ? card.getBoundingClientRect().width + gap : el.clientWidth;
    const cards = Math.max(1, Math.floor((el.clientWidth + gap) / step));
    el.scrollBy({ left: dir * cards * step, behavior: reduce ? "auto" : "smooth" });
  };

  const button =
    "grid size-11 place-items-center rounded-full border border-silver/40 text-silver-light transition-colors hover:border-headlight hover:text-headlight disabled:cursor-default disabled:opacity-35 disabled:hover:border-silver/40 disabled:hover:text-silver-light";

  return (
    <div className="mt-10 first:mt-8 lg:mt-14 lg:first:mt-12">
      <div className="flex items-end justify-between gap-4 px-5 md:px-8 lg:px-0">
        <h3 id={headingId} className="font-heading text-[1.25rem] font-semibold leading-[1.3] text-white lg:text-[1.5rem]">
          {heading}
          <span className="ml-3 align-middle text-sm font-normal text-silver">{count}</span>
        </h3>
        {/* Hidden when the whole row fits: nothing to scroll. */}
        <div className={`flex shrink-0 gap-2 ${atStart && atEnd ? "invisible" : ""}`}>
          <button type="button" className={button} onClick={() => page(-1)} disabled={atStart} aria-label={prevLabel}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M12.5 4.5 7 10l5.5 5.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" className={button} onClick={() => page(1)} disabled={atEnd} aria-label={nextLabel}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M7.5 4.5 13 10l-5.5 5.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
      <ul
        ref={list}
        role="list"
        aria-labelledby={headingId}
        className="relative mt-4 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pt-1 pb-4 [scrollbar-width:thin] md:scroll-px-8 md:px-8 lg:mt-6 lg:scroll-px-0 lg:gap-6 lg:px-0"
      >
        {children}
      </ul>
    </div>
  );
}

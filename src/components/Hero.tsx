import type { Dictionary } from "@/lib/i18n";
import { contactLinks } from "@/lib/contact";
import { HeroVideo } from "./HeroVideo";

/*
 Mobile portrait (< 1024): the video fills the screen width (rows 1–3); the headline and buttons sit on its
 black lower third (rows 2–3); the lead paragraph follows below (row 4).
 Mobile landscape (phones turned sideways, small tablets): the video is too short to hold the text, so it takes
 row 1 only and the text stacks below it.
 overflow-clip (both axes) keeps the glow layer, which is larger than the video, from adding scroll height
 or covering the next section.
 Desktop: text in the left 7/12, the video panel in the right 5/12, vertically centred.
*/
export function Hero({ t }: { t: Dictionary }) {
  const links = contactLinks();
  return (
    <section aria-labelledby="hero-title" className="relative overflow-clip">
      <div className="hero-grid mx-auto grid max-w-[1200px] grid-rows-[1fr_auto_auto_auto] lg:min-h-svh lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:grid-rows-[1fr_auto_auto_auto_1fr] lg:gap-x-6 lg:px-10 lg:pt-20">
        <h1
          id="hero-title"
          className="text-metal relative z-10 col-start-1 row-start-2 max-w-[15ch] px-5 font-heading text-[2.125rem] font-semibold leading-[1.08] tracking-[0.06em] text-balance md:px-8 md:text-5xl lg:row-start-2 lg:px-0 lg:text-[3.75rem]"
        >
          {t.hero.title}
        </h1>

        <p className="col-start-1 row-start-4 max-w-[58ch] px-5 pb-4 pt-8 text-lg leading-[1.55] text-silver md:px-8 lg:row-start-3 lg:px-0 lg:pb-0 lg:pt-6 lg:text-[1.3125rem]">
          {t.hero.lead}
        </p>

        <div className="relative z-10 col-start-1 row-start-3 flex flex-wrap gap-3 px-5 pb-10 pt-6 md:px-8 lg:row-start-4 lg:px-0 lg:pb-0 lg:pt-10">
          <a href={links.tel} className="btn btn-primary glow">
            {t.actions.call}
          </a>
          <a href="#cerere" className="btn btn-secondary glow">
            {t.actions.quote}
          </a>
        </div>

        {/* The page and the video's edges are both pure black, so the video is fitted (never cropped):
            full width on phones, limited by the screen height on tablets. self-start: it keeps its own
            9:16 height instead of stretching over the text rows (which would enlarge it and move the logo down). */}
        <div className="col-start-1 row-span-3 row-start-1 max-lg:landscape:row-span-1 mx-auto aspect-[9/16] w-[min(100%,calc(100svh*0.5625))] lg:col-start-2 lg:row-span-5 lg:mx-0 lg:h-[min(640px,calc(100svh-10rem))] lg:w-auto self-start lg:self-center lg:justify-self-end">
          <HeroVideo label={t.hero.videoLabel} />
        </div>
      </div>
    </section>
  );
}

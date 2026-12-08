import data from "../../content/cars.json";
import { parseCars } from "@/lib/cars";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";

// Validated at build time: a broken edit to content/cars.json fails `npm run build` with the car and field.
const cars = parseCars(data);

/** The only cards on the page, because cars are objects. Horizontal scroll on mobile, 3 columns on desktop. */
export function Cars({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <section id="cars" aria-labelledby="cars-title" className="mx-auto max-w-[1200px] py-20 lg:px-10 lg:py-32">
      <h2
        id="cars-title"
        className="max-w-[18ch] px-5 font-heading text-[1.75rem] font-semibold leading-[1.15] tracking-[0.01em] text-silver-light md:px-8 lg:px-0 lg:text-[2.625rem]"
      >
        {t.cars.title}
      </h2>
      <ul className="relative mt-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 md:scroll-px-8 md:px-8 lg:mt-12 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0">
        {cars.map((car) => (
          <li key={car.id} className="w-[min(80vw,320px)] shrink-0 snap-start lg:w-auto">
            <article className="flex h-full flex-col rounded-xl bg-graphite p-4 lg:p-5">
              <div className="rounded-lg bg-black/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={car.image}
                  alt={car.imageAlt[locale]}
                  width={640}
                  height={400}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-contain p-6"
                />
              </div>
              <p className="mt-4 text-sm text-headlight">{t.cars.status[car.status]}</p>
              <h3 className="mt-1 font-heading text-[1.1875rem] font-semibold leading-[1.3]">{car.model}</h3>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 text-sm">
                <div>
                  <dt className="text-silver">{t.cars.year}</dt>
                  <dd className="mt-0.5 text-white">{car.year}</dd>
                </div>
                <div>
                  <dt className="text-silver">{t.cars.origin}</dt>
                  <dd className="mt-0.5 text-white">{t.countryNames[car.origin]}</dd>
                </div>
              </dl>
              <p className="mt-4 font-semibold">{t.cars.priceOnRequest}</p>
              <a
                href="#cerere"
                className="glow mt-auto self-start rounded pt-3 text-sm text-headlight underline underline-offset-4"
              >
                {t.cars.askAbout}
                <span className="sr-only">: {car.model}</span>
              </a>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

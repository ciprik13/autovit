import { existsSync } from "node:fs";
import path from "node:path";
import data from "../../content/cars.json";
import { ORIGINS, parseCars } from "@/lib/cars";
import { CarCarousel } from "@/components/CarCarousel";
import { formatEur, formatKm } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";

// Validated at build time: a broken edit to content/cars.json fails `npm run build` with the car and field.
const cars = parseCars(data);
for (const car of cars) {
  // The owner's most likely mistake: a photo path that does not exist in public/.
  if (!existsSync(path.join(process.cwd(), "public", car.image))) {
    throw new Error(`cars.json: car "${car.id}" points to ${car.image}, but public${car.image} does not exist`);
  }
}

/** "25 de mașini" / "25 автомобилей": the number of cars in a row, with the right plural form. */
function countLabel(n: number, locale: Locale, forms: Record<string, string>) {
  const form = forms[new Intl.PluralRules(locale).select(n)] ?? forms.other;
  return `${n} ${form}`;
}

/**
 * The only cards on the page, because cars are objects. One carousel per country of origin, in the order of
 * ORIGINS; a country with no cars gets no row.
 */
export function Cars({ t, locale }: { t: Dictionary; locale: Locale }) {
  const groups = ORIGINS.map((origin) => ({ origin, list: cars.filter((c) => c.origin === origin) })).filter(
    (g) => g.list.length > 0,
  );
  return (
    <section id="cars" aria-labelledby="cars-title" className="mx-auto max-w-[1200px] py-16 lg:px-8 lg:py-20 xl:px-10">
      <h2
        id="cars-title"
        className="max-w-[18ch] text-balance px-5 font-heading text-[1.75rem] font-semibold leading-[1.15] tracking-[0.01em] text-silver-light md:px-8 lg:px-0 lg:text-[2.625rem]"
      >
        {t.cars.title}
      </h2>
      {groups.map(({ origin, list }) => (
        <CarCarousel
          key={origin}
          headingId={`cars-${origin}`}
          heading={t.cars.groups[origin]}
          count={countLabel(list.length, locale, t.cars.count)}
          prevLabel={`${t.cars.prev}: ${t.cars.groups[origin]}`}
          nextLabel={`${t.cars.next}: ${t.cars.groups[origin]}`}
        >
          {list.map((car) => (
              <li key={car.id} className="w-[min(80vw,320px)] shrink-0 snap-start lg:w-[calc((100%-3rem)/3)]">
                <article className="glow-card relative flex h-full flex-col rounded-xl bg-graphite p-4 lg:p-5">
                  {/* A real photo fills the top of the card edge to edge; the silhouette placeholder sits centred. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={car.image}
                    alt={car.imageAlt[locale]}
                    width={800}
                    height={500}
                    loading="lazy"
                    decoding="async"
                    className={
                      car.image.endsWith(".svg")
                        ? "aspect-[16/10] w-full object-contain p-6"
                        : "-mx-4 -mt-4 aspect-[16/10] w-[calc(100%+2rem)] max-w-none rounded-t-xl object-cover lg:-mx-5 lg:-mt-5 lg:w-[calc(100%+2.5rem)]"
                    }
                  />
                  <p className="mt-4 text-sm leading-normal text-headlight">{t.cars.status[car.status]}</p>
                  <h4 className="mt-1 font-heading text-[1.1875rem] font-semibold leading-[1.3] lg:text-[1.375rem]">{car.model}</h4>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm leading-normal">
                    <div>
                      <dt className="text-silver">{t.cars.year}</dt>
                      <dd className="mt-0.5 text-white">{car.year}</dd>
                    </div>
                    <div>
                      <dt className="text-silver">{t.cars.origin}</dt>
                      <dd className="mt-0.5 text-white">{t.countryNames[car.origin]}</dd>
                    </div>
                    {car.mileageKm !== undefined && (
                      <div>
                        <dt className="text-silver">{t.cars.mileage}</dt>
                        <dd className="mt-0.5 tabular-nums text-white">{formatKm(car.mileageKm, locale)}</dd>
                      </div>
                    )}
                    {car.engine && (
                      <div>
                        <dt className="text-silver">{t.cars.engine}</dt>
                        <dd className="mt-0.5 text-white">{car.engine[locale]}</dd>
                      </div>
                    )}
                  </dl>
                  {car.priceEur ? (
                    <p className="mt-4">
                      <span className="block font-heading text-[1.375rem] font-semibold tabular-nums">{formatEur(car.priceEur, locale)}</span>
                      <span className="block text-sm leading-normal text-silver">{t.cars.priceEstimate}</span>
                    </p>
                  ) : (
                    <p className="mt-4 font-semibold">{t.cars.priceOnRequest}</p>
                  )}
                  <p className="mt-auto pt-3 text-sm leading-normal">
                    {/* Stretched link: its ::after covers the whole card, so the card is the target and its edge lights up. */}
                    <a
                      href="#cerere"
                      className="text-headlight underline underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-xl"
                    >
                      {t.cars.askAbout}
                      <span className="sr-only">: {car.model}</span>
                    </a>
                  </p>
                </article>
              </li>
          ))}
        </CarCarousel>
      ))}
    </section>
  );
}

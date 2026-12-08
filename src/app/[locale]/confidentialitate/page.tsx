import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SkipLink } from "@/components/SkipLink";
import { getDictionary } from "@/lib/i18n";
import { alternates, SITE_URL } from "@/lib/seo";
import type { Locale } from "@/lib/locale";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getDictionary(locale);
  return {
    title: `${t.privacy.title} — Auto VIT`,
    alternates: alternates(locale, "confidentialitate/"),
    openGraph: { url: `${SITE_URL}/${locale}/confidentialitate/`, title: `${t.privacy.title} — Auto VIT` },
    robots: { index: false }, // the policy text is still a placeholder; index it once it is real
  };
}

export default async function Privacy({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return (
    <>
      <SkipLink label={t.skipLink} />
      <Header locale={locale} nav={t.nav} actions={t.actions} />
      <main id="main" tabIndex={-1} className="mx-auto max-w-[1200px] px-5 pb-20 pt-32 outline-none md:px-8 lg:pt-40 xl:px-10">
        <h1 className="font-heading text-[2.125rem] font-semibold leading-[1.15] text-silver-light lg:text-[2.625rem]">
          {t.privacy.title}
        </h1>
        <p className="mt-6 max-w-[65ch] text-silver lg:text-lg lg:leading-[1.6]">{t.privacy.body}</p>
      </main>
      <Footer t={t} locale={locale} />
    </>
  );
}

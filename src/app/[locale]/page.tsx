import { Cars } from "@/components/Cars";
import { Contact } from "@/components/Contact";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { ImportCountries } from "@/components/ImportCountries";
import { RequestSection } from "@/components/RequestSection";
import { SkipLink } from "@/components/SkipLink";
import { WhyUs } from "@/components/WhyUs";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return (
    <>
      <SkipLink label={t.skipLink} />
      <Header locale={locale} nav={t.nav} actions={t.actions} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero t={t} />
        <ImportCountries t={t} />
        <HowItWorks t={t} />
        <Cars t={t} locale={locale} />
        <WhyUs t={t} />
        <RequestSection t={t} locale={locale} />
        <Faq t={t} />
        <Contact t={t} locale={locale} />
      </main>
      <Footer t={t} locale={locale} />
    </>
  );
}

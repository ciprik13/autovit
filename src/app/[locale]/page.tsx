import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { SkipLink } from "@/components/SkipLink";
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
        {/* sections added in Tasks 13, 16, 17 */}
      </main>
    </>
  );
}

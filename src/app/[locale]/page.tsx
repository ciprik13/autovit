import { Header } from "@/components/Header";
import { SkipLink } from "@/components/SkipLink";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return (
    <>
      <SkipLink label={t.skipLink} />
      <Header locale={locale} t={t} />
      <main id="main" tabIndex={-1} className="outline-none">
        {/* sections added in Tasks 10, 13, 16, 17 */}
      </main>
    </>
  );
}

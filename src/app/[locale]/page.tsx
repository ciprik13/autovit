import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return (
    <main id="main">
      <h1 className="font-heading text-4xl">{t.hero.title}</h1>
    </main>
  );
}

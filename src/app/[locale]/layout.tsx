import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/inter";
import { getDictionary } from "@/lib/i18n";
import { isLocale, locales, type Locale } from "@/lib/locale";

export const dynamicParams = false;

// Title and description per language (Task 19 adds hreflang, Open Graph and JSON-LD).
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getDictionary(locale);
  return { title: t.meta.title, description: t.meta.description };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale}>
      <body className="bg-black font-body text-white antialiased">{children}</body>
    </html>
  );
}

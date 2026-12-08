import { notFound } from "next/navigation";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/inter";
import { isLocale, locales } from "@/lib/locale";

export const dynamicParams = false;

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

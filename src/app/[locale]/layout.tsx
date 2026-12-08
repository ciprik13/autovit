import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/inter";
import { getDictionary } from "@/lib/i18n";
import { isLocale, locales, type Locale } from "@/lib/locale";
import { alternates, jsonLdScript, localBusinessJsonLd, SITE_URL } from "@/lib/seo";

export const dynamicParams = false;

export const viewport: Viewport = { themeColor: "#000000" };

// Per language: title, description, canonical + hreflang (ro, ru, x-default) and the share preview.
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: t.meta.title,
    description: t.meta.description,
    alternates: alternates(locale),
    openGraph: {
      type: "website",
      siteName: "Auto VIT",
      // Facebook only accepts its own locale list, which has ro_RO / ru_RU but no _MD variants
      locale: locale === "ro" ? "ro_RO" : "ru_RU",
      alternateLocale: locale === "ro" ? ["ru_RU"] : ["ro_RO"],
      url: `${SITE_URL}/${locale}/`,
      title: t.meta.title,
      description: t.meta.description,
      images: [{ url: "/brand/og.png", width: 1200, height: 630, alt: "Auto VIT — Import Auto" }],
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: ["/brand/og.png"] },
  };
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
      <body className="bg-black font-body text-white antialiased">
        {/* Business details for search engines: name, phone, address, hours (schema.org AutoDealer). */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(localBusinessJsonLd()) }} />
        {children}
      </body>
    </html>
  );
}

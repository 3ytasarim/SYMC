import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { FloatingCta } from "@/components/site/FloatingCta";
import { SpotlightEffect } from "@/components/site/SpotlightEffect";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { isLocale, LOCALES } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { SITE_ORIGIN } from "@/lib/seo/site";
import { carlito, lato } from "../../fonts";
import "../../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  applicationName: "SYMC YACHT",
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#cbaa5c",
  width: "device-width",
  initialScale: 1,
};

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

/** Root layout of the public site — one per locale, so <html lang> is always correct. */
export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <html lang={locale} className={`${lato.variable} ${carlito.variable} scroll-smooth`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-3 focus:text-ink">
          {t.common.skipToContent}
        </a>
        <Header locale={locale} />
        <main id="main">{children}</main>
        <Footer locale={locale} />
        <FloatingCta locale={locale} />
        <SpotlightEffect />
      </body>
    </html>
  );
}
